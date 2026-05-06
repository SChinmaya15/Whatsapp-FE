import { useState, useEffect } from "react";
import {
  checkConnectionStatus,
  fetchBusinessDetails,
  fetchPhoneNumberStatus,
  getPermanentToken,
  updateWabaTokenDetails,
  updateWabaBusinessDetails,
  registerPhoneNumber,
  submitBusinessVerification,
  deleteWhatsappConnection,
} from "../api/whatsapp";

// ── helper functions ──────────────────────────────────────────────────────────

const isValidFacebookOrigin = (origin: string): boolean => {
  try {
    const url = new URL(origin);
    const hostname = url.hostname;
    return hostname === "facebook.com" || hostname.endsWith(".facebook.com");
  } catch {
    return false;
  }
};

const parseMessageData = (data: any): any | null => {
  if (typeof data === "string") {
    if (!data.startsWith("{")) return null;
    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  } else if (typeof data === "object") {
    return data;
  }
  return null;
};

const validateBusinessData = (d: any): boolean =>
  !!(d.businessAccountId && d.phoneNumberId && d.wabaId);

// ── Inline SVG icons ──────────────────────────────────────────────────────────

const ChevronDownIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const Trash2Icon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
  </svg>
);

const AlertCircleIcon = () => (
  <svg
    width="40"
    height="40"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

// ── Skeleton ──────────────────────────────────────────────────────────────────

const Skeleton = ({ className }: { className?: string }) => (
  <div className={`animate-pulse bg-slate-200 rounded ${className ?? ""}`} />
);

// ── Facebook types ────────────────────────────────────────────────────────────

interface FacebookBusinessData {
  business_id?: string;
  phone_number_id?: string;
  waba_id?: string;
  business_profile?: { name?: string; description?: string; category?: string };
}

// ── FacebookLoginButton ───────────────────────────────────────────────────────

const FacebookLoginButton = ({
  disabled,
  onSuccess,
  onConnected,
}: {
  disabled: boolean;
  onSuccess: (data: FacebookBusinessData) => void;
  onConnected: () => void;
}) => {
  const [authCode, setAuthCode] = useState<string | null>(null);
  const [businessDataFromMessage, setBusinessDataFromMessage] = useState<any>(null);

  // Token exchange: runs when authCode is set
  useEffect(() => {
    if (!authCode) return;

    const exchange = async () => {
      try {
        const tokenResult = await getPermanentToken({ code: authCode });
        await updateWabaTokenDetails({ accessToken: (tokenResult as any).access_token });

        if (businessDataFromMessage) {
          await updateWabaBusinessDetails(businessDataFromMessage);
          try {
            await registerPhoneNumber({ pin: "111111" });
          } catch {
            // registration failure is non-fatal
          }
          setBusinessDataFromMessage(null);
          onConnected();
        }
      } catch (err) {
        console.error("Facebook token exchange failed:", err);
        setBusinessDataFromMessage(null);
      } finally {
        setAuthCode(null);
      }
    };

    exchange();
  }, [authCode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Load FB SDK + message listener
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://connect.facebook.net/en_US/sdk.js";
    script.async = true;
    script.defer = true;
    script.crossOrigin = "anonymous";
    document.body.appendChild(script);

    (window as any).fbAsyncInit = function () {
      (window as any).FB.init({
        appId: (import.meta as any).env.VITE_FB_APP_ID || "2010839459741025",
        autoLogAppEvents: true,
        xfbml: true,
        version: (import.meta as any).env.VITE_FB_VERSION || "v23.0",
      });
    };

    const messageHandler = (event: MessageEvent) => {
      if (!isValidFacebookOrigin(event.origin)) return;
      const parsed = parseMessageData(event.data);
      if (!parsed) return;

      if (parsed.type === "WA_EMBEDDED_SIGNUP") {
        const fbData = parsed.data;
        const businessData = {
          businessAccountId: fbData?.business_id,
          phoneNumberId: fbData?.phone_number_id,
          wabaId: fbData?.waba_id,
          businessProfile: fbData?.business_profile || {},
        };
        if (!validateBusinessData(businessData)) return;
        setBusinessDataFromMessage(businessData);
        setTimeout(() => {
          if (fbData) onSuccess(fbData);
        }, 2000);
      }
    };

    window.addEventListener("message", messageHandler);
    return () => {
      window.removeEventListener("message", messageHandler);
      const s = document.querySelector('script[src*="connect.facebook.net"]');
      if (s) s.remove();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fbLoginCallback = (response: { authResponse?: { code: string } }) => {
    if (response.authResponse) {
      setAuthCode(response.authResponse.code);
    }
  };

  const launchWhatsAppSignup = () => {
    if (!(window as any).FB) return;
    (window as any).FB.login(fbLoginCallback, {
      config_id: (import.meta as any).env.VITE_FB_CONFIG_ID || "24337687715915262",
      response_type: "code",
      override_default_response_type: true,
      extras: {
        setup: {},
        featureType: "whatsapp_business_management",
        sessionInfoVersion: "3",
      },
    });
  };

  return (
    <button
      type="button"
      onClick={launchWhatsAppSignup}
      disabled={disabled}
      className="inline-flex items-center gap-2 px-6 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 text-white font-medium shadow-lg disabled:opacity-60 disabled:cursor-not-allowed transition-all"
    >
      Login with Facebook
    </button>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────

const BUSINESS_CATEGORIES = [
  "Accommodation",
  "Automotive",
  "Business Services",
  "Education",
  "Entertainment",
  "Finance Services",
  "Food & Beverage",
  "Government",
  "Healthcare",
  "Non-profit",
  "Professional Services",
  "Real Estate",
  "Retail",
  "Technology",
  "Travel & Transportation",
  "Other",
];

export default function WhatsappSettingsTab() {
  // data
  const [connectionStatus, setConnectionStatus] = useState<any>(null);
  const [businessDetailsData, setBusinessDetailsData] = useState<any>(null);
  const [phoneStatusData, setPhoneStatusData] = useState<any[]>([]);
  const [isLoadingConnection, setIsLoadingConnection] = useState(true);
  const [isFetchingDetails, setIsFetchingDetails] = useState(false);

  // form
  const [form, setForm] = useState({ name: "", category: "", description: "", phoneNumber: "" });

  // ui
  const [isExpanded, setIsExpanded] = useState(true);
  const [showToken, setShowToken] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isActuallyConnected: boolean = connectionStatus?.isConnected ?? false;

  // Load connection status on mount
  useEffect(() => {
    const load = async () => {
      try {
        setIsLoadingConnection(true);
        const res = await checkConnectionStatus();
        setConnectionStatus(res?.data ?? res);
      } catch (err) {
        console.error("Failed to load connection status:", err);
      } finally {
        setIsLoadingConnection(false);
      }
    };
    load();
  }, []);

  // Load business & phone details when connected
  useEffect(() => {
    if (!isActuallyConnected) return;
    const load = async () => {
      try {
        setIsFetchingDetails(true);
        const [bizRes, phoneRes] = await Promise.all([
          fetchBusinessDetails(),
          fetchPhoneNumberStatus(),
        ]);
        setBusinessDetailsData(bizRes?.data ?? bizRes);
        const phoneArr = phoneRes?.data;
        setPhoneStatusData(Array.isArray(phoneArr) ? phoneArr : []);
      } catch (err) {
        console.error("Failed to load business details:", err);
      } finally {
        setIsFetchingDetails(false);
      }
    };
    load();
  }, [isActuallyConnected]);

  // Auto-clear messages after 5s
  useEffect(() => {
    if (!error && !successMessage) return;
    const t = setTimeout(() => {
      setError(null);
      setSuccessMessage(null);
    }, 5000);
    return () => clearTimeout(t);
  }, [error, successMessage]);

  // ── Helpers ─────────────────────────────────────────────────────────────────

  const getWabaDetails = () => (businessDetailsData as any)?.wabaDetails ?? {};

  const getFieldValue = (field: string): string => {
    const waba = getWabaDetails();
    switch (field) {
      case "name":
        return (
          form.name ||
          waba?.businessVerification?.name ||
          businessDetailsData?.name ||
          phoneStatusData?.[0]?.verified_name ||
          ""
        );
      case "category":
        return form.category || waba?.businessVerification?.category || "";
      case "description":
        return form.description || waba?.businessVerification?.description || "";
      case "phoneNumber":
        return (
          phoneStatusData?.[0]?.display_phone_number ||
          waba?.displayPhoneNumber ||
          form.phoneNumber ||
          waba?.businessVerification?.phoneNumber ||
          ""
        );
      default:
        return (form as any)[field] || "";
    }
  };

  const hasRequiredData = () =>
    !!(getFieldValue("name") && getFieldValue("category") && (getFieldValue("phoneNumber") || isActuallyConnected));

  const verificationStatus: string =
    getWabaDetails()?.businessVerification?.status || "pending";

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const handleInputChange = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleFacebookSuccess = (data: FacebookBusinessData) => {
    if (data.business_profile) {
      setForm((prev) => ({
        ...prev,
        name: data.business_profile!.name || prev.name,
        description: data.business_profile!.description || prev.description,
        category: data.business_profile!.category || prev.category,
      }));
    }
  };

  const handleConnected = async () => {
    try {
      const res = await checkConnectionStatus();
      setConnectionStatus(res?.data ?? res);
    } catch {
      // ignore
    }
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      setError(null);
      await submitBusinessVerification({
        category: form.category,
        description: form.description || "",
        name: form.name,
        phoneNumber: form.phoneNumber,
      });
      setSuccessMessage("Business verification submitted successfully!");
    } catch (err: any) {
      setError(err?.message || "Submission failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await deleteWhatsappConnection();
      setShowDeleteDialog(false);
      setTimeout(() => window.location.reload(), 1000);
    } catch (err: any) {
      setError(err?.message || "Delete failed");
      setIsDeleting(false);
    }
  };

  const phoneNumberValue = getFieldValue("phoneNumber");
  const phonePlaceholder =
    isActuallyConnected && !phoneNumberValue
      ? "Detecting connected number…"
      : "+1 (555) 123-4567";

  // ── Render ───────────────────────────────────────────────────────────────────

  if (isLoadingConnection) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="flex justify-end">
          <Skeleton className="h-9 w-40" />
        </div>
        <div className="border rounded-xl p-6 space-y-4">
          <Skeleton className="h-6 w-64" />
          <div className="grid grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gradient-to-br from-emerald-50/30 via-white to-teal-50/20">
      <div className="max-w-4xl mx-auto p-6 space-y-6">

        {/* ── Messages ── */}
        {successMessage && (
          <div className="bg-gradient-to-r from-green-50 to-green-100/50 border border-green-200 text-green-800 px-4 py-3 rounded-lg shadow-sm">
            {successMessage}
          </div>
        )}
        {error && (
          <div className="bg-gradient-to-r from-red-50 to-red-100/50 border border-red-200 text-red-800 px-4 py-3 rounded-lg shadow-sm">
            {error}
          </div>
        )}

        {/* ── Facebook Login row ── */}
        <div className="flex justify-end items-center gap-3">
          <FacebookLoginButton
            disabled={
              isActuallyConnected ||
              isFetchingDetails ||
              !!(businessDetailsData?.name)
            }
            onSuccess={handleFacebookSuccess}
            onConnected={handleConnected}
          />
          {isActuallyConnected && (
            <span className="text-sm text-green-600 flex items-center font-medium">
              ✓ Connected to WhatsApp Business
            </span>
          )}
        </div>

        {/* ── Account Details Card – skeleton while fetching ── */}
        {isActuallyConnected && isFetchingDetails && (
          <div className="border border-green-200 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50/80 rounded-xl overflow-hidden">
            <div className="bg-gradient-to-r from-green-100/50 to-emerald-100/50 px-6 py-4">
              <div className="flex items-center gap-3 text-lg font-semibold text-gray-900">
                <div className="w-6 h-6 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center shadow-sm">
                  <div className="w-3 h-3 rounded-full bg-white" />
                </div>
                WhatsApp Business Account Details
                <Skeleton className="h-5 w-48" />
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="space-y-1">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-4 w-36" />
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-green-200 space-y-3">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-6 w-16" />
                </div>
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          </div>
        )}

        {/* ── Account Details Card – with data ── */}
        {isActuallyConnected && businessDetailsData && !isFetchingDetails && (
          <div className="border border-green-200 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50/80 rounded-xl overflow-hidden">
            <div className="bg-gradient-to-r from-green-100/50 to-emerald-100/50 px-6 py-4">
              <div className="flex items-center gap-3 text-lg font-semibold text-gray-900">
                <div className="w-6 h-6 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center shadow-sm">
                  <div className="w-3 h-3 rounded-full bg-white" />
                </div>
                WhatsApp Business Account Details
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Display Name */}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-600">Display Name</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {phoneStatusData?.[0]?.verified_name || businessDetailsData?.name || "N/A"}
                  </p>
                </div>

                {/* Connected Number */}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-600">Connected Number</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {phoneStatusData?.[0]?.display_phone_number || getWabaDetails()?.displayPhoneNumber || "N/A"}
                  </p>
                </div>

                {/* Phone Number ID */}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-600">Phone Number ID</p>
                  <p className="text-sm font-mono text-gray-900">
                    {phoneStatusData?.[0]?.id || getWabaDetails()?.phoneNumberId || "N/A"}
                  </p>
                </div>

                {/* Number Status */}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-600">Number Status</p>
                  <span
                    className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                      phoneStatusData?.[0]?.code_verification_status === "VERIFIED"
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {phoneStatusData?.[0]?.code_verification_status || "PENDING"}
                  </span>
                </div>

                {/* WABA ID */}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-600">WhatsApp Business Account ID</p>
                  <p className="text-sm font-mono text-gray-900">
                    {getWabaDetails()?.wabaId || connectionStatus?.wabaId || "N/A"}
                  </p>
                </div>

                {/* Business ID */}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-600">Business ID</p>
                  <p className="text-sm font-mono text-gray-900">
                    {getWabaDetails()?.businessAccountId || connectionStatus?.businessAccountId || "N/A"}
                  </p>
                </div>

                {/* Account Status */}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-600">Account Status</p>
                  <span
                    className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                      getWabaDetails()?.businessVerification?.status === "approved"
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {(getWabaDetails()?.businessVerification?.status || "PENDING").toUpperCase()}
                  </span>
                </div>

                {/* Quality Rating */}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-600">Quality Rating</p>
                  <span
                    className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                      phoneStatusData?.[0]?.quality_rating === "GREEN"
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {phoneStatusData?.[0]?.quality_rating || "UNKNOWN"}
                  </span>
                </div>
              </div>

              {/* Access Token */}
              <div className="mt-6 pt-4 border-t border-green-200">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-600">Access Token</p>
                    <button
                      type="button"
                      onClick={() => setShowToken(!showToken)}
                      className="text-xs px-2 py-1 rounded text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                    >
                      {showToken ? "Hide" : "Show"}
                    </button>
                  </div>
                  <div className="relative">
                    <div className="text-sm font-mono text-gray-900 bg-gray-50 p-3 rounded border break-all">
                      {showToken
                        ? getWabaDetails()?.accessToken || "No token available"
                        : "•".repeat(64)}
                    </div>
                    {showToken && getWabaDetails()?.accessToken && (
                      <div className="absolute top-2 right-2">
                        <button
                          type="button"
                          onClick={async () => {
                            const token = getWabaDetails()?.accessToken;
                            if (!token) return;
                            try {
                              await navigator.clipboard.writeText(token);
                              setCopySuccess(true);
                              setTimeout(() => setCopySuccess(false), 2000);
                            } catch {
                              // clipboard not available
                            }
                          }}
                          className="text-xs px-2 py-1 rounded text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                        >
                          {copySuccess ? "Copied!" : "Copy"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Business Verification Card ── */}
        <div className="border border-emerald-200/60 shadow-lg bg-gradient-to-br from-white to-emerald-50/20 rounded-xl overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-50/40 to-teal-50/20 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-lg font-semibold text-gray-900">
                <div className="w-6 h-6 rounded-full bg-gradient-to-r from-green-400 to-green-500 flex items-center justify-center shadow-sm">
                  <div className="w-3 h-3 rounded-full bg-white" />
                </div>
                WhatsApp Business Account Verification
                {verificationStatus !== "pending" && (
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${
                      verificationStatus === "approved"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {verificationStatus}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className="h-6 w-6 hover:bg-emerald-50 rounded flex items-center justify-center"
              >
                <ChevronDownIcon
                  className={`transition-transform text-emerald-600 ${isExpanded ? "rotate-180" : ""}`}
                />
              </button>
            </div>
          </div>

          {isExpanded && (
            <div className="p-6 space-y-6">
              {/* Connected notice */}
              {isActuallyConnected && (
                <div className="bg-gradient-to-r from-green-50 to-emerald-50/80 border border-green-200 rounded-lg p-4 shadow-sm">
                  <h3 className="text-sm font-medium text-green-800 mb-2">
                    ✓ Connected to Facebook Business Profile
                  </h3>
                  <div className="space-y-1 text-sm text-green-700">
                    <p>
                      • Phone Number:{" "}
                      <strong>{phoneStatusData?.[0]?.display_phone_number || "N/A"}</strong>
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Business Name */}
                <div className="space-y-2">
                  <label htmlFor="wa-businessName" className="text-sm font-medium text-gray-700">
                    Business Name *{" "}
                    {phoneStatusData?.[0]?.verified_name && (
                      <span className="text-xs text-green-600 font-medium">(from Facebook)</span>
                    )}
                  </label>
                  <input
                    id="wa-businessName"
                    type="text"
                    value={getFieldValue("name")}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="Enter your business name"
                    className="w-full border border-emerald-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 disabled:opacity-60 disabled:bg-slate-50"
                    disabled={
                      verificationStatus === "approved" ||
                      !!(phoneStatusData?.[0]?.verified_name)
                    }
                  />
                </div>

                {/* Business Category */}
                <div className="space-y-2">
                  <label htmlFor="wa-businessCategory" className="text-sm font-medium text-gray-700">
                    Business Category *
                  </label>
                  <select
                    id="wa-businessCategory"
                    value={getFieldValue("category")}
                    onChange={(e) => handleInputChange("category", e.target.value)}
                    disabled={verificationStatus === "approved"}
                    className="w-full border border-emerald-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 disabled:opacity-60 disabled:bg-slate-50"
                  >
                    <option value="">Select a category</option>
                    {BUSINESS_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat.toLowerCase().replace(/\s+/g, "_")}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Business Description */}
              <div className="space-y-2">
                <label htmlFor="wa-businessDescription" className="text-sm font-medium text-gray-700">
                  Business Description (Optional)
                </label>
                <textarea
                  id="wa-businessDescription"
                  value={getFieldValue("description")}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder="Describe your business..."
                  rows={4}
                  className="w-full border border-emerald-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 disabled:opacity-60 disabled:bg-slate-50"
                  disabled={verificationStatus === "approved"}
                />
              </div>

              {/* Phone Number */}
              <div className="space-y-2">
                <label htmlFor="wa-phoneNumber" className="text-sm font-medium text-gray-700">
                  Phone Number with Country Code *{" "}
                  {phoneStatusData?.[0]?.display_phone_number && (
                    <span className="text-xs text-green-600 font-medium">(from Facebook)</span>
                  )}
                </label>
                <input
                  id="wa-phoneNumber"
                  type="text"
                  value={phoneNumberValue}
                  onChange={(e) => handleInputChange("phoneNumber", e.target.value)}
                  placeholder={phonePlaceholder}
                  className="w-full border border-emerald-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 disabled:opacity-60 disabled:bg-slate-50"
                  disabled={
                    verificationStatus === "approved" ||
                    !!(phoneStatusData?.[0]?.display_phone_number)
                  }
                />
              </div>
            </div>
          )}
        </div>

        {/* ── Action Buttons ── */}
        <div className="flex items-center gap-3 justify-end">
          {isActuallyConnected && (
            <button
              type="button"
              onClick={() => setShowDeleteDialog(true)}
              disabled={isDeleting}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              <Trash2Icon />
              {isDeleting ? "Deleting..." : "Delete Connection"}
            </button>
          )}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!hasRequiredData() || isSubmitting || verificationStatus === "approved"}
            className="inline-flex items-center gap-2 px-8 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 text-white font-medium shadow-lg disabled:opacity-60 disabled:cursor-not-allowed transition-all"
          >
            {isSubmitting ? "Submitting..." : "Submit For Verification"}
          </button>
        </div>

        {/* ── Delete Confirmation Modal ── */}
        {showDeleteDialog && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
            onClick={() => !isDeleting && setShowDeleteDialog(false)}
          >
            <div
              className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="flex-shrink-0 w-16 h-16 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                  <AlertCircleIcon />
                </div>
                <h2 className="text-2xl font-bold text-red-600">Delete WhatsApp Connection</h2>
              </div>

              <div className="text-base text-gray-700 leading-relaxed pt-2">
                <p className="font-semibold text-gray-900 mb-2">
                  Warning: This action is permanent and cannot be undone!
                </p>
                <p>
                  Are you absolutely sure you want to delete the WhatsApp Business connection? This will:
                </p>
                <ul className="list-disc list-inside mt-3 space-y-1 text-gray-700">
                  <li>Remove all connection data from your account</li>
                  <li>Disconnect your WhatsApp Business API integration</li>
                  <li>Delete all your chat messages</li>
                  <li>Require you to reconnect and reconfigure everything</li>
                  <li>Potentially affect active messaging capabilities</li>
                </ul>
                <p className="mt-4 font-medium text-red-600">
                  This action cannot be reversed. Please confirm that you want to proceed with deletion.
                </p>
              </div>

              <div className="flex gap-3 justify-end mt-6">
                <button
                  type="button"
                  onClick={() => setShowDeleteDialog(false)}
                  disabled={isDeleting}
                  className="px-5 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold disabled:opacity-60"
                >
                  {isDeleting ? "Deleting..." : "Yes, Delete"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

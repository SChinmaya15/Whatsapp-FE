import { useEffect, useState } from "react";
import { getBasicSettings, updateBasicSettings, getCustomers, addCustomer, importCustomers, CustomerPayload, getUsers, TenantUser } from "../api/settings";
import WhatsappSettingsTab from "./WhatsappSettingsTab";
import Skeleton from "../components/Skeleton";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";

interface SettingsPageProps {
  onLogout: () => void;
}

export default function SettingsPage({ onLogout: _onLogout }: SettingsPageProps) {
  const [activeTab, setActiveTab] = useState<"tenant" | "customers" | "users" | "whatsapp">("tenant");
  const [agencyName, setAgencyName] = useState("");
  const [agencyCode, setAgencyCode] = useState("");
  const [maxUsers, setMaxUsers] = useState<number | string>("");
  const [originalValues, setOriginalValues] = useState({
    agencyName: "",
    agencyCode: "",
    maxUsers: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [customers, setCustomers] = useState<any[]>([]);
  const [customerForm, setCustomerForm] = useState<CustomerPayload>({ name: "", email: "", phone: "", source: "", customerId: "" });
  const [custError, setCustError] = useState<string | null>(null);
  const [custSaving, setCustSaving] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [users, setUsers] = useState<TenantUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const s = await getBasicSettings();
        setAgencyName(s.agencyName);
        setAgencyCode(s.agencyCode);
        setMaxUsers(s.maxUsers);
        setOriginalValues({
          agencyName: s.agencyName,
          agencyCode: s.agencyCode,
          maxUsers: String(s.maxUsers)
        });
        const custs = await getCustomers();
        setCustomers(Array.isArray(custs) ? custs : []);
      } catch (e: any) {
        setError(e?.message || "Failed to load settings");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (activeTab === "users" && users.length === 0) {
      const loadUsers = async () => {
        try {
          setUsersLoading(true);
          const u = await getUsers();
          setUsers(Array.isArray(u) ? u : []);
        } catch (e: any) {
          console.error("Failed to load users:", e);
        } finally {
          setUsersLoading(false);
        }
      };
      loadUsers();
    }
  }, [activeTab, users.length]);

  const handleReset = () => {
    setAgencyName(originalValues.agencyName);
    setAgencyCode(originalValues.agencyCode);
    setMaxUsers(originalValues.maxUsers);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      const updated = await updateBasicSettings({
        agencyName,
        agencyCode,
        maxUsers: Number(maxUsers)
      });
      setOriginalValues({
        agencyName: updated.agencyName,
        agencyCode: updated.agencyCode,
        maxUsers: String(updated.maxUsers)
      });
      alert("Settings saved successfully!");
    } catch (e: any) {
      setError(e?.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleAddCustomer = async () => {
    if (!customerForm.name.trim()) {
      setCustError("Name is required");
      return;
    }
    try {
      setCustSaving(true);
      setCustError(null);
      const created = await addCustomer(customerForm);
      setCustomers((prev) => [created, ...prev]);
      setCustomerForm({ name: "", email: "", phone: "", source: "", customerId: "" });
      setShowAddModal(false);
    } catch (e: any) {
      setCustError(e?.message || "Failed to add customer");
    } finally {
      setCustSaving(false);
    }
  };

  const handleImport = async (file: File) => {
    setImportMessage(null);
    setCustError(null);
    try {
      const XLSX = await import("xlsx");
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json(sheet, { defval: "" }) as any[];
      const mapped: CustomerPayload[] = json
        .map((row) => {
          // Normalize keys: trim and lowercase
          const entries = Object.entries(row || {}).reduce<Record<string, any>>((acc, [k, v]) => {
            acc[k.trim().toLowerCase()] = typeof v === "string" ? v.trim() : v;
            return acc;
          }, {});

          // Helper to pick first non-empty from candidates
          const pick = (...keys: string[]) => {
            for (const key of keys) {
              const val = entries[key.toLowerCase()];
              if (val) return String(val).trim();
            }
            return "";
          };

          // Fuzzy pick for email if column name contains "mail" or "email"
          const fuzzyEmail =
            Object.keys(entries).find((k) => k.includes("mail")) ||
            Object.keys(entries).find((k) => k.includes("email"));

          return {
            name: pick("client name", "name", "full name"),
            email: fuzzyEmail ? entries[fuzzyEmail] : pick("client mail id", "email"),
            phone: pick("phone", "mobile"),
            source: pick("source"),
            customerId: pick("customer id", "customerid", "customerid", "client id"),
          };
        })
        .filter((c) => c.name && (c.email || c.phone || c.customerId));

      if (mapped.length === 0) {
        setCustError("No valid rows found. Expect columns like Name, Email, Customer ID.");
        return;
      }

      const res = await importCustomers(mapped);
      setImportMessage(`Imported ${res.imported ?? mapped.length} customers`);
      // refresh list
      const custs = await getCustomers();
      setCustomers(Array.isArray(custs) ? custs : []);
    } catch (e: any) {
      setCustError(e?.message || "Failed to import customers");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleImport(file);
      setShowImportModal(false);
      e.target.value = "";
    }
  };

  const SettingsPageSkeleton = () => (
    <div className="bg-white rounded-xl shadow-sm p-6 space-y-5">
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-lg" />
        <div className="space-y-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </div>
      <div className="flex gap-3">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-10 w-36" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="px-8 pt-6 pb-4">
        <h1 className="text-3xl font-semibold text-slate-800">Settings</h1>
        <p className="text-slate-600 mt-1">Manage your agency configuration and user permissions</p>
      </div>
      <div className="px-8 pb-10 space-y-4">
        <div className="bg-white rounded-xl shadow-sm p-2 border border-slate-100 w-fit">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "tenant" | "customers" | "users" | "whatsapp")}>
            <TabsList className="h-auto w-full justify-start flex-wrap">
              <TabsTrigger value="tenant">Tenant</TabsTrigger>
              <TabsTrigger value="customers">Customers</TabsTrigger>
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        {loading && <SettingsPageSkeleton />}
        {error && <div className="bg-white rounded-xl shadow-sm p-4 text-red-600">{error}</div>}
        {activeTab === "tenant" && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="settings-section-header">
            <div className="section-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
                <polyline points="10 9 9 9 8 9"/>
              </svg>
            </div>
            <div className="section-title-group">
              <h2>Basic Information</h2>
              <p>Update your agency's basic information and identification</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="agency-name" className="text-sm font-medium text-slate-700">Agency Name</label>
                <input
                  id="agency-name"
                  type="text"
                  value={agencyName}
                  onChange={(e) => setAgencyName(e.target.value)}
                  placeholder="Enter agency name"
                  className="border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="agency-code" className="text-sm font-medium text-slate-700">Agency Code</label>
                <input
                  id="agency-code"
                  type="text"
                  value={agencyCode}
                  onChange={(e) => setAgencyCode(e.target.value)}
                  placeholder="Enter agency code"
                  className="border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="max-users" className="text-sm font-medium text-slate-700">Maximum Users</label>
              <input
                id="max-users"
                type="number"
                value={maxUsers}
                onChange={(e) => setMaxUsers(e.target.value)}
                placeholder="Enter maximum users"
                className="border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
              <span className="text-xs text-slate-500">Maximum number of users allowed in your agency</span>
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            <button
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-200 disabled:opacity-60 disabled:cursor-not-allowed"
              onClick={handleReset}
              disabled={saving}
            >
              Reset to Current
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-200 disabled:opacity-60 disabled:cursor-not-allowed"
              onClick={handleSave}
              disabled={saving}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                <polyline points="17 21 17 13 7 13 7 21"/>
                <polyline points="7 3 7 8 15 8"/>
              </svg>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
        )}

        {activeTab === "customers" && (
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-3">
              <div className="section-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <div className="section-title-group">
                <h2>Customers</h2>
                <p>Add customers manually or import from Excel/CSV</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-200 disabled:opacity-60 disabled:cursor-not-allowed"
                onClick={() => setShowAddModal(true)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Add
              </button>
              <button
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-200 disabled:opacity-60 disabled:cursor-not-allowed"
                onClick={() => setShowImportModal(true)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                  <polyline points="10 9 9 9 8 9"/>
                </svg>
                Import
              </button>
            </div>
          </div>

          {customers.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-slate-800">Recent Customers</h3>
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="grid grid-cols-[1.2fr_1.6fr_1.2fr_1fr] px-4 py-3 text-sm font-semibold text-slate-700 bg-slate-50 border-b border-slate-200">
                  <div>Name</div>
                  <div>Email</div>
                  <div>Phone</div>
                  <div>Customer ID</div>
                </div>
                <div className="divide-y divide-slate-200">
                  {customers.slice(0, 10).map((c, idx) => (
                    <div key={c.id || idx} className="grid grid-cols-[1.2fr_1.6fr_1.2fr_1fr] px-4 py-3 text-sm text-slate-800">
                      <div>{c.name || "-"}</div>
                      <div>{c.email || "-"}</div>
                      <div>{c.phone || "-"}</div>
                      <div>{c.customerId || "-"}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
        )}

        {activeTab === "users" && (
          <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
              <div className="section-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <div className="section-title-group">
                <h2>Users</h2>
                <p>View all users in your tenant</p>
              </div>
            </div>

            {usersLoading && (
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="grid grid-cols-[1.5fr_1.5fr_1fr_1fr] px-4 py-3 text-sm font-semibold text-slate-700 bg-slate-50 border-b border-slate-200">
                  <div>Name</div>
                  <div>Email</div>
                  <div>Role</div>
                  <div>Joined</div>
                </div>
                <div className="divide-y divide-slate-200">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <div key={index} className="grid grid-cols-[1.5fr_1.5fr_1fr_1fr] px-4 py-3 gap-4 items-center">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-4 w-5/6" />
                      <Skeleton className="h-6 w-16" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!usersLoading && users.length === 0 && (
              <div className="text-slate-500">No users found for this tenant.</div>
            )}

            {!usersLoading && users.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="grid grid-cols-[1.5fr_1.5fr_1fr_1fr] px-4 py-3 text-sm font-semibold text-slate-700 bg-slate-50 border-b border-slate-200">
                  <div>Name</div>
                  <div>Email</div>
                  <div>Role</div>
                  <div>Joined</div>
                </div>
                <div className="divide-y divide-slate-200">
                  {users.map((u) => (
                    <div key={u.id} className="grid grid-cols-[1.5fr_1.5fr_1fr_1fr] px-4 py-3 text-sm text-slate-800">
                      <div>{u.firstName} {u.lastName}</div>
                      <div>{u.email}</div>
                      <div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          u.role === "Owner" ? "bg-purple-100 text-purple-700" :
                          u.role === "Admin" ? "bg-blue-100 text-blue-700" :
                          "bg-slate-100 text-slate-700"
                        }`}>
                          {u.role || "User"}
                        </span>
                      </div>
                      <div>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "whatsapp" && <WhatsappSettingsTab />}

        {showAddModal && (
          <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="text-lg font-semibold text-slate-800">Add Customer</h2>
                <button className="modal-close" onClick={() => setShowAddModal(false)} aria-label="Close">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
              <div className="modal-form">
                <div className="form-row">
                  <div className="form-group">
                    <label className="text-sm text-slate-600">Name *</label>
                    <input
                      type="text"
                      value={customerForm.name}
                      onChange={(e) => setCustomerForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Enter customer name"
                    />
                  </div>
                  <div className="form-group">
                    <label className="text-sm text-slate-600">Email</label>
                    <input
                      type="email"
                      value={customerForm.email}
                      onChange={(e) => setCustomerForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="Enter email"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="text-sm text-slate-600">Phone</label>
                    <input
                      type="tel"
                      value={customerForm.phone}
                      onChange={(e) => setCustomerForm((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="Enter phone"
                    />
                  </div>
                  <div className="form-group">
                    <label className="text-sm text-slate-600">Source</label>
                    <input
                      type="text"
                      value={customerForm.source}
                      onChange={(e) => setCustomerForm((p) => ({ ...p, source: e.target.value }))}
                      placeholder="Website / Social / Other"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="text-sm text-slate-600">Customer ID</label>
                  <input
                    type="text"
                    value={customerForm.customerId}
                    onChange={(e) => setCustomerForm((p) => ({ ...p, customerId: e.target.value }))}
                    placeholder="External customer ID"
                  />
                </div>
                {custError && <div className="error-message">{custError}</div>}
                <div className="modal-actions">
                  <button
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-200 disabled:opacity-60 disabled:cursor-not-allowed"
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    disabled={custSaving}
                  >
                    Cancel
                  </button>
                  <button
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-200 disabled:opacity-60 disabled:cursor-not-allowed"
                    type="button"
                    onClick={handleAddCustomer}
                    disabled={custSaving}
                  >
                    {custSaving ? "Adding..." : "Add Customer"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showImportModal && (
          <div className="modal-overlay" onClick={() => setShowImportModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="text-lg font-semibold text-slate-800">Import Customers</h2>
                <button className="modal-close" onClick={() => setShowImportModal(false)} aria-label="Close">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
              <div className="modal-form">
                <p className="text-sm text-slate-600">
                  Upload an Excel/CSV file with columns: <strong>Client Name</strong>, <strong>Client Mail ID</strong>, <strong>Customer ID</strong>.
                </p>
                <div className="modal-actions" style={{ justifyContent: "space-between" }}>
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-200 cursor-pointer">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                      <polyline points="14 2 14 8 20 8"/>
                      <line x1="16" y1="13" x2="8" y2="13"/>
                      <line x1="16" y1="17" x2="8" y2="17"/>
                      <polyline points="10 9 9 9 8 9"/>
                    </svg>
                    <input type="file" accept=".xlsx,.xls,.csv" style={{ display: "none" }} onChange={handleFileChange} />
                    Choose File
                  </label>
                  {importMessage && <span className="muted">{importMessage}</span>}
                </div>
                {custError && <div className="error-message">{custError}</div>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


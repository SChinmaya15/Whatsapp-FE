import { useEffect, useState } from "react";
import { getTicketById, TicketDto } from "../api/tickets";
import Skeleton from "../components/Skeleton";

interface TicketDetailsPageProps {
  ticketId: string;
  onBack: () => void;
  onUpdate?: () => void;
}

const STAGES = [
  { id: "New", label: "New Ticket", icon: "○" },
  { id: "Contacted", label: "Contacted", icon: "📞" },
  { id: "Pending", label: "Pending", icon: "⏳" },
  { id: "Resolved", label: "Resolved", icon: "✅" },
];

export default function TicketDetailsPage({ ticketId, onBack, onUpdate }: TicketDetailsPageProps) {
  const [ticket, setTicket] = useState<TicketDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadTicket = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getTicketById(ticketId);
        setTicket(data);
      } catch (e: any) {
        setError(e?.message || "Failed to load ticket details");
      } finally {
        setLoading(false);
      }
    };

    if (ticketId) {
      loadTicket();
    }
  }, [ticketId]);

  const statusClass = (status?: string) => {
    if (status === "PENDING" || status === "InProgress") return "badge pending";
    if (status === "RESOLVED" || status === "Closed") return "badge resolved";
    return "badge new";
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const getStageIndex = (stage?: string) => {
    const index = STAGES.findIndex(s => s.id === stage || s.label.toLowerCase().includes((stage || "").toLowerCase()));
    return index >= 0 ? index : 0;
  };

  const getPriorityColor = (priority?: number) => {
    if (!priority) return "#e5e7eb";
    if (priority >= 75) return "#ef4444"; // High/Urgent - red
    if (priority >= 50) return "#f59e0b"; // Medium - orange
    if (priority >= 25) return "#10b981"; // Low - green
    return "#e5e7eb"; // Very low - gray
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white shadow-sm">
          <button className="inline-flex items-center gap-2 text-slate-700 hover:text-slate-900" onClick={onBack}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            <span className="text-sm font-medium">Back</span>
          </button>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-[65%_35%] gap-4">
            <div className="space-y-4">
              <div className="bg-white rounded-xl shadow-sm p-4 space-y-4">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-16 w-full" />
              </div>
              <div className="bg-white rounded-xl shadow-sm p-4 space-y-4">
                <Skeleton className="h-6 w-44" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <Skeleton key={index} className="h-14 w-full" />
                  ))}
                </div>
                <Skeleton className="h-24 w-full" />
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-4 space-y-4">
              <Skeleton className="h-6 w-28" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-36 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white shadow-sm">
          <button className="inline-flex items-center gap-2 text-slate-700 hover:text-slate-900" onClick={onBack}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            <span className="text-sm font-medium">Back</span>
          </button>
        </div>
        <div className="p-6">
          <div className="bg-white rounded-xl shadow-sm p-6 text-center text-red-600">
            {error || "Ticket not found"}
          </div>
        </div>
      </div>
    );
  }

  const currentStageIndex = getStageIndex(ticket.stage);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3">
          <button className="inline-flex items-center gap-2 text-slate-700 hover:text-slate-900" onClick={onBack}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            <span className="text-sm font-medium">Back</span>
          </button>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-slate-900">{ticket.name || "Unnamed Ticket"}</h1>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                statusClass(ticket.status) === "badge pending"
                  ? "bg-amber-100 text-amber-700"
                  : statusClass(ticket.status) === "badge resolved"
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-blue-100 text-blue-700"
              }`}
            >
              {ticket.status || "NEW"}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-action">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            Message
          </button>
          <button className="btn-action">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
            Add Task
          </button>
          <button className="btn-action">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            Create Booking
          </button>
          <button className="btn-primary">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Edit
          </button>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-[65%_35%] gap-4">
          {/* Left Column */}
          <div className="space-y-4">
            {/* Ticket Progress Section */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h2 className="text-lg font-semibold text-slate-800 mb-3">Ticket Progress</h2>
              <div className="ticket-progress-bar">
                {STAGES.map((stage, index) => {
                  const isActive = index <= currentStageIndex;
                  const isCurrent = index === currentStageIndex;
                  return (
                    <div key={stage.id} className={`progress-step ${isActive ? "active" : ""} ${isCurrent ? "current" : ""}`}>
                      <div className="progress-step-icon">{stage.icon}</div>
                      <div className="progress-step-label">{stage.label}</div>
                      {index < STAGES.length - 1 && (
                        <div className={`progress-connector ${isActive ? "active" : ""}`} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Ticket Information Section */}
            <div className="bg-white rounded-xl shadow-sm p-4 space-y-4">
              <div className="border-b border-slate-200 pb-3">
                <h2 className="text-lg font-semibold text-slate-800">Ticket Information</h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-semibold text-slate-700 mb-3">Basic Information</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-medium text-slate-500 uppercase">Name</label>
                      <div className="text-slate-800">{ticket.name || "-"}</div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-medium text-slate-500 uppercase">Source</label>
                      <div className="uppercase text-slate-800">{ticket.source || "-"}</div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-medium text-slate-500 uppercase">Email</label>
                      <div>
                        {ticket.email ? (
                          <a className="text-sky-600 hover:underline" href={`mailto:${ticket.email}`}>{ticket.email}</a>
                        ) : (
                          "-"
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-medium text-slate-500 uppercase">Created At</label>
                      <div className="text-slate-800">{formatDate(ticket.created)}</div>
                    </div>
                  </div>
                </div>

                {ticket.description && (
                  <div>
                    <h3 className="text-base font-semibold text-slate-700 mb-2">Description</h3>
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 leading-relaxed">
                      {ticket.description}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl shadow-sm p-4 space-y-4">
              <div className="border-b border-slate-200 pb-3">
                <h2 className="text-lg font-semibold text-slate-800">AI Insights</h2>
              </div>
              
              <div>
                <h3 className="text-sm font-semibold text-slate-600 mb-2">Priority Score</h3>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all"
                      style={{ 
                        width: `${ticket.priority || 0}%`,
                        backgroundColor: getPriorityColor(ticket.priority)
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-slate-800 min-w-[40px] text-right">{ticket.priority || 0}</span>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-600 mb-2">Suggested Next Action</h3>
                <p className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3 leading-relaxed">
                  {ticket.stage === "New" || !ticket.stage
                    ? "Send introductory email to initiate contact"
                    : ticket.stage === "Contacted"
                    ? "Follow up with proposal or additional information"
                    : ticket.stage === "Qualified"
                    ? "Send detailed proposal with pricing"
                    : ticket.stage === "Proposal"
                    ? "Schedule a call to discuss proposal details"
                    : ticket.stage === "Negotiation"
                    ? "Finalize terms and prepare booking documents"
                    : "Review and update ticket status"}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-600 mb-2">Suggested Reply Subject</h3>
                <p className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3 leading-relaxed">
                  {ticket.name
                    ? `Welcome to TickMaster - Let's Start Planning Your Request`
                    : "Thank you for contacting us - We're here to help"}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-600 mb-2">Suggested Reply Template</h3>
                <div className="relative">
                  <textarea
                    className="w-full min-h-[150px] p-3 border border-slate-200 rounded-lg text-sm text-slate-700 leading-relaxed bg-white focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-400 resize-vertical"
                    readOnly
                    value={`Hi ${ticket.name || "there"},

Thank you for reaching out to TickMaster! To help us assist you better, could you share any additional preferences or requirements?

${ticket.description ? `Regarding your inquiry: ${ticket.description.substring(0, 100)}${ticket.description.length > 100 ? "..." : ""}` : ""}

Looking forward to helping you!

Best regards,
TickMaster Team`}
                  />
                  <button className="btn-primary absolute bottom-3 right-3">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="22" y1="2" x2="11" y2="13" />
                      <polygon points="22 2 15 22 11 13 2 9 22 2" />
                    </svg>
                    Send
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

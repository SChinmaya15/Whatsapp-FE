import { useEffect, useMemo, useState } from "react";
import { getTickets, TicketDto } from "../api/tickets";
import AddTicketModal from "../components/AddTicketModal";
import TicketDetailsPage from "./TicketDetailsPage";

type TicketStage = "All" | "New" | "Contacted" | "Pending" | "Resolved";
type TicketStatus = "NEW" | "PENDING" | "RESOLVED" | string;

export default function TicketsPage() {
  const [stageFilter, setStageFilter] = useState<TicketStage>("All");
  const [search, setSearch] = useState("");
  const [tickets, setTickets] = useState<TicketDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  const loadTickets = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getTickets(stageFilter === "All" ? undefined : stageFilter, search);
      setTickets(data || []);
    } catch (e: any) {
      setError(e?.message || "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, [stageFilter, search]);

  const filteredTickets = useMemo(() => {
    if (!tickets) return [];
    if (stageFilter === "All" && !search.trim()) return tickets;
    const query = search.toLowerCase();
    return tickets.filter((t) => {
      const stageOk = stageFilter === "All" || (t.stage || "").toLowerCase() === stageFilter.toLowerCase();
      const searchOk =
        !query ||
        (t.name || "").toLowerCase().includes(query) ||
        (t.email || "").toLowerCase().includes(query) ||
        (t.phone || "").toLowerCase().includes(query);
      return stageOk && searchOk;
    });
  }, [tickets, stageFilter, search]);

  const tabs: TicketStage[] = ["All", "New", "Contacted", "Pending", "Resolved"];

  const statusClass = (status: TicketStatus) => {
    if (status === "PENDING") return "badge pending";
    if (status === "RESOLVED") return "badge resolved";
    return "badge new";
  };

  const handleTicketClick = (ticket: TicketDto) => {
    if (ticket.id) {
      setSelectedTicketId(ticket.id);
    }
  };

  // Show details page if a ticket is selected
  if (selectedTicketId) {
    return (
      <TicketDetailsPage
        ticketId={selectedTicketId}
        onBack={() => setSelectedTicketId(null)}
        onUpdate={() => {
          loadTickets();
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex items-center justify-between px-8 pt-6 pb-4">
        <div>
          <h1 className="text-3xl font-semibold text-slate-800">Tickets</h1>
          <p className="text-slate-600 mt-1">Manage and track your potential clients</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button 
            className="btn-ghost icon-button-chip"
            onClick={() => setIsAddModalOpen(true)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14m-7-7h14" />
            </svg>
            Add Ticket
          </button>
          <button className="btn-secondary icon-button-chip">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 4h7l3 3h6v13H4z" />
            </svg>
            Import Tickets
          </button>
          <button className="btn-secondary icon-button-chip">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Export Tickets
          </button>
        </div>
      </div>

      <div className="px-8 pb-8 space-y-4">
        <div className="bg-white rounded-xl shadow-sm p-4 flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
          <div className="flex-1 flex items-center gap-3">
            <span className="text-slate-500">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
              type="text"
              placeholder="Search Tickets..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2 text-sm text-slate-600">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>Pick a date</span>
            </div>
            <button className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center gap-2">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="4" y1="21" x2="4" y2="14" />
                <line x1="4" y1="10" x2="4" y2="3" />
                <line x1="12" y1="21" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12" y2="3" />
                <line x1="20" y1="21" x2="20" y2="16" />
                <line x1="20" y1="12" x2="20" y2="3" />
                <line x1="1" y1="14" x2="7" y2="14" />
                <line x1="9" y1="8" x2="15" y2="8" />
                <line x1="17" y1="16" x2="23" y2="16" />
              </svg>
              Filters (3)
            </button>
            <button className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center gap-2">
              Reset
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              className={`px-3 py-2 rounded-lg text-sm font-medium border ${
                stageFilter === tab
                  ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
              onClick={() => setStageFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="grid grid-cols-[1.2fr_1.4fr_1fr_1fr_1fr_1fr_0.6fr] px-4 py-3 text-sm font-semibold text-slate-700 bg-slate-50 border-b border-slate-200">
            <div>Name</div>
            <div>Contact</div>
            <div>Status</div>
            <div>Source</div>
            <div>Priority</div>
            <div>Created</div>
            <div className="text-right">Actions</div>
          </div>
          <div className="divide-y divide-slate-200">
            {loading && <div className="px-4 py-3 text-sm">Loading tickets...</div>}
            {error && <div className="px-4 py-3 text-sm text-red-600">{error}</div>}
            {!loading && !error && filteredTickets.map((Ticket) => (
              <div 
                key={Ticket.id || Ticket.ticketNumber} 
                className="grid grid-cols-[1.2fr_1.4fr_1fr_1fr_1fr_1fr_0.6fr] px-4 py-3 text-sm text-slate-800 hover:bg-slate-50 cursor-pointer"
                onClick={() => handleTicketClick(Ticket)}
              >
                <div className="font-semibold">{Ticket.name || "-"}</div>
                <div className="flex flex-col">
                  <span>{Ticket.email || "-"}</span>
                  {Ticket.phone && <span className="text-slate-500 text-xs">{Ticket.phone}</span>}
                </div>
                <div>
                  <span className={statusClass((Ticket.status as TicketStatus) || "NEW")}>{Ticket.status || "NEW"}</span>
                </div>
                <div className="uppercase">{Ticket.source || "-"}</div>
                <div>
                  <div className="priority-meter">
                    <span className="priority-dot" />
                    <div className="priority-track">
                      <div className="priority-fill" style={{ width: `${Ticket.priority || 0}%` }} />
                    </div>
                    <span className="priority-value">{Ticket.priority || 0}</span>
                  </div>
                </div>
                <div>{Ticket.created ? new Date(Ticket.created).toLocaleDateString() : "-"}</div>
                <div className="text-right">
                  <button 
                    className="ghost-icon"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="5" cy="12" r="1" />
                      <circle cx="12" cy="12" r="1" />
                      <circle cx="19" cy="12" r="1" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
            {!loading && !error && filteredTickets.length === 0 && (
              <div className="px-4 py-4 text-sm text-slate-600">No tickets found.</div>
            )}
          </div>
        </div>
      </div>

      <AddTicketModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => {
          loadTickets();
        }}
      />
    </div>
  );
}


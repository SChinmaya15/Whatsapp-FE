import { useEffect, useMemo, useRef, useState } from "react";
import {
  Calendar,
  Download,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Upload,
} from "lucide-react";
import { getTickets, TicketDto } from "../api/tickets";
import AddTicketModal from "../components/AddTicketModal";
import TicketRow from "../components/tickets/TicketRow";
import TicketDetailsPage from "./TicketDetailsPage";
import Skeleton from "../components/Skeleton";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";

type TicketStage = "All" | "New" | "Contacted" | "Pending" | "Resolved";

export default function TicketsPage() {
  const [stageFilter, setStageFilter] = useState<TicketStage>("All");
  const [search, setSearch] = useState("");
  const [tickets, setTickets] = useState<TicketDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const tableScrollRef = useRef<HTMLDivElement | null>(null);
  const [scrollHints, setScrollHints] = useState({ left: false, right: false });

  const normalizeStage = (stage?: string): TicketStage => {
    const value = (stage || "").trim().toLowerCase();
    if (value === "new") return "New";
    if (value === "contacted") return "Contacted";
    if (value === "pending") return "Pending";
    if (value === "resolved") return "Resolved";
    return "All";
  };

  const loadTickets = async () => {
    try {
      setLoading(true);
      setError(null);
      // Always fetch the full list and apply stage tabs on client
      // so tab counts stay accurate and consistent.
      const data = await getTickets(undefined, search);
      setTickets(data || []);
    } catch (e: any) {
      setError(e?.message || "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, [search]);

  const filteredTickets = useMemo(() => {
    if (!tickets) return [];
    if (stageFilter === "All") return tickets;
    const query = search.toLowerCase();
    return tickets.filter((t) => {
      const stageOk = normalizeStage(t.stage) === stageFilter;
      const searchOk =
        !query ||
        (t.name || "").toLowerCase().includes(query) ||
        (t.email || "").toLowerCase().includes(query) ||
        (t.phone || "").toLowerCase().includes(query);
      return stageOk && searchOk;
    });
  }, [tickets, stageFilter]);

  const tabs: TicketStage[] = ["All", "New", "Contacted", "Pending", "Resolved"];

  const stageCounts = useMemo(() => {
    const counts: Record<TicketStage, number> = {
      All: tickets.length,
      New: 0,
      Contacted: 0,
      Pending: 0,
      Resolved: 0,
    };
    for (const ticket of tickets) {
      const stage = normalizeStage(ticket.stage);
      if (stage === "New" || stage === "Contacted" || stage === "Pending" || stage === "Resolved") {
        counts[stage] += 1;
      }
    }
    return counts;
  }, [tickets]);

  const summary = useMemo(() => {
    return {
      total: tickets.length,
      pending: tickets.filter((ticket) => (ticket.status || "").toUpperCase() === "PENDING").length,
      resolved: tickets.filter((ticket) => (ticket.status || "").toUpperCase() === "RESOLVED").length,
      highPriority: tickets.filter((ticket) => (ticket.priority || 0) >= 75).length,
    };
  }, [tickets]);

  const handleTicketClick = (ticket: TicketDto) => {
    if (ticket.id) {
      setSelectedTicketId(ticket.id);
    }
  };

  const updateScrollHints = () => {
    const element = tableScrollRef.current;
    if (!element) return;
    const { scrollLeft, scrollWidth, clientWidth } = element;
    const maxScrollLeft = Math.max(0, scrollWidth - clientWidth);
    setScrollHints({
      left: scrollLeft > 2,
      right: scrollLeft < maxScrollLeft - 2,
    });
  };

  useEffect(() => {
    updateScrollHints();
    window.addEventListener("resize", updateScrollHints);
    return () => window.removeEventListener("resize", updateScrollHints);
  }, [filteredTickets.length, loading]);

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
          <p className="text-slate-600 mt-1">Track pipeline progress and follow up faster</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => setIsAddModalOpen(true)}>
            <Plus size={16} />
            Add Ticket
          </Button>
          <Button variant="secondary">
            <Upload size={16} />
            Import Tickets
          </Button>
          <Button variant="secondary">
            <Download size={16} />
            Export Tickets
          </Button>
        </div>
      </div>

      <div className="px-8 pb-8 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4">
            <p className="text-sm text-slate-500">Total Tickets</p>
            <p className="text-2xl font-semibold text-slate-900 mt-1">{summary.total}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4">
            <p className="text-sm text-slate-500">Pending</p>
            <p className="text-2xl font-semibold text-amber-600 mt-1">{summary.pending}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4">
            <p className="text-sm text-slate-500">Resolved</p>
            <p className="text-2xl font-semibold text-emerald-600 mt-1">{summary.resolved}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4">
            <p className="text-sm text-slate-500">High Priority</p>
            <p className="text-2xl font-semibold text-rose-600 mt-1">{summary.highPriority}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4 flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              className="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
              type="text"
              placeholder="Search tickets, email, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2 text-sm text-slate-600">
            <Button variant="secondary">
              <Calendar size={16} />
              Pick a date
            </Button>
            <Button variant="secondary">
              <SlidersHorizontal size={16} />
              Filters (3)
            </Button>
            <Button variant="ghost" onClick={() => setSearch("")}>
              <RotateCcw size={16} />
              Reset
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-2 border border-slate-100">
          <Tabs value={stageFilter} onValueChange={(value) => setStageFilter(value as TicketStage)}>
            <TabsList className="h-auto w-full justify-start flex-wrap">
              {tabs.map((tab) => (
                <TabsTrigger key={tab} value={tab} className="gap-2">
                  {tab}
                  <Badge
                    variant="secondary"
                    className={
                      stageFilter === tab
                        ? "bg-emerald-700 text-white border-emerald-700 min-w-[1.35rem] justify-center font-semibold"
                        : "bg-slate-200 text-slate-800 border-slate-300 min-w-[1.35rem] justify-center font-semibold"
                    }
                  >
                    {stageCounts[tab]}
                  </Badge>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden relative">
          <div ref={tableScrollRef} className="overflow-x-auto" onScroll={updateScrollHints}>
            <div className="min-w-[1060px]">
              <Table>
                <TableHeader className="sticky top-0 z-10 bg-slate-50">
                  <TableRow className="hover:bg-slate-50">
                    <TableHead>Lead</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead className="w-[140px]">Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading &&
                    Array.from({ length: 6 }).map((_, index) => (
                      <TableRow key={index} className="hover:bg-transparent">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Skeleton className="h-9 w-9 rounded-full" />
                            <Skeleton className="h-4 w-40" />
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-40" />
                            <Skeleton className="h-3 w-28" />
                          </div>
                        </TableCell>
                        <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-36" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                      </TableRow>
                    ))}

                  {!loading &&
                    !error &&
                    filteredTickets.map((ticket) => (
                      <TicketRow
                        key={ticket.id || ticket.ticketNumber}
                        ticket={ticket}
                        onOpen={handleTicketClick}
                      />
                    ))}

                  {!loading && error && (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={8} className="text-sm text-red-600 py-6">
                        {error}
                      </TableCell>
                    </TableRow>
                  )}

                  {!loading && !error && filteredTickets.length === 0 && (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={8} className="py-10 text-center">
                        <p className="text-sm font-medium text-slate-700">No tickets found</p>
                        <p className="text-sm text-slate-500 mt-1">Try changing search or tab filters.</p>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
          {scrollHints.left && (
            <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-slate-200/60 to-transparent" />
          )}
          {scrollHints.right && (
            <div className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-slate-200/60 to-transparent" />
          )}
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


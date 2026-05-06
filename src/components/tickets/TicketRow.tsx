import { Clock3, ExternalLink, Mail, MoreHorizontal, Phone } from "lucide-react";
import { TicketDto } from "../../api/tickets";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { TableCell, TableRow } from "../ui/table";

type TicketStage = "All" | "New" | "Contacted" | "Pending" | "Resolved";
type NormalizedStatus = "NEW" | "OPEN" | "IN_PROGRESS" | "PENDING" | "RESOLVED";

interface TicketRowProps {
  ticket: TicketDto;
  onOpen: (ticket: TicketDto) => void;
}

const normalizeStage = (stage?: string): TicketStage => {
  const value = (stage || "").trim().toLowerCase();
  if (value === "new") return "New";
  if (value === "contacted") return "Contacted";
  if (value === "pending") return "Pending";
  if (value === "resolved") return "Resolved";
  return "All";
};

const normalizeStatus = (status?: string): NormalizedStatus => {
  const value = (status || "").trim().toLowerCase();
  if (!value || value === "new") return "NEW";
  if (value === "open") return "OPEN";
  if (value === "inprogress" || value === "in_progress" || value === "in progress") return "IN_PROGRESS";
  if (value === "pending") return "PENDING";
  if (value === "resolved" || value === "closed") return "RESOLVED";
  return "NEW";
};

const getStatusMeta = (status?: string) => {
  const normalized = normalizeStatus(status);
  switch (normalized) {
    case "RESOLVED":
      return { label: "Resolved", variant: "success" as const, dotClass: "bg-emerald-500" };
    case "IN_PROGRESS":
      return { label: "In Progress", variant: "info" as const, dotClass: "bg-sky-500" };
    case "PENDING":
      return { label: "Pending", variant: "warning" as const, dotClass: "bg-amber-500" };
    case "OPEN":
      return { label: "Open", variant: "info" as const, dotClass: "bg-blue-500" };
    default:
      return { label: "New", variant: "secondary" as const, dotClass: "bg-slate-500" };
  }
};

const getStageMeta = (stage?: string) => {
  const normalized = normalizeStage(stage);
  switch (normalized) {
    case "Resolved":
      return { label: "Resolved", variant: "success" as const, dotClass: "bg-emerald-500" };
    case "Pending":
      return { label: "Pending", variant: "warning" as const, dotClass: "bg-amber-500" };
    case "Contacted":
      return { label: "Contacted", variant: "indigo" as const, dotClass: "bg-indigo-500" };
    case "New":
      return { label: "New", variant: "info" as const, dotClass: "bg-sky-500" };
    default:
      return { label: "Unassigned", variant: "secondary" as const, dotClass: "bg-slate-400" };
  }
};

const getPriorityMeta = (priority?: number) => {
  const value = Math.max(0, Math.min(priority || 0, 100));
  if (value >= 75) return { value, label: "High", tone: "text-rose-700", bar: "from-rose-500 to-rose-400" };
  if (value >= 50) return { value, label: "Medium", tone: "text-amber-700", bar: "from-amber-500 to-amber-400" };
  if (value >= 25) return { value, label: "Low", tone: "text-emerald-700", bar: "from-emerald-500 to-emerald-400" };
  return { value, label: "None", tone: "text-slate-500", bar: "from-slate-300 to-slate-200" };
};

const getInitials = (name?: string) => {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() || "").join("");
};

const formatSource = (source?: string) => {
  if (!source) return "Unknown";
  return source
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
};

const formatRelativeDate = (value?: string) => {
  if (!value) return "";
  const date = new Date(value).getTime();
  const diff = Date.now() - date;
  const day = 1000 * 60 * 60 * 24;
  if (diff < day) return "Today";
  if (diff < day * 2) return "Yesterday";
  const days = Math.floor(diff / day);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  const years = Math.floor(months / 12);
  return `${years}y ago`;
};

export default function TicketRow({ ticket, onOpen }: TicketRowProps) {
  const stage = getStageMeta(ticket.stage);
  const status = getStatusMeta(ticket.status);
  const priority = getPriorityMeta(ticket.priority);

  return (
    <TableRow className="cursor-pointer" onClick={() => onOpen(ticket)}>
      <TableCell>
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-semibold text-xs shrink-0">
            {getInitials(ticket.name)}
          </div>
          <div className="min-w-0">
            <p className="font-semibold truncate">{ticket.name || "-"}</p>
            <p className="text-xs text-slate-500 truncate">#{ticket.ticketNumber || "N/A"}</p>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <div className="flex flex-col gap-1">
          {ticket.email ? (
            <a
              href={`mailto:${ticket.email}`}
              onClick={(event) => event.stopPropagation()}
              className="text-slate-700 hover:text-emerald-700 hover:underline truncate inline-flex items-center gap-1"
            >
              <Mail size={12} />
              {ticket.email}
            </a>
          ) : (
            <span className="text-slate-400">No email</span>
          )}
          {ticket.phone ? (
            <a
              href={`tel:${ticket.phone}`}
              onClick={(event) => event.stopPropagation()}
              className="text-slate-500 text-xs hover:text-slate-700 truncate inline-flex items-center gap-1"
            >
              <Phone size={12} />
              {ticket.phone}
            </a>
          ) : (
            <span className="text-slate-400 text-xs">No phone</span>
          )}
        </div>
      </TableCell>
      <TableCell>
        <Badge variant={stage.variant} className="gap-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${stage.dotClass}`} />
          {stage.label}
        </Badge>
      </TableCell>
      <TableCell>
        <Badge variant={status.variant} className="gap-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
          {status.label}
        </Badge>
      </TableCell>
      <TableCell>
        <div className="space-y-1 min-w-[120px]">
          <div className="flex items-center justify-between text-xs">
            <span className={`font-medium ${priority.tone}`}>{priority.label}</span>
            <span className="text-slate-500">{priority.value}</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${priority.bar}`}
              style={{ width: `${priority.value}%` }}
            />
          </div>
        </div>
      </TableCell>
      <TableCell>
        <Badge variant="secondary" className="rounded-md">
          {formatSource(ticket.source)}
        </Badge>
      </TableCell>
      <TableCell>
        <div className="flex flex-col items-start min-w-[120px]">
          <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">
            {formatDate(ticket.created)}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-slate-500 whitespace-nowrap mt-0.5">
            <Clock3 size={11} className="text-slate-400" />
            {formatRelativeDate(ticket.created) || "Unknown"}
          </span>
        </div>
      </TableCell>
      <TableCell className="text-right">
        <div className="inline-flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            title="Open ticket"
            aria-label="Open ticket"
            onClick={(event) => {
              event.stopPropagation();
              onOpen(ticket);
            }}
          >
            <ExternalLink size={14} />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" onClick={(event) => event.stopPropagation()}>
                <MoreHorizontal size={16} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={(event) => event.stopPropagation()}>
                Send WhatsApp message
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(event) => event.stopPropagation()}>
                Mark as resolved
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(event) => event.stopPropagation()}>
                Edit ticket
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </TableCell>
    </TableRow>
  );
}

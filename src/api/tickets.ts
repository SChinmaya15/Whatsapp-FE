import { httpGet, httpPost } from "./http";

export interface TicketDto {
  id?: string;
  ticketNumber: string;
  name?: string;
  email?: string;
  phone?: string;
  status?: string;
  source?: string;
  priority?: number;
  budget?: string;
  created?: string;
  stage?: string;
  subject?: string;
  description?: string;
}

export interface CreateTicketRequest {
  contactName?: string;
  contactEmail?: string;
  customerPhoneNumber?: string;
  subject: string;
  description: string;
  status?: string;
  priority?: string;
  source?: string;
  stage?: string;
  priorityScore?: number;
  budget?: string;
}

export async function getTickets(stage?: string, search?: string) {
  const params = new URLSearchParams();
  if (stage && stage !== "All") params.append("stage", stage);
  if (search) params.append("search", search);
  const qs = params.toString() ? `?${params.toString()}` : "";
  return httpGet<TicketDto[]>(`/api/tickets${qs}`);
}

export async function createTicket(ticket: CreateTicketRequest) {
  return httpPost<TicketDto>(`/api/tickets`, ticket);
}

export async function getTicketById(id: string) {
  return httpGet<TicketDto>(`/api/tickets/${id}`);
}


import { httpGet } from "./http";

export interface InsightsSummary {
  totalMessages: number;
  totalUsers: number;
  totalTickets: number;
  openTickets: number;
}

export async function getInsightsSummary() {
  return httpGet<InsightsSummary>(`/api/insights/summary`);
}


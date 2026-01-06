
import { useEffect, useState } from "react";
import { getInsightsSummary, InsightsSummary } from "../api/insights";

export default function DashboardPage() {
  const [data, setData] = useState<InsightsSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const summary = await getInsightsSummary();
        setData(summary);
      } catch (e: any) {
        setError(e?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="px-8 pt-6 pb-4">
        <h1 className="text-3xl font-semibold text-slate-800">Dashboard</h1>
        <p className="text-slate-600 mt-1">Overview of your business metrics and activities</p>
      </div>
      <div className="px-8 pb-8">
        {loading && <div className="bg-white rounded-xl shadow-sm p-4">Loading...</div>}
        {error && <div className="bg-white rounded-xl shadow-sm p-4 text-red-600">{error}</div>}
        {!loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl shadow-sm p-4 flex flex-col gap-3">
              <div className="h-10 w-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-600">Total Conversations</h3>
                <p className="text-3xl font-bold text-slate-900">{data?.totalMessages ?? 0}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-4 flex flex-col gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-600">Active Users</h3>
                <p className="text-3xl font-bold text-slate-900">{data?.totalUsers ?? 0}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-4 flex flex-col gap-3">
              <div className="h-10 w-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="20" x2="18" y2="10"/>
                  <line x1="12" y1="20" x2="12" y2="4"/>
                  <line x1="6" y1="20" x2="6" y2="14"/>
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-600">Tickets</h3>
                <p className="text-3xl font-bold text-slate-900">{data?.totalTickets ?? 0}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-4 flex flex-col gap-3">
              <div className="h-10 w-10 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-600">Open Tickets</h3>
                <p className="text-3xl font-bold text-slate-900">{data?.openTickets ?? 0}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


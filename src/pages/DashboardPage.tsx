import { useEffect, useState, useMemo } from "react";
import { getInsightsSummary, InsightsSummary } from "../api/insights";
import Skeleton from "../components/Skeleton";

// Simple SVG-based charts (no external dependencies)
function BarChart({ data, colors }: { data: { label: string; value: number }[]; colors: string[] }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="flex items-end gap-3 h-40 px-2">
      {data.map((d, i) => (
        <div key={d.label} className="flex-1 flex flex-col items-center gap-2">
          <div
            className="w-full rounded-t-md transition-all duration-500"
            style={{
              height: `${(d.value / max) * 100}%`,
              minHeight: 8,
              backgroundColor: colors[i % colors.length],
            }}
          />
          <span className="text-xs text-slate-500 font-medium">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

function DonutChart({ value, total, color, label }: { value: number; total: number; color: string; label: string }) {
  const pct = total > 0 ? (value / total) * 100 : 0;
  const circumference = 2 * Math.PI * 40;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="100" height="100" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#e2e8f0" strokeWidth="10" />
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
          className="transition-all duration-700"
        />
        <text x="50" y="50" textAnchor="middle" dy="0.35em" className="text-xl font-bold fill-slate-800">
          {Math.round(pct)}%
        </text>
      </svg>
      <span className="text-sm text-slate-600 font-medium">{label}</span>
    </div>
  );
}

function LineChart({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * 280 + 10;
    const y = 90 - ((v - min) / range) * 70;
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg viewBox="0 0 300 100" className="w-full h-24">
      <defs>
        <linearGradient id={`gradient-${color}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
      {data.map((v, i) => {
        const x = (i / (data.length - 1)) * 280 + 10;
        const y = 90 - ((v - min) / range) * 70;
        return <circle key={i} cx={x} cy={y} r="3" fill={color} />;
      })}
    </svg>
  );
}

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

  // Generate mock weekly data based on totals
  const weeklyData = useMemo(() => {
    if (!data) return [];
    const base = Math.floor(data.totalMessages / 7);
    return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => ({
      label: day,
      value: Math.max(1, base + Math.floor(Math.random() * base * 0.5)),
    }));
  }, [data]);

  const trendData = useMemo(() => {
    if (!data) return [];
    const base = data.totalMessages / 7;
    return Array.from({ length: 7 }, (_, i) => Math.max(1, Math.floor(base * (0.7 + Math.random() * 0.6))));
  }, [data]);

  const DashboardSkeleton = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-10 w-10 rounded-lg" />
              <Skeleton className="h-5 w-12" />
            </div>
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-20 w-full" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6 space-y-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-40 w-full" />
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
        <Skeleton className="h-6 w-28" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-24 w-full" />
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="px-8 pt-6 pb-4">
        <h1 className="text-3xl font-semibold text-slate-800">Dashboard</h1>
        <p className="text-slate-600 mt-1">Overview of your business metrics and activities</p>
      </div>
      <div className="px-8 pb-8 space-y-6">
        {loading && <DashboardSkeleton />}
        {error && <div className="bg-white rounded-xl shadow-sm p-4 text-red-600">{error}</div>}
        {!loading && !error && data && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl shadow-sm p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                  </div>
                  <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full font-medium">+12%</span>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-slate-500">Total Conversations</h3>
                  <p className="text-3xl font-bold text-slate-900">{data.totalMessages}</p>
                </div>
                <LineChart data={trendData} color="#10b981" />
              </div>

              <div className="bg-white rounded-xl shadow-sm p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                      <circle cx="9" cy="7" r="4"/>
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                    </svg>
                  </div>
                  <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full font-medium">+5%</span>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-slate-500">Active Users</h3>
                  <p className="text-3xl font-bold text-slate-900">{data.totalUsers}</p>
                </div>
                <LineChart data={[3, 5, 4, 7, 6, 8, data.totalUsers]} color="#3b82f6" />
              </div>

              <div className="bg-white rounded-xl shadow-sm p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
                      <path d="M13 5v2M13 17v2M13 11v2" />
                    </svg>
                  </div>
                  <span className="text-xs text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full font-medium">+8%</span>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-slate-500">Total Tickets</h3>
                  <p className="text-3xl font-bold text-slate-900">{data.totalTickets}</p>
                </div>
                <LineChart data={[2, 4, 3, 6, 5, 7, data.totalTickets]} color="#6366f1" />
              </div>

              <div className="bg-white rounded-xl shadow-sm p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10"/>
                      <polyline points="12 6 12 12 16 14"/>
                    </svg>
                  </div>
                  <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-full font-medium">{data.openTickets} pending</span>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-slate-500">Open Tickets</h3>
                  <p className="text-3xl font-bold text-slate-900">{data.openTickets}</p>
                </div>
                <LineChart data={[1, 2, 3, 2, 4, 3, data.openTickets]} color="#f59e0b" />
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Weekly Activity Bar Chart */}
              <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Weekly Activity</h3>
                <BarChart
                  data={weeklyData}
                  colors={["#10b981", "#3b82f6", "#6366f1", "#8b5cf6", "#ec4899", "#f59e0b", "#ef4444"]}
                />
              </div>

              {/* Ticket Status Donut */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Ticket Status</h3>
                <div className="flex justify-center gap-6">
                  <DonutChart
                    value={data.openTickets}
                    total={data.totalTickets || 1}
                    color="#f59e0b"
                    label="Open"
                  />
                  <DonutChart
                    value={data.totalTickets - data.openTickets}
                    total={data.totalTickets || 1}
                    color="#10b981"
                    label="Resolved"
                  />
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Quick Stats</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-slate-50 rounded-lg">
                  <p className="text-2xl font-bold text-emerald-600">{Math.round((data.totalMessages / 7) || 0)}</p>
                  <p className="text-sm text-slate-500">Avg. Daily Messages</p>
                </div>
                <div className="text-center p-4 bg-slate-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">{data.totalTickets > 0 ? Math.round((data.totalTickets - data.openTickets) / data.totalTickets * 100) : 0}%</p>
                  <p className="text-sm text-slate-500">Resolution Rate</p>
                </div>
                <div className="text-center p-4 bg-slate-50 rounded-lg">
                  <p className="text-2xl font-bold text-indigo-600">{Math.round(data.totalMessages / (data.totalUsers || 1))}</p>
                  <p className="text-sm text-slate-500">Msgs per User</p>
                </div>
                <div className="text-center p-4 bg-slate-50 rounded-lg">
                  <p className="text-2xl font-bold text-amber-600">{Math.round(data.totalTickets / (data.totalUsers || 1) * 10) / 10}</p>
                  <p className="text-sm text-slate-500">Tickets per User</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

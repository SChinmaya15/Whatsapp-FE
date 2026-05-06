import { useEffect, useState, useMemo } from "react";
import { getInsightsSummary, InsightsSummary } from "../api/insights";
import Skeleton from "../components/Skeleton";

// SVG-based Pie Chart
function PieChart({ segments }: { segments: { value: number; color: string; label: string }[] }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  let currentAngle = 0;

  return (
    <div className="flex items-center gap-6">
      <svg width="140" height="140" viewBox="0 0 100 100">
        {segments.map((seg, i) => {
          const pct = seg.value / total;
          const angle = pct * 360;
          const startAngle = currentAngle;
          const endAngle = currentAngle + angle;
          currentAngle = endAngle;

          const startRad = (startAngle - 90) * (Math.PI / 180);
          const endRad = (endAngle - 90) * (Math.PI / 180);
          const largeArc = angle > 180 ? 1 : 0;

          const x1 = 50 + 40 * Math.cos(startRad);
          const y1 = 50 + 40 * Math.sin(startRad);
          const x2 = 50 + 40 * Math.cos(endRad);
          const y2 = 50 + 40 * Math.sin(endRad);

          if (pct === 0) return null;

          return (
            <path
              key={i}
              d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`}
              fill={seg.color}
              className="transition-all duration-500 hover:opacity-80"
            />
          );
        })}
      </svg>
      <div className="flex flex-col gap-2">
        {segments.map((seg, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: seg.color }} />
            <span className="text-sm text-slate-600">{seg.label}: {seg.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Area Chart
function AreaChart({ data, color, label }: { data: number[]; color: string; label: string }) {
  const max = Math.max(...data, 1);
  const min = 0;
  const range = max - min || 1;

  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * 380 + 10;
    const y = 110 - ((v - min) / range) * 80;
    return `${x},${y}`;
  }).join(" ");

  const areaPoints = `10,110 ${points} 390,110`;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-slate-600">{label}</span>
        <span className="text-sm text-slate-500">Last 7 days</span>
      </div>
      <svg viewBox="0 0 400 120" className="w-full h-32">
        <defs>
          <linearGradient id={`area-${color}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.4" />
            <stop offset="100%" stopColor={color} stopOpacity="0.05" />
          </linearGradient>
        </defs>
        <polygon fill={`url(#area-${color})`} points={areaPoints} />
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
        {data.map((v, i) => {
          const x = (i / (data.length - 1)) * 380 + 10;
          const y = 110 - ((v - min) / range) * 80;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r="4" fill="white" stroke={color} strokeWidth="2" />
              <text x={x} y={y - 10} textAnchor="middle" className="text-xs fill-slate-500">{v}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// Horizontal Bar Chart
function HorizontalBarChart({ data }: { data: { label: string; value: number; color: string }[] }) {
  const max = Math.max(...data.map(d => d.value), 1);

  return (
    <div className="space-y-4">
      {data.map((d, i) => (
        <div key={i}>
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium text-slate-600">{d.label}</span>
            <span className="text-sm text-slate-500">{d.value}</span>
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${(d.value / max) * 100}%`,
                backgroundColor: d.color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// Gauge Chart
function GaugeChart({ value, max, color, label }: { value: number; max: number; color: string; label: string }) {
  const pct = Math.min((value / max) * 100, 100);
  const angle = (pct / 100) * 180;

  return (
    <div className="flex flex-col items-center">
      <svg width="120" height="70" viewBox="0 0 120 70">
        <path
          d="M 10 60 A 50 50 0 0 1 110 60"
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 10 60 A 50 50 0 0 1 110 60"
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${(angle / 180) * 157} 157`}
          className="transition-all duration-700"
        />
        <text x="60" y="55" textAnchor="middle" className="text-lg font-bold fill-slate-800">
          {Math.round(pct)}%
        </text>
      </svg>
      <span className="text-sm text-slate-600 mt-1">{label}</span>
    </div>
  );
}

export default function InsightsPage() {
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
        setError(e?.message || "Failed to load insights");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Mock trend data
  const messagesTrend = useMemo(() => {
    if (!data) return [];
    const base = Math.floor(data.totalMessages / 7);
    return Array.from({ length: 7 }, () => Math.max(1, base + Math.floor(Math.random() * base * 0.5)));
  }, [data]);

  const ticketsTrend = useMemo(() => {
    if (!data) return [];
    const base = Math.floor(data.totalTickets / 7);
    return Array.from({ length: 7 }, () => Math.max(0, base + Math.floor(Math.random() * base * 0.8)));
  }, [data]);

  const InsightsSkeleton = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="rounded-xl shadow-lg p-5 bg-white space-y-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-10 w-10 rounded-lg" />
              <Skeleton className="h-5 w-12" />
            </div>
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-8 w-20" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Array.from({ length: 2 }).map((_, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm p-6 space-y-4">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-32 w-full" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm p-6 space-y-4">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-40 w-full" />
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
        <Skeleton className="h-6 w-52" />
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-24 w-full" />
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="px-8 pt-6 pb-4">
        <h1 className="text-3xl font-semibold text-slate-800">Insights</h1>
        <p className="text-slate-600 mt-1">Analytics and performance metrics for your business</p>
      </div>
      <div className="px-8 pb-8 space-y-6">
        {loading && <InsightsSkeleton />}
        {error && <div className="bg-white rounded-xl shadow-sm p-4 text-red-600">{error}</div>}
        {!loading && !error && data && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg p-5 text-white">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-lg bg-white/20 flex items-center justify-center">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                  </div>
                  <span className="text-xs bg-white/20 px-2 py-1 rounded-full">+12%</span>
                </div>
                <h3 className="text-sm font-medium text-emerald-100">Total Messages</h3>
                <p className="text-3xl font-bold">{data.totalMessages}</p>
              </div>

              <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl shadow-lg p-5 text-white">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-lg bg-white/20 flex items-center justify-center">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10"/>
                      <polyline points="12 6 12 12 16 14"/>
                    </svg>
                  </div>
                  <span className="text-xs bg-white/20 px-2 py-1 rounded-full">{data.openTickets} pending</span>
                </div>
                <h3 className="text-sm font-medium text-amber-100">Open Tickets</h3>
                <p className="text-3xl font-bold">{data.openTickets}</p>
              </div>

              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg p-5 text-white">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-lg bg-white/20 flex items-center justify-center">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
                      <path d="M13 5v2M13 17v2M13 11v2" />
                    </svg>
                  </div>
                  <span className="text-xs bg-white/20 px-2 py-1 rounded-full">+8%</span>
                </div>
                <h3 className="text-sm font-medium text-indigo-100">Total Tickets</h3>
                <p className="text-3xl font-bold">{data.totalTickets}</p>
              </div>

              <div className="bg-gradient-to-br from-sky-500 to-blue-600 rounded-xl shadow-lg p-5 text-white">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-lg bg-white/20 flex items-center justify-center">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                      <circle cx="9" cy="7" r="4"/>
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                    </svg>
                  </div>
                  <span className="text-xs bg-white/20 px-2 py-1 rounded-full">+5%</span>
                </div>
                <h3 className="text-sm font-medium text-sky-100">Total Users</h3>
                <p className="text-3xl font-bold">{data.totalUsers}</p>
              </div>
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Message Trends</h3>
                <AreaChart data={messagesTrend} color="#10b981" label="Messages" />
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Ticket Trends</h3>
                <AreaChart data={ticketsTrend} color="#6366f1" label="Tickets" />
              </div>
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Ticket Distribution</h3>
                <PieChart
                  segments={[
                    { value: data.openTickets, color: "#f59e0b", label: "Open" },
                    { value: Math.max(0, data.totalTickets - data.openTickets), color: "#10b981", label: "Resolved" },
                  ]}
                />
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Performance Metrics</h3>
                <div className="flex justify-around">
                  <GaugeChart
                    value={data.totalTickets - data.openTickets}
                    max={data.totalTickets || 1}
                    color="#10b981"
                    label="Resolution"
                  />
                  <GaugeChart
                    value={data.totalMessages}
                    max={Math.max(data.totalMessages * 1.5, 100)}
                    color="#3b82f6"
                    label="Activity"
                  />
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Metrics Breakdown</h3>
                <HorizontalBarChart
                  data={[
                    { label: "Messages", value: data.totalMessages, color: "#10b981" },
                    { label: "Tickets", value: data.totalTickets, color: "#6366f1" },
                    { label: "Users", value: data.totalUsers, color: "#3b82f6" },
                    { label: "Open Tickets", value: data.openTickets, color: "#f59e0b" },
                  ]}
                />
              </div>
            </div>

            {/* Summary Stats */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Key Performance Indicators</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="text-center p-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl">
                  <p className="text-3xl font-bold text-emerald-600">{Math.round(data.totalMessages / 7)}</p>
                  <p className="text-sm text-slate-500 mt-1">Daily Avg Messages</p>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl">
                  <p className="text-3xl font-bold text-blue-600">
                    {data.totalTickets > 0 ? Math.round((data.totalTickets - data.openTickets) / data.totalTickets * 100) : 0}%
                  </p>
                  <p className="text-sm text-slate-500 mt-1">Resolution Rate</p>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl">
                  <p className="text-3xl font-bold text-indigo-600">{Math.round(data.totalMessages / (data.totalUsers || 1))}</p>
                  <p className="text-sm text-slate-500 mt-1">Msgs per User</p>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl">
                  <p className="text-3xl font-bold text-amber-600">{(data.totalTickets / (data.totalUsers || 1)).toFixed(1)}</p>
                  <p className="text-sm text-slate-500 mt-1">Tickets per User</p>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl">
                  <p className="text-3xl font-bold text-purple-600">{Math.round(data.totalTickets / 7)}</p>
                  <p className="text-sm text-slate-500 mt-1">Daily Avg Tickets</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

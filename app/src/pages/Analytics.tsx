import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Users,
  Target,
  DollarSign,
  Clock,
  TrendingUp,
  TrendingDown,
  Brain,
  XCircle,
  Lightbulb,
  ArrowUpRight,
  Download,
  Calendar,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
  Line,
  ComposedChart,
} from 'recharts';
import { cn } from '@/lib/utils';

/* ────────────────────────────────────────────
   Constants & Types
   ──────────────────────────────────────────── */

const EXPO_EASE = [0.16, 1, 0.3, 1] as [number, number, number, number];

/* ────────────────────────────────────────────
   Chart Data
   ──────────────────────────────────────────── */

// DPS Score Distribution
const dpsDistributionData = [
  { range: '0-9', label: '0-9', count: 45, tier: 'Minimal', color: '#6B7280' },
  { range: '10-19', label: '10-19', count: 62, tier: 'Minimal', color: '#6B7280' },
  { range: '20-29', label: '20-29', count: 89, tier: 'Minimal', color: '#6B7280' },
  { range: '30-39', label: '30-39', count: 124, tier: 'Low', color: '#3B82F6' },
  { range: '40-49', label: '40-49', count: 156, tier: 'Low', color: '#3B82F6' },
  { range: '50-54', label: '50-54', count: 97, tier: 'Low', color: '#3B82F6' },
  { range: '55-59', label: '55-59', count: 118, tier: 'Moderate', color: '#EAB308' },
  { range: '60-69', label: '60-69', count: 134, tier: 'Moderate', color: '#EAB308' },
  { range: '70-74', label: '70-74', count: 87, tier: 'Moderate', color: '#EAB308' },
  { range: '75-79', label: '75-79', count: 76, tier: 'High', color: '#F97316' },
  { range: '80-89', label: '80-89', count: 142, tier: 'High', color: '#F97316' },
  { range: '90-100', label: '90-100', count: 153, tier: 'Critical', color: '#DC2626' },
];

// Lead Conversion Funnel
const funnelData = [
  { stage: 'New Leads', count: 250, color: '#2563EB', pct: 100 },
  { stage: 'Contacted', count: 180, color: '#F59E0B', pct: 72 },
  { stage: 'Qualified', count: 120, color: '#10B981', pct: 48 },
  { stage: 'Proposal Sent', count: 75, color: '#A78BFA', pct: 30 },
  { stage: 'Converted', count: 42, color: '#10B981', pct: 16.8 },
];

// Storm Event Timeline (12 months)
const stormTimelineData = [
  { month: 'Jul', events: 3, properties: 420, criticalDps: 68, intensity: 6.2 },
  { month: 'Aug', events: 2, properties: 310, criticalDps: 45, intensity: 5.8 },
  { month: 'Sep', events: 4, properties: 580, criticalDps: 92, intensity: 8.1 },
  { month: 'Oct', events: 1, properties: 180, criticalDps: 28, intensity: 4.5 },
  { month: 'Nov', events: 2, properties: 340, criticalDps: 51, intensity: 6.0 },
  { month: 'Dec', events: 1, properties: 150, criticalDps: 22, intensity: 3.8 },
  { month: 'Jan', events: 2, properties: 290, criticalDps: 41, intensity: 5.5 },
  { month: 'Feb', events: 3, properties: 510, criticalDps: 78, intensity: 7.4 },
  { month: 'Mar', events: 5, properties: 720, criticalDps: 118, intensity: 9.2 },
  { month: 'Apr', events: 3, properties: 480, criticalDps: 73, intensity: 7.0 },
  { month: 'May', events: 2, properties: 260, criticalDps: 39, intensity: 5.2 },
  { month: 'Jun', events: 6, properties: 890, criticalDps: 142, intensity: 9.8 },
];

// Revenue by Region
const revenueByRegionData = [
  { region: '75201 Dallas', revenue: 1.24, properties: 142, avgDps: 78.4 },
  { region: '75023 Plano', revenue: 0.98, properties: 98, avgDps: 72.1 },
  { region: '75034 Frisco', revenue: 0.856, properties: 87, avgDps: 68.9 },
  { region: '75214 Dallas', revenue: 0.742, properties: 76, avgDps: 65.2 },
  { region: '75013 Allen', revenue: 0.68, properties: 71, avgDps: 63.8 },
  { region: '75240 Dallas', revenue: 0.612, properties: 64, avgDps: 61.5 },
  { region: '75024 Plano', revenue: 0.548, properties: 58, avgDps: 59.2 },
  { region: '75035 Frisco', revenue: 0.49, properties: 52, avgDps: 57.1 },
  { region: '75002 Allen', revenue: 0.432, properties: 46, avgDps: 54.8 },
  { region: '75206 Dallas', revenue: 0.38, properties: 41, avgDps: 52.3 },
];

// Sparkline data (mini trend lines for KPI cards)
const sparklineLeads = [280, 295, 310, 305, 320, 325, 342];
const sparklineConversion = [28, 29.5, 30.2, 31.8, 32.5, 33.1, 34.2];
const sparklineRevenue = [12500, 12800, 13100, 13400, 13700, 13900, 14200];
const sparklineResponse = [2.1, 1.9, 1.7, 1.6, 1.5, 1.3, 1.2];

// Monthly Goals
const monthlyGoals = [
  { label: 'Leads Generated', target: 400, current: 342, color: '#2563EB', status: 'On Track', statusColor: '#10B981' },
  { label: 'Conversion Rate', target: 35, current: 34.2, color: '#10B981', status: 'Almost There', statusColor: '#F59E0B', suffix: '%' },
  { label: 'Response Time', target: 1, current: 1.2, color: '#F59E0B', status: 'Needs Improvement', statusColor: '#F59E0B', suffix: 'hrs' },
  { label: 'Revenue Closed', target: 5.0, current: 3.8, color: '#E94560', status: 'Behind Target', statusColor: '#E94560', prefix: '$', suffix: 'M' },
];

// AI Insights
const aiInsights = [
  {
    title: 'Critical Lead Concentration',
    body: 'ZIP code 75201 contains 38% of all Critical DPS leads. Prioritize canvassing this area this week.',
    trend: '+23% this week',
    trendColor: '#E94560',
    borderColor: '#DC2626',
  },
  {
    title: 'Conversion Opportunity',
    body: "78 leads in 'Contacted' status have not been followed up in 48+ hours. Fast follow-up increases conversion by 34%.",
    trend: null,
    trendColor: null,
    borderColor: '#2563EB',
  },
  {
    title: 'Storm Revenue Spike',
    body: 'The June 8 hail event is projected to generate $2.4M in recoverable revenue across 340 properties.',
    trend: '+$2.4M opportunity',
    trendColor: '#10B981',
    borderColor: '#10B981',
  },
  {
    title: 'Material Insight',
    body: 'Asphalt shingle roofs show 2.1x higher damage rates in hail events vs. metal roofs. Use this in homeowner consultations.',
    trend: null,
    trendColor: null,
    borderColor: '#EAB308',
  },
];

/* ────────────────────────────────────────────
   Sub-components
   ──────────────────────────────────────────── */

function MiniSparkline({ data, color, height = 32 }: { data: number[]; color: string; height?: number }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 80;
  const h = height;
  const points = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * (h - 4) - 2}`).join(' ');
  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.7}
      />
      <circle cx={w} cy={h - ((data[data.length - 1] - min) / range) * (h - 4) - 2} r={3} fill={color} />
    </svg>
  );
}

function KPICard({
  icon: Icon,
  iconBg,
  iconColor,
  label,
  value,
  comparison,
  comparisonUp,
  sparklineData,
  sparklineColor,
  delay,
}: {
  icon: typeof Users;
  iconBg: string;
  iconColor: string;
  label: string;
  value: string;
  comparison: string;
  comparisonUp: boolean;
  sparklineData: number[];
  sparklineColor: string;
  delay: number;
}) {
  return (
    <motion.div
      className="glass-medium rounded-xl p-5 border border-[rgba(148,163,184,0.12)] hover:border-[rgba(148,163,184,0.2)] hover:-translate-y-0.5 transition-all duration-200"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: EXPO_EASE }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: iconBg }}>
            <Icon size={20} style={{ color: iconColor }} />
          </div>
          <div>
            <p className="text-[11px] font-medium text-[#64748B] uppercase tracking-wider">{label}</p>
            <p className="text-2xl font-bold font-mono text-[#F1F5F9] data-numeral" style={{ textShadow: '0 0 20px rgba(37,99,235,0.2)' }}>{value}</p>
          </div>
        </div>
        <MiniSparkline data={sparklineData} color={sparklineColor} />
      </div>
      <div className="flex items-center gap-1">
        {comparisonUp ? <TrendingUp size={14} className="text-[#10B981]" /> : <TrendingDown size={14} className="text-[#10B981]" />}
        <span className="text-xs text-[#10B981] font-medium">{comparison}</span>
      </div>
    </motion.div>
  );
}

/* ────────────────────────────────────────────
   Main Component
   ──────────────────────────────────────────── */

export default function Analytics() {
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [regionByZip, setRegionByZip] = useState(true);

  return (
    <motion.div
      className="space-y-6 pb-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* ── Page Header ── */}
      <div className="gradient-network px-8 pt-6 pb-4 flex flex-wrap items-start justify-between gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EXPO_EASE }}
        >
          <div className="flex items-center gap-3 mb-1">
            <BarChart3 size={28} className="text-[#3B82F6]" />
            <h1 className="text-2xl font-bold text-[#F1F5F9] tracking-tight">Analytics</h1>
          </div>
          <p className="text-sm text-[#94A3B8]">Performance insights and reporting dashboard</p>
        </motion.div>

        {/* Controls */}
        <motion.div
          className="flex items-center gap-3"
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.4, ease: EXPO_EASE }}
        >
          <div className="glass-light flex items-center gap-2 px-3 py-2 rounded-lg border border-[rgba(148,163,184,0.08)]">
            <Calendar size={14} className="text-[#64748B]" />
            <select
              value={dateRange}
              onChange={e => setDateRange(e.target.value)}
              className="bg-transparent text-xs text-[#F1F5F9] outline-none cursor-pointer"
            >
              <option value="Last 7 Days">Last 7 Days</option>
              <option value="Last 30 Days">Last 30 Days</option>
              <option value="This Quarter">This Quarter</option>
              <option value="This Year">This Year</option>
            </select>
          </div>
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[rgba(148,163,184,0.2)] text-xs font-medium text-[#94A3B8] hover:bg-[#1E293B] hover:text-[#F1F5F9] transition-colors">
            <Download size={14} /> Export
          </button>
        </motion.div>
      </div>

      <div className="px-8 space-y-6">
        {/* ── KPI Cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            icon={Users}
            iconBg="rgba(37,99,235,0.15)"
            iconColor="#3B82F6"
            label="Total Leads This Month"
            value="342"
            comparison="+18% vs last period"
            comparisonUp
            sparklineData={sparklineLeads}
            sparklineColor="#3B82F6"
            delay={0.1}
          />
          <KPICard
            icon={Target}
            iconBg="rgba(16,185,129,0.15)"
            iconColor="#10B981"
            label="Conversion Rate"
            value="34.2%"
            comparison="+5.8% vs last period"
            comparisonUp
            sparklineData={sparklineConversion}
            sparklineColor="#10B981"
            delay={0.2}
          />
          <KPICard
            icon={DollarSign}
            iconBg="rgba(233,69,96,0.15)"
            iconColor="#E94560"
            label="Avg. Revenue per Job"
            value="$14,200"
            comparison="+12.3% vs last period"
            comparisonUp
            sparklineData={sparklineRevenue}
            sparklineColor="#F87171"
            delay={0.3}
          />
          <KPICard
            icon={Clock}
            iconBg="rgba(245,158,11,0.15)"
            iconColor="#F59E0B"
            label="Storm Events Tracked"
            value="1.2 hrs"
            comparison="-0.4 hrs vs last period"
            comparisonUp
            sparklineData={sparklineResponse}
            sparklineColor="#F59E0B"
            delay={0.4}
          />
        </div>

        {/* ── Primary Charts Row: DPS Distribution + Conversion Funnel ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: DPS Score Distribution */}
          <motion.div
            className="glass-medium rounded-xl border border-[rgba(148,163,184,0.12)] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5, ease: EXPO_EASE }}
          >
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-lg font-semibold text-[#F1F5F9]">DPS Score Distribution</h2>
              <span className="text-xs text-[#3B82F6] cursor-pointer hover:underline">View Details</span>
            </div>
            <p className="text-xs text-[#64748B] mb-4">Properties grouped by damage probability score</p>
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dpsDistributionData} margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'Inter' }}
                    axisLine={{ stroke: 'rgba(148,163,184,0.15)' }}
                    tickLine={false}
                    label={{ value: 'DPS Score Range', position: 'insideBottom', offset: -5, style: { fill: '#64748B', fontSize: 11 } }}
                  />
                  <YAxis
                    tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'Inter' }}
                    axisLine={{ stroke: 'rgba(148,163,184,0.15)' }}
                    tickLine={false}
                    label={{ value: 'Properties', angle: -90, position: 'insideLeft', style: { fill: '#64748B', fontSize: 11 } }}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.[0]) return null;
                      const d = payload[0].payload;
                      return (
                        <div className="glass-heavy rounded-lg px-4 py-3 border border-[rgba(148,163,184,0.12)]">
                          <p className="text-xs font-medium text-[#F1F5F9] mb-1">DPS {d.range}</p>
                          <p className="text-sm text-[#F1F5F9]">{d.count} properties</p>
                          <p className="text-[11px] text-[#64748B]">{((d.count / 1385) * 100).toFixed(1)}% of total</p>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium mt-1" style={{ backgroundColor: `${d.color}20`, color: d.color }}>{d.tier}</span>
                        </div>
                      );
                    }}
                  />
                  <ReferenceLine x="55-59" stroke="#F59E0B" strokeDasharray="4 4" strokeOpacity={0.6} />
                  <ReferenceLine x="90-100" stroke="#DC2626" strokeDasharray="4 4" strokeOpacity={0.6} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={40}>
                    {dpsDistributionData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} fillOpacity={0.6} stroke={entry.color} strokeWidth={1} strokeOpacity={0.8} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            {/* Legend markers for thresholds */}
            <div className="flex gap-4 mt-2 px-4">
              <div className="flex items-center gap-1.5 text-[10px] text-[#64748B]">
                <span className="w-3 h-0 border-t border-dashed border-[#F59E0B]" /> Moderate Threshold
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-[#64748B]">
                <span className="w-3 h-0 border-t border-dashed border-[#DC2626]" /> Critical Threshold
              </div>
            </div>
          </motion.div>

          {/* Chart 2: Lead Conversion Funnel */}
          <motion.div
            className="glass-medium rounded-xl border border-[rgba(148,163,184,0.12)] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5, ease: EXPO_EASE }}
          >
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-lg font-semibold text-[#F1F5F9]">Lead Conversion Funnel</h2>
              <span className="text-xs text-[#3B82F6] cursor-pointer hover:underline">View Pipeline</span>
            </div>
            <p className="text-xs text-[#64748B] mb-4">Pipeline progression from new lead to conversion</p>

            <div className="space-y-2 h-[320px] flex flex-col justify-center">
              {funnelData.map((stage, i) => {
                const prevCount = i > 0 ? funnelData[i - 1].count : stage.count;
                const dropOff = i > 0 ? prevCount - stage.count : 0;
                const conversionRate = i > 0 ? ((stage.count / prevCount) * 100).toFixed(1) : '100.0';
                return (
                  <motion.div
                    key={stage.stage}
                    initial={{ opacity: 0, scaleX: 0 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    transition={{ delay: 0.4 + i * 0.12, duration: 0.5, ease: EXPO_EASE }}
                    style={{ originX: 0 }}
                  >
                    <div className="flex items-center gap-3">
                      {/* Bar */}
                      <div className="flex-1 flex items-center h-[48px] rounded-lg overflow-hidden" style={{ maxWidth: `${stage.pct}%` }}>
                        <div
                          className="h-full rounded-md flex items-center px-3 min-w-0 transition-all duration-300"
                          style={{ width: '100%', backgroundColor: `${stage.color}20`, border: `1px solid ${stage.color}40` }}
                        >
                          <span className="text-xs font-medium text-[#F1F5F9] truncate">{stage.stage}</span>
                          <span className="text-xs font-mono font-bold text-[#F1F5F9] ml-auto pl-2">{stage.count}</span>
                        </div>
                      </div>
                      {/* Conversion rate */}
                      {i > 0 && (
                        <motion.div
                          className="flex items-center gap-1 text-[11px] text-[#64748B] min-w-[100px] text-right"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.7 + i * 0.1, duration: 0.3 }}
                        >
                          <span>{conversionRate}%</span>
                          <ArrowUpRight size={12} className="text-[#10B981]" />
                        </motion.div>
                      )}
                    </div>
                    {/* Drop-off indicator */}
                    {i > 0 && dropOff > 0 && (
                      <motion.div
                        className="flex items-center gap-1 pl-4 py-0.5"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8 + i * 0.1, duration: 0.3 }}
                      >
                        <XCircle size={12} className="text-[#64748B]" />
                        <span className="text-[10px] text-[#64748B]">{dropOff} dropped</span>
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}

              {/* Overall conversion */}
              <motion.div
                className="pt-3 border-t border-[rgba(148,163,184,0.08)] flex items-center justify-between"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 0.4 }}
              >
                <span className="text-xs text-[#94A3B8]">Overall Conversion</span>
                <span className="text-lg font-bold font-mono text-[#10B981]" style={{ textShadow: '0 0 20px rgba(16,185,129,0.3)' }}>
                  16.8%
                </span>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* ── Secondary Charts Row: Storm Timeline + Revenue by Region ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 3: Storm Event Timeline */}
          <motion.div
            className="glass-medium rounded-xl border border-[rgba(148,163,184,0.12)] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.5, ease: EXPO_EASE }}
          >
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-[#F1F5F9]">Storm Event Timeline</h2>
              <p className="text-xs text-[#64748B]">Tracked storms and property impact over the past 12 months</p>
            </div>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={stormTimelineData} margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'Inter' }}
                    axisLine={{ stroke: 'rgba(148,163,184,0.15)' }}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'Inter' }}
                    axisLine={{ stroke: 'rgba(148,163,184,0.15)' }}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'Inter' }}
                    axisLine={{ stroke: 'rgba(148,163,184,0.15)' }}
                    tickLine={false}
                    domain={[0, 10]}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (!active || !payload) return null;
                      return (
                        <div className="glass-heavy rounded-lg px-4 py-3 border border-[rgba(148,163,184,0.12)] min-w-[160px]">
                          <p className="text-xs font-medium text-[#F1F5F9] mb-1.5">{label}</p>
                          {payload.map((p, i) => {
                            const labels: Record<string, string> = {
                              properties: 'Properties Affected',
                              criticalDps: 'Critical DPS',
                              intensity: 'Storm Intensity',
                            };
                            const dk = String(p.dataKey ?? '');
                            return (
                              <div key={i} className="flex items-center gap-2 text-xs mb-0.5">
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
                                <span className="text-[#94A3B8]">{labels[dk] || dk}:</span>
                                <span className="text-[#F1F5F9] font-mono font-medium">{p.value}</span>
                              </div>
                            );
                          })}
                        </div>
                      );
                    }}
                  />
                  <Bar yAxisId="left" dataKey="properties" name="Properties Affected" fill="rgba(37,99,235,0.4)" stroke="#2563EB" strokeWidth={1} radius={[4, 4, 0, 0]} barSize={28} />
                  <Bar yAxisId="left" dataKey="criticalDps" name="Critical DPS" fill="rgba(220,38,38,0.5)" stroke="#DC2626" strokeWidth={1} radius={[4, 4, 0, 0]} barSize={16} />
                  <Line yAxisId="right" type="monotone" dataKey="intensity" name="Storm Intensity" stroke="#F59E0B" strokeWidth={2} dot={{ fill: '#F59E0B', r: 3 }} activeDot={{ r: 5 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Chart 4: Revenue by Region */}
          <motion.div
            className="glass-medium rounded-xl border border-[rgba(148,163,184,0.12)] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5, ease: EXPO_EASE }}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-[#F1F5F9]">Revenue by Region</h2>
                <p className="text-xs text-[#64748B]">Estimated revenue potential across coverage areas</p>
              </div>
              <div className="flex items-center rounded-lg border border-[rgba(148,163,184,0.2)] overflow-hidden">
                <button
                  onClick={() => setRegionByZip(true)}
                  className={cn('px-3 py-1.5 text-[11px] font-medium transition-colors', regionByZip ? 'bg-[rgba(37,99,235,0.15)] text-[#3B82F6]' : 'text-[#94A3B8] hover:text-[#F1F5F9]')}
                >
                  ZIP
                </button>
                <button
                  onClick={() => setRegionByZip(false)}
                  className={cn('px-3 py-1.5 text-[11px] font-medium transition-colors', !regionByZip ? 'bg-[rgba(37,99,235,0.15)] text-[#3B82F6]' : 'text-[#94A3B8] hover:text-[#F1F5F9]')}
                >
                  County
                </button>
              </div>
            </div>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={revenueByRegionData}
                  layout="vertical"
                  margin={{ top: 5, right: 30, bottom: 5, left: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'Inter' }}
                    axisLine={{ stroke: 'rgba(148,163,184,0.15)' }}
                    tickLine={false}
                    tickFormatter={(v: number) => `$${v}M`}
                  />
                  <YAxis
                    type="category"
                    dataKey="region"
                    tick={{ fill: '#F1F5F9', fontSize: 11, fontFamily: 'Inter' }}
                    axisLine={{ stroke: 'rgba(148,163,184,0.15)' }}
                    tickLine={false}
                    width={110}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.[0]) return null;
                      const d = payload[0].payload;
                      return (
                        <div className="glass-heavy rounded-lg px-4 py-3 border border-[rgba(148,163,184,0.12)]">
                          <p className="text-xs font-medium text-[#F1F5F9] mb-1">{d.region}</p>
                          <p className="text-sm text-[#F1F5F9] font-mono font-medium">${d.revenue}M</p>
                          <p className="text-[11px] text-[#64748B]">{d.properties} properties | Avg DPS {d.avgDps}</p>
                        </div>
                      );
                    }}
                  />
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#2563EB" />
                      <stop offset="100%" stopColor="#3B82F6" />
                    </linearGradient>
                  </defs>
                  <Bar dataKey="revenue" fill="url(#barGradient)" radius={[0, 4, 4, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* ── Bottom Row: AI Insights + Monthly Goals ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* AI Insights */}
          <motion.div
            className="glass-medium rounded-xl border border-[rgba(148,163,184,0.12)] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.5, ease: EXPO_EASE }}
          >
            <div className="flex items-center gap-2 mb-1">
              <Brain size={18} className="text-[#A78BFA]" />
              <h2 className="text-lg font-semibold text-[#F1F5F9]">AI-Generated Insights</h2>
            </div>
            <div className="mb-4">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium" style={{ backgroundColor: 'rgba(167,139,250,0.15)', color: '#A78BFA' }}>
                Powered by VIVELLA ATLAS
              </span>
            </div>
            <div className="space-y-3">
              {aiInsights.map((insight, i) => (
                <motion.div
                  key={i}
                  className="p-3 rounded-lg glass-light border-l-[3px]"
                  style={{ borderLeftColor: insight.borderColor }}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.1, duration: 0.4, ease: EXPO_EASE }}
                >
                  <div className="flex items-start gap-2">
                    <Lightbulb size={14} className="text-[#F59E0B] mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-xs font-semibold text-[#F1F5F9]">{insight.title}</p>
                        {insight.trend && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-medium" style={{ color: insight.trendColor || '#10B981' }}>
                            <ArrowUpRight size={10} /> {insight.trend}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#94A3B8] leading-relaxed">{insight.body}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Monthly Goals */}
          <motion.div
            className="glass-medium rounded-xl border border-[rgba(148,163,184,0.12)] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5, ease: EXPO_EASE }}
          >
            <div className="flex items-center gap-2 mb-5">
              <Target size={18} className="text-[#3B82F6]" />
              <h2 className="text-lg font-semibold text-[#F1F5F9]">Monthly Goals</h2>
            </div>
            <div className="space-y-5">
              {monthlyGoals.map((goal, i) => {
                const pct = Math.min(100, (goal.current / goal.target) * 100);
                return (
                  <motion.div
                    key={goal.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.55 + i * 0.1, duration: 0.4, ease: EXPO_EASE }}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-[#F1F5F9]">{goal.label}</span>
                        <span className="text-[10px] text-[#64748B]">
                          {goal.prefix || ''}{goal.current}{goal.suffix || ''} / {goal.prefix || ''}{goal.target}{goal.suffix || ''}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-semibold" style={{ color: goal.color }}>{pct.toFixed(1)}%</span>
                        <span
                          className="px-1.5 py-0.5 rounded-full text-[10px] font-medium"
                          style={{ backgroundColor: `${goal.statusColor}20`, color: goal.statusColor }}
                        >
                          {goal.status}
                        </span>
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-[#1E293B] overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: goal.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ delay: 0.6 + i * 0.15, duration: 0.8, ease: EXPO_EASE }}
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

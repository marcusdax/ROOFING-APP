import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  Target,
  Brain,
  DollarSign,
  ArrowUpRight,
  ScanLine,
  AlertTriangle,
  UserPlus,
  CloudLightning,
  CheckCircle2,
  BarChart3,
  MapPin,
  ShieldAlert,
  ArrowRight,
  AlertOctagon,
  CloudSun,
  Map,
  TrendingUp,
  ChevronRight,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Area, AreaChart } from 'recharts';

/* ─── Animation helpers ─── */
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  }),
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.97 },
  visible: (i: number) => ({
    opacity: 1,
    scale: 1,
    transition: { duration: 0.4, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  }),
};

const slideLeft = {
  hidden: { opacity: 0, x: 40 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.5, delay: 0.3 + i * 0.1, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  }),
};

/* ─── Counter animation ─── */
function useAnimatedCounter(target: number, duration = 1200, delay = 0) {
  const [value, setValue] = useState(0);
  const frameRef = useRef<number>(0);
  const hasStarted = useRef(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      hasStarted.current = true;
      const startTime = performance.now();
      const easeExpoOut = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        setValue(Math.round(easeExpoOut(progress) * target));
        if (progress < 1) {
          frameRef.current = requestAnimationFrame(tick);
        }
      };
      frameRef.current = requestAnimationFrame(tick);
    }, delay);

    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(frameRef.current);
    };
  }, [target, duration, delay]);

  return value;
}

/* ─── Sparkline data ─── */
const sparklineData1 = [
  { v: 420 }, { v: 480 }, { v: 510 }, { v: 580 }, { v: 620 }, { v: 710 }, { v: 847 },
];
const sparklineData2 = [
  { v: 180 }, { v: 220 }, { v: 310 }, { v: 420 }, { v: 560 }, { v: 720 }, { v: 890 },
];
const sparklineData3 = [
  { v: 88 }, { v: 90 }, { v: 91 }, { v: 92 }, { v: 93 }, { v: 93 }, { v: 94 },
];
const sparklineData4 = [
  { v: 2.8 }, { v: 3.1 }, { v: 3.3 }, { v: 3.5 }, { v: 3.8 }, { v: 4.0 }, { v: 4.2 },
];

/* ─── DPS Distribution data ─── */
const dpsData = [
  { name: 'Critical', value: 8, count: 103, color: '#DC2626' },
  { name: 'High', value: 22, count: 282, color: '#F97316' },
  { name: 'Moderate', value: 35, count: 449, color: '#EAB308' },
  { name: 'Low', value: 25, count: 321, color: '#3B82F6' },
  { name: 'Minimal', value: 10, count: 128, color: '#6B7280' },
];

/* ─── DPS Badge helper ─── */
function DpsBadge({ tier }: { tier: string }) {
  const styles: Record<string, string> = {
    critical: 'bg-[rgba(220,38,38,0.15)] text-[#DC2626]',
    high: 'bg-[rgba(249,115,22,0.15)] text-[#F97316]',
    moderate: 'bg-[rgba(234,179,8,0.15)] text-[#EAB308]',
    low: 'bg-[rgba(59,130,246,0.15)] text-[#3B82F6]',
    minimal: 'bg-[rgba(107,114,128,0.15)] text-[#6B7280]',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-pill text-xs font-mono font-semibold ${styles[tier] || styles.minimal}`}>
      {tier.charAt(0).toUpperCase() + tier.slice(1)}
    </span>
  );
}

/* ─── Circular Gauge ─── */
function CircularGauge({ value, max, color, label, status }: {
  value: number; max: number; color: string; label: string; status: string;
}) {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(value / max, 1);
  const dashoffset = circumference * (1 - progress);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: 120, height: 120 }}>
        <svg width="120" height="120" viewBox="0 0 120 120" className="-rotate-90">
          <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(148,163,184,0.1)" strokeWidth="8" />
          <motion.circle
            cx="60" cy="60" r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashoffset }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-mono font-semibold text-[#F1F5F9]">{value}{max === 100 ? '%' : ''}</span>
        </div>
      </div>
      <span className="text-xs text-[#64748B] text-center">{label}</span>
      <span className="px-2 py-0.5 rounded-pill text-[10px] font-semibold" style={{ background: `${color}20`, color }}>{status}</span>
    </div>
  );
}

/* ─── Stat Card ─── */
function StatCard({ icon: Icon, iconColor, label, value, trend, sparklineData, sparklineColor, borderColor, delay, isCurrency, isPercent }: {
  icon: React.ElementType; iconColor: string; label: string; value: string; trend: string;
  sparklineData: { v: number }[]; sparklineColor: string; borderColor: string; delay: number;
  isCurrency?: boolean; isPercent?: boolean;
}) {
  const numericValue = parseFloat(value.replace(/[^0-9.]/g, ''));
  const animatedValue = useAnimatedCounter(numericValue, 1200, delay);

  const formatValue = () => {
    if (isCurrency) return `$${animatedValue >= 1000 ? (animatedValue / 1000000).toFixed(1) + 'M' : animatedValue.toLocaleString()}K`;
    if (isPercent) return animatedValue.toFixed(1) + '%';
    return animatedValue.toLocaleString();
  };

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      custom={delay}
      className="glass-medium rounded-card p-6 border border-[rgba(148,163,184,0.12)] hover:border-[rgba(148,163,184,0.2)] transition-all duration-150 hover:-translate-y-0.5 group"
      style={{ borderBottom: `2px solid ${borderColor}` }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Icon size={20} style={{ color: iconColor }} />
          <span className="overline">{label}</span>
        </div>
        <div style={{ width: 80, height: 30 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparklineData}>
              <defs>
                <linearGradient id={`grad-${label}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={sparklineColor} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={sparklineColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="v" stroke={sparklineColor} strokeWidth={1.5} fill={`url(#grad-${label})`} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-3xl font-mono font-bold text-[#F1F5F9] tracking-tight data-numeral" style={isPercent ? { color: iconColor } : undefined}>
            {animatedValue === 0 ? value : formatValue()}
          </p>
          <div className="flex items-center gap-1 mt-1.5">
            <ArrowUpRight size={12} className="text-[#10B981]" />
            <span className="text-xs text-[#10B981] font-medium">{trend}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════
   MAIN DASHBOARD PAGE
   ═══════════════════════════════════════════ */
export default function Dashboard() {
  const totalLeads = useAnimatedCounter(1283, 800, 600);

  // Get current date
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  // Activity items
  const activities = [
    { icon: ScanLine, color: '#2563EB', bg: 'rgba(37,99,235,0.12)', text: 'AI scan completed for', bold: 'Oakwood Estates', sub: '— 847 properties analyzed', time: '2 min ago' },
    { icon: AlertTriangle, color: '#E94560', bg: 'rgba(233,69,96,0.12)', text: 'Critical DPS detected:', bold: '1421 Maple Ave', sub: '— Score 97 (Hail damage likely)', time: '15 min ago' },
    { icon: UserPlus, color: '#10B981', bg: 'rgba(16,185,129,0.12)', text: 'New lead qualified:', bold: '3894 Pine Ridge Rd', sub: '— Homeowner contacted', time: '32 min ago' },
    { icon: CloudLightning, color: '#EAB308', bg: 'rgba(234,179,8,0.12)', text: 'Storm alert: Hail event tracking', bold: '2.5-inch hail', sub: 'in Dallas County', time: '1 hr ago' },
    { icon: CheckCircle2, color: '#10B981', bg: 'rgba(16,185,129,0.12)', text: 'Lead converted:', bold: '762 Briarwood Ln', sub: '— Contract signed, $18,500', time: '2 hrs ago' },
    { icon: BarChart3, color: '#A78BFA', bg: 'rgba(167,139,250,0.12)', text: 'Weekly report generated:', bold: '+23% lead velocity', sub: 'this period', time: '3 hrs ago' },
    { icon: MapPin, color: '#2563EB', bg: 'rgba(37,99,235,0.12)', text: 'New area scanned:', bold: 'Addison District', sub: '— 324 properties added', time: '4 hrs ago' },
    { icon: ShieldAlert, color: '#F97316', bg: 'rgba(249,115,22,0.12)', text: 'Wind damage alert:', bold: '65mph gusts', sub: 'detected in Plano region', time: '5 hrs ago' },
  ];

  // Alerts
  const alerts = [
    {
      title: 'Hail Storm: Dallas Metro',
      desc: '2.75-inch hail detected. 340 properties in impact zone require immediate assessment.',
      meta: 'Detected 2 hours ago',
      action: 'View Map',
    },
    {
      title: 'Wind Advisory: Collin County',
      desc: 'Sustained winds 72mph. 89 flagged properties show elevated damage probability.',
      meta: 'Detected 5 hours ago',
      action: 'View Properties',
    },
    {
      title: 'High-Value Lead Expiring',
      desc: 'Lead #4782 (Score 96) has not been contacted in 48 hours. Prioritize outreach.',
      meta: 'Due in 6 hours',
      action: 'Contact Now',
    },
  ];

  // Opportunities
  const opportunities = [
    { rank: 1, address: '742 Evergreen Terrace', tier: 'critical' as const, revenue: '$24,500' },
    { rank: 2, address: '1847 Oak Valley Rd', tier: 'critical' as const, revenue: '$21,800' },
    { rank: 3, address: '3291 Pinehurst Ave', tier: 'high' as const, revenue: '$19,200' },
    { rank: 4, address: '1050 Riverdale Ln', tier: 'high' as const, revenue: '$17,900' },
    { rank: 5, address: '6621 Maple Creek Dr', tier: 'high' as const, revenue: '$16,400' },
  ];

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      {/* ─── HERO SECTION ─── */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        className="gradient-network rounded-card p-6 lg:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-2xl lg:text-3xl font-bold text-[#F1F5F9] text-glow-hero">
            {greeting}, Marcus
          </h2>
          <p className="text-sm text-[#64748B] mt-1">
            {dateStr} · System Status: <span className="text-[#10B981] inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse-glow inline-block" />Online</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-button gradient-viva text-white text-sm font-medium hover:opacity-90 transition-opacity shadow-viva-glow"
          >
            <MapPin size={16} /> Scan New Area
          </motion.button>
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-button border border-[rgba(148,163,184,0.2)] text-[#F1F5F9] text-sm font-medium hover:bg-[#1E293B] transition-colors"
          >
            <BarChart3 size={16} /> Export Leads
          </motion.button>
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-button glass-light text-[#F1F5F9] text-sm font-medium hover:border-[rgba(148,163,184,0.2)] transition-colors"
          >
            <CloudLightning size={16} /> View Storm Alerts
          </motion.button>
        </div>
      </motion.section>

      {/* ─── STAT CARDS ─── */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={Building2} iconColor="#3B82F6" label="Total Properties Scanned"
          value="24,847" trend="+12.5% this week" sparklineData={sparklineData1}
          sparklineColor="#3B82F6" borderColor="#2563EB" delay={0}
        />
        <StatCard
          icon={Target} iconColor="#E94560" label="High-Value Leads"
          value="1,283" trend="+8.3% this week" sparklineData={sparklineData2}
          sparklineColor="#E94560" borderColor="#E94560" delay={1}
        />
        <StatCard
          icon={Brain} iconColor="#A78BFA" label="AI Confidence Score"
          value="94.2" trend="+2.1% this month" sparklineData={sparklineData3}
          sparklineColor="#A78BFA" borderColor="#A78BFA" delay={2} isPercent
        />
        <StatCard
          icon={DollarSign} iconColor="#10B981" label="Revenue Potential"
          value="4.2" trend="+18.7% this month" sparklineData={sparklineData4}
          sparklineColor="#10B981" borderColor="#10B981" delay={3} isCurrency
        />
      </section>

      {/* ─── MAIN GRID ─── */}
      <section className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6">
        {/* LEFT COLUMN */}
        <div className="space-y-6">
          {/* Activity Feed */}
          <motion.div
            variants={scaleIn}
            initial="hidden"
            animate="visible"
            custom={2}
            className="glass-medium rounded-card p-6 border border-[rgba(148,163,184,0.12)]"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-[#F1F5F9]">Recent Activity</h3>
                <p className="text-xs text-[#64748B] mt-0.5">Latest scans, lead updates, and AI detections</p>
              </div>
              <button className="flex items-center gap-1 text-xs text-[#3B82F6] hover:text-[#60A5FA] transition-colors">
                View All <ArrowRight size={14} />
              </button>
            </div>
            <div className="space-y-0">
              {activities.map((act, i) => {
                const AIcon = act.icon;
                return (
                  <motion.div
                    key={i}
                    variants={fadeUp}
                    initial="hidden"
                    animate="visible"
                    custom={i * 0.06 + 0.3}
                    className="flex items-start gap-3 py-3 border-b border-[rgba(148,163,184,0.06)] last:border-0 hover:bg-[rgba(30,41,59,0.4)] hover:-mx-3 hover:px-3 transition-colors rounded cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: act.bg }}>
                      <AIcon size={14} style={{ color: act.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[#94A3B8]">
                        {act.text} <span className="text-[#F1F5F9] font-medium">{act.bold}</span> <span className="text-[#94A3B8]">{act.sub}</span>
                      </p>
                    </div>
                    <span className="text-xs text-[#64748B] flex-shrink-0">{act.time}</span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* AI Performance */}
          <motion.div
            variants={scaleIn}
            initial="hidden"
            animate="visible"
            custom={3}
            className="glass-medium rounded-card p-6 border border-[rgba(148,163,184,0.12)]"
          >
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-[#F1F5F9]">AI Engine Performance</h3>
              <p className="text-xs text-[#64748B] mt-0.5">Model accuracy and processing metrics</p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-around gap-6 mb-8">
              <CircularGauge value={96.4} max={100} color="#2563EB" label="Damage Detection" status="EXCELLENT" />
              <CircularGauge value={3.2} max={10} color="#10B981" label="False Positive Rate" status="LOW" />
              <CircularGauge value={2.1} max={5} color="#F59E0B" label="Processing Speed" status="FAST" />
            </div>
            {/* Progress Bars */}
            <div className="space-y-4">
              {[
                { label: 'Model Training (v3.2.1)', percent: 78, color: '#2563EB' },
                { label: 'Data Ingestion Rate', percent: 100, color: '#10B981', suffix: '1,240/hr' },
                { label: 'API Response Time', percent: 85, color: '#F59E0B', suffix: '142ms' },
              ].map((bar, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm text-[#94A3B8]">{bar.label}</span>
                    <span className="text-xs font-mono text-[#F1F5F9]">{bar.suffix || `${bar.percent}%`}</span>
                  </div>
                  <div className="h-2 rounded-full bg-[rgba(148,163,184,0.1)] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${bar.percent}%` }}
                      transition={{ duration: 0.8, delay: 0.4 + i * 0.1, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                      className="h-full rounded-full"
                      style={{ background: bar.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-6">
          {/* Critical Alerts */}
          <motion.div
            variants={slideLeft}
            initial="hidden"
            animate="visible"
            custom={0}
            className="glass-viva rounded-card p-6 border border-[rgba(233,69,96,0.15)]"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertOctagon size={20} className="text-[#E94560]" />
                <h3 className="text-lg font-semibold text-[#E94560]">Critical Alerts</h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-pill text-xs font-semibold bg-[rgba(233,69,96,0.2)] text-[#E94560]">3 Active</span>
            </div>
            <div className="space-y-3">
              {alerts.map((alert, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 + i * 0.1, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                  className="p-4 rounded-lg bg-[rgba(220,38,38,0.05)] border-l-[3px] border-l-[#E94560]"
                  style={{ boxShadow: '0 0 12px rgba(220,38,38,0.1)' }}
                >
                  <h4 className="text-sm font-semibold text-[#F1F5F9] mb-1">{alert.title}</h4>
                  <p className="text-xs text-[#94A3B8] mb-2 leading-relaxed">{alert.desc}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-[#64748B]">{alert.meta}</span>
                    <button className="text-xs text-[#3B82F6] hover:text-[#60A5FA] transition-colors font-medium">
                      {alert.action}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* DPS Distribution */}
          <motion.div
            variants={slideLeft}
            initial="hidden"
            animate="visible"
            custom={1}
            className="glass-medium rounded-card p-6 border border-[rgba(148,163,184,0.12)]"
          >
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-[#F1F5F9]">DPS Distribution</h3>
              <p className="text-xs text-[#64748B] mt-0.5">Current lead pipeline by damage tier</p>
            </div>
            <div className="flex justify-center mb-4">
              <div style={{ width: 180, height: 180 }} className="relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dpsData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                      animationBegin={400}
                      animationDuration={600}
                      animationEasing="ease-out"
                    >
                      {dpsData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xl font-mono font-bold text-[#F1F5F9]">{totalLeads.toLocaleString()}</span>
                </div>
              </div>
            </div>
            {/* Legend */}
            <div className="space-y-2">
              {dpsData.map((tier, i) => (
                <motion.div
                  key={tier.name}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  custom={i * 0.05 + 0.5}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: tier.color }} />
                    <span className="text-sm text-[#94A3B8]">{tier.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono font-medium text-[#F1F5F9]">{tier.count}</span>
                    <span className="text-xs text-[#64748B] w-8 text-right">{tier.value}%</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Top Opportunities */}
          <motion.div
            variants={slideLeft}
            initial="hidden"
            animate="visible"
            custom={2}
            className="glass-medium rounded-card p-6 border border-[rgba(148,163,184,0.12)]"
          >
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-[#F1F5F9]">Top Opportunities</h3>
              <p className="text-xs text-[#64748B] mt-0.5">Highest revenue potential leads</p>
            </div>
            <div className="space-y-0">
              {opportunities.map((opp, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.5 + i * 0.08, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                  className="flex items-center gap-3 py-3 border-b border-[rgba(148,163,184,0.06)] last:border-0 hover:translate-x-1 transition-transform cursor-pointer group"
                >
                  <span className="text-sm font-mono text-[#64748B] w-4">{opp.rank}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#F1F5F9] truncate group-hover:text-white transition-colors">{opp.address}</p>
                  </div>
                  <DpsBadge tier={opp.tier} />
                  <span className="text-sm font-mono font-medium text-[#10B981]">{opp.revenue}</span>
                  <ChevronRight size={14} className="text-[#64748B]" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── BOTTOM INSIGHTS BAR ─── */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: CloudSun, iconColor: '#F59E0B', iconBg: 'rgba(245,158,11,0.1)', label: 'Weather Forecast', value: 'Storms expected Thursday', detail: 'Hail probability: 65% in monitored regions', detailColor: '#64748B' },
          { icon: Map, iconColor: '#3B82F6', iconBg: 'rgba(59,130,246,0.1)', label: 'Coverage Area', value: '12 counties monitored', detail: '2,847 sq mi active scanning zone', detailColor: '#64748B' },
          { icon: TrendingUp, iconColor: '#10B981', iconBg: 'rgba(16,185,129,0.1)', label: 'Conversion Rate', value: '34.2% this quarter', detail: '+5.8% vs. industry average of 28.4%', detailColor: '#10B981' },
        ].map((insight, i) => {
          const IIcon = insight.icon;
          return (
            <motion.div
              key={i}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={i * 0.1 + 0.6}
              className="glass-medium rounded-card p-5 border border-[rgba(148,163,184,0.12)] flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 animate-float" style={{ background: insight.iconBg }}>
                <IIcon size={24} style={{ color: insight.iconColor }} />
              </div>
              <div>
                <p className="text-xs text-[#64748B] mb-0.5">{insight.label}</p>
                <p className="text-sm font-medium text-[#F1F5F9]">{insight.value}</p>
                <p className="text-xs mt-0.5" style={{ color: insight.detailColor }}>{insight.detail}</p>
              </div>
            </motion.div>
          );
        })}
      </section>
    </div>
  );
}

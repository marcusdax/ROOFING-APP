import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CloudLightning,
  AlertTriangle,
  ClipboardCheck,
  Clock,
  Wind,
  CloudRain,
  ChevronLeft,
  ChevronRight,
  Eye,
  Download,
  Search,
  MapPin,
  Info,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

// ──────────────────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────────────────

type DpsTier = 'Critical' | 'High' | 'Moderate' | 'Low' | 'Minimal';

interface DpsTierConfig {
  name: DpsTier;
  range: string;
  min: number;
  max: number;
  color: string;
  glow: string;
  bg: string;
  count: number;
  percentage: number;
}

interface StormEvent {
  id: string;
  type: 'hail' | 'wind' | 'mixed';
  title: string;
  status: 'Active' | 'Past';
  date: string;
  image: string;
  hailSize: string;
  windSpeed: string;
  duration: string;
  propertiesHit: number;
  dpsBreakdown: Record<DpsTier, number>;
}

interface PropertyRow {
  id: string;
  rank: number;
  address: string;
  dpsScore: number;
  tier: DpsTier;
  hailSize: string;
  windSpeed: string;
  roofAge: string;
  material: string;
  priorClaims: number;
  aiConfidence: number;
}

interface SortConfig {
  key: keyof PropertyRow | null;
  direction: 'asc' | 'desc';
}

// ──────────────────────────────────────────────────────────
// DPS Tier Configuration
// ──────────────────────────────────────────────────────────

const DPS_TIERS: DpsTierConfig[] = [
  {
    name: 'Critical',
    range: '90-100',
    min: 90,
    max: 100,
    color: '#DC2626',
    glow: 'rgba(220, 38, 38, 0.4)',
    bg: 'rgba(220, 38, 38, 0.15)',
    count: 103,
    percentage: 8,
  },
  {
    name: 'High',
    range: '75-89',
    min: 75,
    max: 89,
    color: '#F97316',
    glow: 'rgba(249, 115, 22, 0.35)',
    bg: 'rgba(249, 115, 22, 0.15)',
    count: 282,
    percentage: 22,
  },
  {
    name: 'Moderate',
    range: '55-74',
    min: 55,
    max: 74,
    color: '#EAB308',
    glow: 'rgba(234, 179, 8, 0.3)',
    bg: 'rgba(234, 179, 8, 0.15)',
    count: 449,
    percentage: 35,
  },
  {
    name: 'Low',
    range: '30-54',
    min: 30,
    max: 54,
    color: '#3B82F6',
    glow: 'rgba(59, 130, 246, 0.3)',
    bg: 'rgba(59, 130, 246, 0.15)',
    count: 321,
    percentage: 25,
  },
  {
    name: 'Minimal',
    range: '0-29',
    min: 0,
    max: 29,
    color: '#6B7280',
    glow: 'rgba(107, 114, 128, 0.2)',
    bg: 'rgba(107, 114, 128, 0.15)',
    count: 128,
    percentage: 10,
  },
];

function getTierByScore(score: number): DpsTierConfig {
  for (const tier of DPS_TIERS) {
    if (score >= tier.min && score <= tier.max) return tier;
  }
  return DPS_TIERS[DPS_TIERS.length - 1];
}

// ──────────────────────────────────────────────────────────
// Mock Data
// ──────────────────────────────────────────────────────────

const STORM_EVENTS: StormEvent[] = [
  {
    id: 'storm-1',
    type: 'hail',
    title: 'Dallas Metro Hail Event',
    status: 'Active',
    date: 'June 8, 2025 · 2:47 PM',
    image: '/storm-event-1.jpg',
    hailSize: '2.75"',
    windSpeed: '68 mph',
    duration: '42 min',
    propertiesHit: 340,
    dpsBreakdown: { Critical: 15, High: 35, Moderate: 30, Low: 15, Minimal: 5 },
  },
  {
    id: 'storm-2',
    type: 'wind',
    title: 'Collin County Wind Event',
    status: 'Active',
    date: 'June 8, 2025 · 11:15 AM',
    image: '/storm-event-2.jpg',
    hailSize: 'N/A',
    windSpeed: '72 mph',
    duration: '1h 18min',
    propertiesHit: 189,
    dpsBreakdown: { Critical: 8, High: 18, Moderate: 28, Low: 31, Minimal: 15 },
  },
  {
    id: 'storm-3',
    type: 'mixed',
    title: 'Tarrant County Hail',
    status: 'Past',
    date: 'June 5, 2025 · 4:30 PM',
    image: '/storm-event-3.jpg',
    hailSize: '1.5"',
    windSpeed: '34 mph',
    duration: '28 min',
    propertiesHit: 127,
    dpsBreakdown: { Critical: 3, High: 12, Moderate: 22, Low: 38, Minimal: 25 },
  },
];

const PROPERTY_DATA: PropertyRow[] = [
  { id: 'p1', rank: 1, address: '742 Evergreen Terrace, Dallas TX 75201', dpsScore: 97, tier: 'Critical', hailSize: '2.75"', windSpeed: '68mph', roofAge: '18yr', material: 'Asphalt', priorClaims: 2, aiConfidence: 98.2 },
  { id: 'p2', rank: 2, address: '1847 Oak Valley Rd, Plano TX 75023', dpsScore: 94, tier: 'Critical', hailSize: '2.75"', windSpeed: '71mph', roofAge: '22yr', material: 'Asphalt', priorClaims: 1, aiConfidence: 96.8 },
  { id: 'p3', rank: 3, address: '3291 Pinehurst Ave, Dallas TX 75214', dpsScore: 91, tier: 'Critical', hailSize: '2.50"', windSpeed: '64mph', roofAge: '15yr', material: 'Tile', priorClaims: 0, aiConfidence: 95.1 },
  { id: 'p4', rank: 4, address: '1050 Riverdale Ln, Frisco TX 75034', dpsScore: 88, tier: 'High', hailSize: '2.00"', windSpeed: '58mph', roofAge: '12yr', material: 'Asphalt', priorClaims: 1, aiConfidence: 91.4 },
  { id: 'p5', rank: 5, address: '6621 Maple Creek Dr, Allen TX 75013', dpsScore: 86, tier: 'High', hailSize: '1.75"', windSpeed: '62mph', roofAge: '25yr', material: 'Asphalt', priorClaims: 3, aiConfidence: 89.7 },
  { id: 'p6', rank: 6, address: '4890 Cedar Bend Way, Dallas TX 75240', dpsScore: 82, tier: 'High', hailSize: '2.25"', windSpeed: '55mph', roofAge: '19yr', material: 'Metal', priorClaims: 0, aiConfidence: 87.3 },
  { id: 'p7', rank: 7, address: '7733 Birchwood Ct, Plano TX 75024', dpsScore: 79, tier: 'High', hailSize: '1.50"', windSpeed: '59mph', roofAge: '14yr', material: 'Asphalt', priorClaims: 1, aiConfidence: 84.1 },
  { id: 'p8', rank: 8, address: '1120 Willowbrook Rd, Frisco TX 75035', dpsScore: 71, tier: 'Moderate', hailSize: '1.25"', windSpeed: '48mph', roofAge: '11yr', material: 'Tile', priorClaims: 0, aiConfidence: 78.6 },
  { id: 'p9', rank: 9, address: '5540 Magnolia St, Dallas TX 75206', dpsScore: 68, tier: 'Moderate', hailSize: '1.00"', windSpeed: '44mph', roofAge: '17yr', material: 'Asphalt', priorClaims: 1, aiConfidence: 75.2 },
  { id: 'p10', rank: 10, address: '3001 Sycamore Dr, Allen TX 75002', dpsScore: 64, tier: 'Moderate', hailSize: '0.75"', windSpeed: '51mph', roofAge: '20yr', material: 'Asphalt', priorClaims: 2, aiConfidence: 72.8 },
  { id: 'p11', rank: 11, address: '4420 Elm Grove Pkwy, Dallas TX 75220', dpsScore: 58, tier: 'Low', hailSize: '0.75"', windSpeed: '38mph', roofAge: '9yr', material: 'Slate', priorClaims: 0, aiConfidence: 68.4 },
  { id: 'p12', rank: 12, address: '890 Prestonwood Rd, Plano TX 75093', dpsScore: 42, tier: 'Low', hailSize: '0.50"', windSpeed: '32mph', roofAge: '7yr', material: 'Wood Shake', priorClaims: 0, aiConfidence: 55.1 },
  { id: 'p13', rank: 13, address: '2210 Legacy Dr, Frisco TX 75034', dpsScore: 21, tier: 'Minimal', hailSize: '0.25"', windSpeed: '24mph', roofAge: '4yr', material: 'Metal', priorClaims: 0, aiConfidence: 42.3 },
  { id: 'p14', rank: 14, address: '6750 Hillcrest Rd, Dallas TX 75205', dpsScore: 15, tier: 'Minimal', hailSize: '0.25"', windSpeed: '21mph', roofAge: '2yr', material: 'Asphalt', priorClaims: 0, aiConfidence: 38.7 },
];

const MATERIAL_CHART_DATA = [
  { material: 'Asphalt Shingle', avgDps: 76, count: 582 },
  { material: 'Metal', avgDps: 58, count: 124 },
  { material: 'Tile', avgDps: 64, count: 98 },
  { material: 'Slate', avgDps: 51, count: 42 },
  { material: 'Wood Shake', avgDps: 68, count: 67 },
  { material: 'Flat/Other', avgDps: 42, count: 35 },
];

const ROOF_AGE_CHART_DATA = [
  { ageRange: '0-5yr', avgDps: 34, count: 89 },
  { ageRange: '6-10yr', avgDps: 48, count: 156 },
  { ageRange: '11-15yr', avgDps: 62, count: 278 },
  { ageRange: '16-20yr', avgDps: 74, count: 412 },
  { ageRange: '21-25yr', avgDps: 79, count: 356 },
  { ageRange: '26yr+', avgDps: 82, count: 198 },
];

const ZIP_CODE_DATA = [
  { zip: '75201', avgDps: 88, count: 142, tier: 'Critical' as DpsTier },
  { zip: '75023', avgDps: 84, count: 98, tier: 'High' as DpsTier },
  { zip: '75214', avgDps: 81, count: 87, tier: 'High' as DpsTier },
  { zip: '75034', avgDps: 76, count: 76, tier: 'High' as DpsTier },
  { zip: '75013', avgDps: 72, count: 65, tier: 'Moderate' as DpsTier },
  { zip: '75240', avgDps: 69, count: 58, tier: 'Moderate' as DpsTier },
  { zip: '75024', avgDps: 66, count: 52, tier: 'Moderate' as DpsTier },
  { zip: '75035', avgDps: 61, count: 48, tier: 'Moderate' as DpsTier },
  { zip: '75206', avgDps: 58, count: 44, tier: 'Low' as DpsTier },
  { zip: '75002', avgDps: 54, count: 38, tier: 'Low' as DpsTier },
];

// ──────────────────────────────────────────────────────────
// Animation Presets
// ──────────────────────────────────────────────────────────

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
};

const fadeUpStagger = (delay: number = 0) => ({
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
});

const scaleIn = {
  initial: { opacity: 0, scale: 0.8 },
  animate: { opacity: 1, scale: 1 },
  transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
};

// ──────────────────────────────────────────────────────────
// DPS Impact Bar Component
// ──────────────────────────────────────────────────────────

function DpsImpactBar({
  breakdown,
  animate = false,
}: {
  breakdown: Record<DpsTier, number>;
  animate?: boolean;
}) {
  const tierOrder: DpsTier[] = ['Critical', 'High', 'Moderate', 'Low', 'Minimal'];

  return (
    <div className="w-full">
      <div className="flex items-center gap-1 h-3 rounded-full overflow-hidden bg-[rgba(148,163,184,0.08)]">
        {tierOrder.map((tierName, i) => {
          const tier = DPS_TIERS.find((t) => t.name === tierName)!;
          const pct = breakdown[tierName];
          return (
            <motion.div
              key={tierName}
              initial={animate ? { width: 0 } : { width: `${pct}%` }}
              animate={{ width: `${pct}%` }}
              transition={{
                duration: 0.8,
                delay: animate ? i * 0.1 : 0,
                ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
              }}
              className="h-full rounded-full"
              style={{ backgroundColor: tier.color }}
            />
          );
        })}
      </div>
      <div className="flex items-center justify-between mt-2">
        {tierOrder.map((tierName) => {
          const tier = DPS_TIERS.find((t) => t.name === tierName)!;
          const pct = breakdown[tierName];
          return (
            <div key={tierName} className="flex items-center gap-1">
              <span
                className="w-2 h-2 rounded-full inline-block"
                style={{ backgroundColor: tier.color }}
              />
              <span className="text-[11px] text-[#64748B] font-medium">
                {tierName} {pct}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────
// DPS Badge
// ──────────────────────────────────────────────────────────

function DpsBadge({ score }: { score: number }) {
  const tier = getTierByScore(score);
  return (
    <span
      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold font-mono"
      style={{
        backgroundColor: tier.bg,
        color: tier.color,
        boxShadow: `0 0 12px ${tier.glow}`,
        fontFamily: "'JetBrains Mono', monospace",
      }}
    >
      {score}
    </span>
  );
}

// ──────────────────────────────────────────────────────────
// Risk Tier Dot
// ──────────────────────────────────────────────────────────

function RiskTierLabel({ tier }: { tier: DpsTier }) {
  const config = DPS_TIERS.find((t) => t.name === tier)!;
  return (
    <div className="flex items-center gap-2">
      <span
        className="w-2.5 h-2.5 rounded-full"
        style={{ backgroundColor: config.color, boxShadow: `0 0 6px ${config.glow}` }}
      />
      <span className="text-sm font-medium" style={{ color: config.color }}>
        {tier}
      </span>
    </div>
  );
}

// ──────────────────────────────────────────────────────────
// AI Confidence Bar
// ──────────────────────────────────────────────────────────

function AiConfidenceBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-[60px] h-1.5 rounded-full bg-[rgba(148,163,184,0.1)] overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
          className="h-full rounded-full"
          style={{ backgroundColor: '#2563EB' }}
        />
      </div>
      <span
        className="text-xs font-medium text-[#94A3B8] tabular-nums"
        style={{ fontFamily: "'JetBrains Mono', monospace" }}
      >
        {value}%
      </span>
    </div>
  );
}

// ──────────────────────────────────────────────────────────
// Storm Icon Helper
// ──────────────────────────────────────────────────────────

function StormIcon({ type }: { type: StormEvent['type'] }) {
  const iconClass = 'text-[#F59E0B]';
  switch (type) {
    case 'hail':
      return <CloudLightning size={28} className={iconClass} />;
    case 'wind':
      return <Wind size={28} className="text-[#3B82F6]" />;
    default:
      return <CloudRain size={28} className="text-[#94A3B8]" />;
  }
}

// ──────────────────────────────────────────────────────────
// Main Component
// ──────────────────────────────────────────────────────────

const PulseDot = ({ tier, index }: { tier: DpsTierConfig; index: number }) => {
  return (
    <motion.span
      className="w-4 h-4 rounded-full flex-shrink-0"
      style={{ backgroundColor: tier.color }}
      animate={{
        boxShadow: [
          `0 0 6px ${tier.glow}`,
          `0 0 14px ${tier.glow}`,
          `0 0 6px ${tier.glow}`,
        ],
      }}
      transition={{
        duration: 2 - index * 0.2,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  );
};

export default function StormIntelligence() {
  const [activeTiers, setActiveTiers] = useState<Set<DpsTier>>(new Set());
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'dpsScore', direction: 'desc' });
  const [tableSearch, setTableSearch] = useState('');

  // Toggle tier filter
  const toggleTier = (tier: DpsTier) => {
    setActiveTiers((prev) => {
      const next = new Set(prev);
      if (next.has(tier)) {
        next.delete(tier);
      } else {
        next.add(tier);
      }
      return next;
    });
  };

  const clearFilters = () => setActiveTiers(new Set());

  // Sort handler
  const handleSort = (key: keyof PropertyRow) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc',
    }));
  };

  // Filtered + sorted properties
  const filteredProperties = useMemo(() => {
    let rows = [...PROPERTY_DATA];

    // Filter by tier
    if (activeTiers.size > 0) {
      rows = rows.filter((p) => activeTiers.has(p.tier));
    }

    // Filter by search
    if (tableSearch.trim()) {
      const q = tableSearch.toLowerCase();
      rows = rows.filter(
        (p) =>
          p.address.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q)
      );
    }

    // Sort
    if (sortConfig.key) {
      rows.sort((a, b) => {
        const aVal = a[sortConfig.key!];
        const bVal = b[sortConfig.key!];
        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
        }
        const aStr = String(aVal);
        const bStr = String(bVal);
        return sortConfig.direction === 'asc'
          ? aStr.localeCompare(bStr)
          : bStr.localeCompare(aStr);
      });
    }

    return rows;
  }, [activeTiers, tableSearch, sortConfig]);

  return (
    <div className="space-y-6">
      {/* ════════════════════════════════════════════
          PAGE HEADER
      ════════════════════════════════════════════ */}
      <motion.section
        {...fadeUp}
        className="relative rounded-xl overflow-hidden p-8"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(37,99,235,0.15) 0%, transparent 60%)',
        }}
      >
        {/* Title Block */}
        <div className="flex items-center gap-3 mb-2">
          <CloudLightning size={28} className="text-[#3B82F6]" />
          <h1 className="text-[2.25rem] font-bold text-[#F1F5F9] tracking-tight leading-tight">
            Storm Intelligence
          </h1>
        </div>
        <p className="text-sm text-[#94A3B8] mb-6">
          AI-powered damage probability analysis and storm event tracking
        </p>

        {/* Storm Summary Bar */}
        <div className="flex flex-wrap items-center gap-3">
          {[
            {
              label: 'Active Storms',
              value: '2',
              icon: CloudLightning,
              color: '#F59E0B',
            },
            {
              label: 'Properties at Risk',
              value: '1,847',
              icon: AlertTriangle,
              color: '#E94560',
            },
            {
              label: 'Assessments Today',
              value: '342',
              icon: ClipboardCheck,
              color: '#3B82F6',
            },
            {
              label: 'Avg Response Time',
              value: '1.2 hrs',
              icon: Clock,
              color: '#10B981',
            },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: 0.2 + i * 0.08,
                ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-full"
              style={{
                background: 'rgba(17, 24, 39, 0.4)',
                border: '1px solid rgba(148, 163, 184, 0.08)',
                backdropFilter: 'blur(12px)',
              }}
            >
              <stat.icon size={14} style={{ color: stat.color }} />
              <span
                className="text-sm font-semibold tabular-nums"
                style={{ color: stat.color, fontFamily: "'JetBrains Mono', monospace" }}
              >
                {stat.value}
              </span>
              <span className="text-xs text-[#94A3B8]">{stat.label}</span>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* ════════════════════════════════════════════
          DPS TIER LEGEND BANNER
      ════════════════════════════════════════════ */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        className="w-full rounded-xl border border-[rgba(148,163,184,0.08)] overflow-hidden"
        style={{ backgroundColor: '#1A2235' }}
      >
        <div className="flex items-stretch h-[72px]">
          {DPS_TIERS.map((tier, i) => {
            const isActive = activeTiers.has(tier.name);
            return (
              <motion.button
                key={tier.name}
                {...scaleIn}
                transition={{
                  duration: 0.4,
                  delay: 0.2 + i * 0.08,
                  ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
                }}
                onClick={() => toggleTier(tier.name)}
                className={cn(
                  'flex-1 flex items-center justify-center gap-3 px-4 transition-all duration-200 cursor-pointer relative',
                  isActive ? '' : 'hover:bg-[#1E293B]'
                )}
                style={
                  isActive
                    ? {
                        backgroundColor: tier.bg.replace('0.15', '0.08'),
                        boxShadow: `inset 0 0 20px ${tier.glow}`,
                      }
                    : undefined
                }
              >
                {/* Color dot with pulse */}
                <PulseDot tier={tier} index={i} />
                {/* Label + Range */}
                <div className="text-left">
                  <div className="text-sm font-bold text-[#F1F5F9]">{tier.name}</div>
                  <div className="text-[11px] text-[#64748B] leading-tight">{tier.range}</div>
                </div>
                {/* Count badge */}
                <span
                  className="text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums"
                  style={{
                    backgroundColor: tier.bg,
                    color: tier.color,
                    fontFamily: "'JetBrains Mono', monospace",
                  }}
                >
                  {tier.count}
                </span>

                {/* Active border indicator */}
                {isActive && (
                  <motion.div
                    layoutId="tier-active-border"
                    className="absolute inset-0 border-2 rounded-lg pointer-events-none"
                    style={{ borderColor: tier.color }}
                    transition={{ duration: 0.2 }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Clear filters */}
        <AnimatePresence>
          {activeTiers.size > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-[rgba(148,163,184,0.08)]"
            >
              <div className="flex items-center justify-between px-4 py-2">
                <span className="text-xs text-[#94A3B8]">
                  Showing {filteredProperties.length} of {PROPERTY_DATA.length} properties
                </span>
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-1 text-xs text-[#E94560] hover:text-[#F87171] transition-colors"
                >
                  <X size={12} />
                  Clear Filters
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>

      {/* ════════════════════════════════════════════
          ACTIVE STORM EVENTS
      ════════════════════════════════════════════ */}
      <section>
        {/* Section Title */}
        <motion.div
          {...fadeUpStagger(0.3)}
          className="flex items-center justify-between mb-4"
        >
          <div className="flex items-center gap-3">
            <h2 className="text-[1.375rem] font-semibold text-[#F1F5F9]">
              Active Storm Events
            </h2>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[rgba(245,158,11,0.15)] text-[#F59E0B]">
              2 Active
            </span>
          </div>
          <button className="text-xs text-[#3B82F6] hover:text-[#60A5FA] transition-colors">
            View Archive
          </button>
        </motion.div>

        {/* Storm Event Cards Carousel */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {STORM_EVENTS.map((storm, i) => (
            <motion.div
              key={storm.id}
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.35 + i * 0.15,
                ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
              }}
              whileHover={{ y: -4 }}
              className={cn(
                'rounded-xl border overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-xl',
                storm.status === 'Active'
                  ? 'border-[rgba(37,99,235,0.2)]'
                  : 'border-[rgba(148,163,184,0.12)]'
              )}
              style={{
                background: 'rgba(17, 24, 39, 0.65)',
                backdropFilter: 'blur(16px)',
              }}
            >
              {/* Card Header */}
              <div className="p-4 pb-0">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[rgba(148,163,184,0.08)] flex items-center justify-center">
                      <StormIcon type={storm.type} />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-[#F1F5F9]">
                        {storm.title}
                      </h3>
                      <p className="text-xs text-[#64748B]">{storm.date}</p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      'text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider',
                      storm.status === 'Active'
                        ? 'bg-[rgba(245,158,11,0.15)] text-[#F59E0B]'
                        : 'bg-[rgba(107,114,128,0.15)] text-[#94A3B8]'
                    )}
                  >
                    {storm.status}
                  </span>
                </div>
              </div>

              {/* Storm Image */}
              <div className="px-4">
                <div className="w-full h-[140px] rounded-lg overflow-hidden">
                  <img
                    src={storm.image}
                    alt={storm.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Storm Data Grid */}
              <div className="grid grid-cols-4 gap-2 px-4 py-3">
                {[
                  {
                    label: storm.type === 'wind' ? 'Wind Gusts' : 'Hail Size',
                    value: storm.hailSize,
                    color: '#E94560',
                  },
                  {
                    label: storm.type === 'wind' ? 'Sustained' : 'Wind Speed',
                    value: storm.windSpeed,
                    color: '#F59E0B',
                  },
                  {
                    label: 'Duration',
                    value: storm.duration,
                    color: '#F1F5F9',
                  },
                  {
                    label: 'Properties Hit',
                    value: String(storm.propertiesHit),
                    color: '#3B82F6',
                  },
                ].map((item) => (
                  <div key={item.label} className="text-center">
                    <div
                      className="text-base font-semibold tabular-nums"
                      style={{
                        color: item.color,
                        fontFamily: "'JetBrains Mono', monospace",
                      }}
                    >
                      {item.value}
                    </div>
                    <div className="text-[10px] text-[#64748B] mt-0.5">{item.label}</div>
                  </div>
                ))}
              </div>

              {/* DPS Impact Bar */}
              <div className="px-4 pb-3">
                <p className="text-[10px] text-[#64748B] mb-2 uppercase tracking-wider">
                  Damage Probability Distribution
                </p>
                <DpsImpactBar breakdown={storm.dpsBreakdown} animate />
              </div>

              {/* Card Footer Actions */}
              <div className="mt-auto flex items-center gap-2 px-4 pb-4 pt-2 border-t border-[rgba(148,163,184,0.06)]">
                <button className="flex-1 text-xs font-medium px-3 py-2 rounded-lg bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors">
                  View Affected Properties
                </button>
                <button className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg text-[#94A3B8] hover:bg-[#1E293B] hover:text-[#F1F5F9] transition-colors border border-[rgba(148,163,184,0.12)]">
                  <Download size={13} />
                  Export
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════════════
          DPS PROPERTIES TABLE
      ════════════════════════════════════════════ */}
      <motion.section
        {...fadeUpStagger(0.5)}
        className="rounded-xl border border-[rgba(148,163,184,0.12)] overflow-hidden"
        style={{
          background: 'rgba(17, 24, 39, 0.65)',
          backdropFilter: 'blur(16px)',
        }}
      >
        {/* Table Header Bar */}
        <div className="p-5 border-b border-[rgba(148,163,184,0.08)]">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="text-[1.375rem] font-semibold text-[#F1F5F9]">
                Properties by DPS Score
              </h2>
              <p className="text-[13px] text-[#64748B] mt-0.5">
                Sorted by damage probability — highest risk first
              </p>
            </div>
            <div className="flex items-center gap-3">
              {/* Search */}
              <div className="glass-light flex items-center gap-2 px-3 py-2 rounded-lg border border-[rgba(148,163,184,0.08)] min-w-[260px]">
                <Search size={14} className="text-[#64748B]" />
                <input
                  type="text"
                  placeholder="Search address, ZIP, or property ID..."
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  className="bg-transparent border-none outline-none text-sm text-[#F1F5F9] placeholder:text-[#64748B] w-full"
                />
              </div>
              {/* Export CSV */}
              <button className="hidden sm:flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-lg text-[#F1F5F9] border border-[rgba(148,163,184,0.2)] hover:bg-[#1E293B] transition-colors">
                <Download size={13} />
                Export CSV
              </button>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(148,163,184,0.08)]" style={{ backgroundColor: '#1A2235' }}>
                {[
                  { key: 'rank' as keyof PropertyRow, label: '#', width: '50px', align: 'center' },
                  { key: 'address' as keyof PropertyRow, label: 'Property Address', width: 'auto', align: 'left' },
                  { key: 'dpsScore' as keyof PropertyRow, label: 'DPS Score', width: '100px', align: 'center' },
                  { key: 'tier' as keyof PropertyRow, label: 'Risk Tier', width: '110px', align: 'left' },
                  { key: 'hailSize' as keyof PropertyRow, label: 'Hail Size', width: '90px', align: 'center' },
                  { key: 'windSpeed' as keyof PropertyRow, label: 'Wind Speed', width: '100px', align: 'center' },
                  { key: 'roofAge' as keyof PropertyRow, label: 'Roof Age', width: '80px', align: 'center' },
                  { key: 'material' as keyof PropertyRow, label: 'Material', width: '100px', align: 'left' },
                  { key: 'aiConfidence' as keyof PropertyRow, label: 'AI Confidence', width: '120px', align: 'left' },
                ].map((col) => (
                  <th
                    key={String(col.key)}
                    className={cn(
                      'px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] cursor-pointer select-none transition-colors hover:text-[#94A3B8]',
                      col.align === 'center' && 'text-center',
                      col.align === 'left' && 'text-left'
                    )}
                    style={{ width: col.width }}
                    onClick={() => handleSort(col.key)}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.label}
                      {sortConfig.key === col.key && (
                        <span className="text-[#3B82F6]">
                          {sortConfig.direction === 'desc' ? '↓' : '↑'}
                        </span>
                      )}
                    </span>
                  </th>
                ))}
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] text-center w-[100px]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {filteredProperties.map((property, index) => (
                  <motion.tr
                    key={property.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{
                      duration: 0.3,
                      delay: index * 0.04,
                      ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
                    }}
                    className="border-b border-[rgba(148,163,184,0.06)] hover:bg-[#1E293B] transition-colors group"
                    style={{ height: '56px' }}
                  >
                    {/* Rank */}
                    <td className="px-4 text-center">
                      <span
                        className="text-sm text-[#64748B] tabular-nums"
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {property.rank}
                      </span>
                    </td>
                    {/* Address */}
                    <td className="px-4">
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-[#64748B] flex-shrink-0" />
                        <span className="text-sm font-semibold text-[#F1F5F9] truncate max-w-[280px]">
                          {property.address}
                        </span>
                      </div>
                    </td>
                    {/* DPS Score */}
                    <td className="px-4 text-center">
                      <DpsBadge score={property.dpsScore} />
                    </td>
                    {/* Risk Tier */}
                    <td className="px-4">
                      <RiskTierLabel tier={property.tier} />
                    </td>
                    {/* Hail Size */}
                    <td className="px-4 text-center">
                      <span
                        className="text-sm text-[#94A3B8] tabular-nums"
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {property.hailSize}
                      </span>
                    </td>
                    {/* Wind Speed */}
                    <td className="px-4 text-center">
                      <span
                        className="text-sm text-[#94A3B8] tabular-nums"
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {property.windSpeed}
                      </span>
                    </td>
                    {/* Roof Age */}
                    <td className="px-4 text-center">
                      <span className="text-sm text-[#94A3B8]">{property.roofAge}</span>
                    </td>
                    {/* Material */}
                    <td className="px-4">
                      <span className="text-sm text-[#94A3B8]">{property.material}</span>
                    </td>
                    {/* AI Confidence */}
                    <td className="px-4">
                      <AiConfidenceBar value={property.aiConfidence} />
                    </td>
                    {/* Actions */}
                    <td className="px-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:bg-[#1E293B] hover:text-[#F1F5F9] transition-colors">
                          <Eye size={15} />
                        </button>
                        <button className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:bg-[#1E293B] hover:text-[#F1F5F9] transition-colors">
                          <Download size={15} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>

          {filteredProperties.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12">
              <Search size={32} className="text-[#64748B] mb-3" />
              <p className="text-sm text-[#94A3B8]">No properties match the current filters.</p>
              <button
                onClick={clearFilters}
                className="mt-2 text-xs text-[#3B82F6] hover:text-[#60A5FA] transition-colors"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* Table Footer - Pagination */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-[rgba(148,163,184,0.08)]">
          <span className="text-xs text-[#64748B]">
            Showing {filteredProperties.length} of {PROPERTY_DATA.length} properties
          </span>
          <div className="flex items-center gap-1">
            <button className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:bg-[#1E293B] hover:text-[#F1F5F9] transition-colors border border-[rgba(148,163,184,0.08)]">
              <ChevronLeft size={14} />
            </button>
            <button className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:bg-[#1E293B] hover:text-[#F1F5F9] transition-colors border border-[rgba(148,163,184,0.08)]">
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </motion.section>

      {/* ════════════════════════════════════════════
          DAMAGE ANALYSIS SUMMARY
      ════════════════════════════════════════════ */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card 1: Damage by Material Type */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.5,
            delay: 0.6,
            ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
          }}
          className="rounded-xl border border-[rgba(148,163,184,0.12)] p-5"
          style={{
            background: 'rgba(17, 24, 39, 0.65)',
            backdropFilter: 'blur(16px)',
          }}
        >
          <h3 className="text-base font-semibold text-[#F1F5F9] mb-4">
            Damage by Roof Material
          </h3>

          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={MATERIAL_CHART_DATA}
                layout="vertical"
                margin={{ top: 0, right: 30, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fill: '#64748B', fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}
                  axisLine={{ stroke: 'rgba(148,163,184,0.12)' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="material"
                  width={100}
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: '#1A2235',
                    border: '1px solid rgba(148,163,184,0.12)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                  formatter={(value: number) => [value, 'Avg DPS']}
                  labelFormatter={(label: string) => label}
                />
                <Bar
                  dataKey="avgDps"
                  fill="#E94560"
                  radius={[0, 4, 4, 0]}
                  animationDuration={800}
                  animationBegin={0}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-start gap-2 mt-3 pt-3 border-t border-[rgba(148,163,184,0.08)]">
            <Info size={14} className="text-[#3B82F6] mt-0.5 flex-shrink-0" />
            <p className="text-[13px] text-[#94A3B8] leading-relaxed">
              Asphalt shingles show 34% higher damage susceptibility in hail events vs. metal roofing.
            </p>
          </div>
        </motion.div>

        {/* Card 2: Damage by Roof Age */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.5,
            delay: 0.75,
            ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
          }}
          className="rounded-xl border border-[rgba(148,163,184,0.12)] p-5"
          style={{
            background: 'rgba(17, 24, 39, 0.65)',
            backdropFilter: 'blur(16px)',
          }}
        >
          <h3 className="text-base font-semibold text-[#F1F5F9] mb-4">
            Damage by Roof Age
          </h3>

          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={ROOF_AGE_CHART_DATA}
                margin={{ top: 0, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis
                  dataKey="ageRange"
                  tick={{ fill: '#64748B', fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}
                  axisLine={{ stroke: 'rgba(148,163,184,0.12)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#64748B', fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: '#1A2235',
                    border: '1px solid rgba(148,163,184,0.12)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                  formatter={(value: number) => [value, 'Avg DPS']}
                  labelFormatter={(label: string) => `Age: ${label}`}
                />
                <Bar
                  dataKey="avgDps"
                  radius={[4, 4, 0, 0]}
                  animationDuration={800}
                  animationBegin={100}
                >
                  {ROOF_AGE_CHART_DATA.map((_entry, index) => {
                    const colors = [
                      '#10B981',
                      '#34D399',
                      '#F59E0B',
                      '#F97316',
                      '#E94560',
                      '#DC2626',
                    ];
                    return <Cell key={index} fill={colors[index] || '#E94560'} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-start gap-2 mt-3 pt-3 border-t border-[rgba(148,163,184,0.08)]">
            <Info size={14} className="text-[#3B82F6] mt-0.5 flex-shrink-0" />
            <p className="text-[13px] text-[#94A3B8] leading-relaxed">
              Roofs over 20 years show 2.4x higher damage probability than roofs under 10 years.
            </p>
          </div>
        </motion.div>

        {/* Card 3: Risk by ZIP Code */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.5,
            delay: 0.9,
            ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
          }}
          className="rounded-xl border border-[rgba(148,163,184,0.12)] p-5"
          style={{
            background: 'rgba(17, 24, 39, 0.65)',
            backdropFilter: 'blur(16px)',
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-[#F1F5F9]">Risk by ZIP Code</h3>
            <button className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors">
              <MapPin size={12} />
              View Map
            </button>
          </div>

          <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
            {ZIP_CODE_DATA.map((zip, i) => {
              const tierConfig = DPS_TIERS.find((t) => t.name === zip.tier)!;
              return (
                <motion.div
                  key={zip.zip}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: 1.0 + i * 0.05,
                    ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
                  }}
                  className="flex items-center justify-between px-3 py-2 rounded-lg"
                  style={{ backgroundColor: tierConfig.bg.replace('0.15', '0.03') }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="text-sm font-semibold tabular-nums w-12"
                      style={{
                        color: '#F1F5F9',
                        fontFamily: "'JetBrains Mono', monospace",
                      }}
                    >
                      {zip.zip}
                    </span>
                    <span
                      className="text-[11px] font-medium px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: tierConfig.bg,
                        color: tierConfig.color,
                        fontFamily: "'JetBrains Mono', monospace",
                      }}
                    >
                      {zip.avgDps}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#64748B]">
                    {zip.count} properties
                  </span>
                </motion.div>
              );
            })}
          </div>

          <div className="flex items-start gap-2 mt-3 pt-3 border-t border-[rgba(148,163,184,0.08)]">
            <Info size={14} className="text-[#3B82F6] mt-0.5 flex-shrink-0" />
            <p className="text-[13px] text-[#94A3B8] leading-relaxed">
              ZIP 75201 has the highest concentration of critical-risk properties. Prioritize canvassing.
            </p>
          </div>
        </motion.div>
      </section>
    </div>
  );
}

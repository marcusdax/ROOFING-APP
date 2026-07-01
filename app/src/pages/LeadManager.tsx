import { useState, useMemo } from 'react';
import type { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  ArrowRight,
  Search,
  Filter,
  LayoutGrid,
  List,
  Eye,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  Phone,
  Mail,
  MapPin,
  Clock,
  Brain,
  X,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  User,
  Calendar,
  Hammer,
  FileText,
  DollarSign,
  MoreVertical,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/* ────────────────────────────────────────────
   Types
   ──────────────────────────────────────────── */

type RiskTier = 'Critical' | 'High' | 'Moderate' | 'Low' | 'Minimal';
type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Proposal' | 'Converted' | 'Lost';

interface Lead {
  id: string;
  address: string;
  owner: string;
  dps: number;
  tier: RiskTier;
  roofAge: number;
  material: string;
  claims: number;
  revenue: number;
  status: LeadStatus;
  assignedTo: string;
  lastActivity: string;
  phone: string;
  email: string;
  propertyType: string;
  yearBuilt: number;
  squareFootage: number;
  roofType: string;
  roofPitch: string;
  hoa: string;
  insurance: string;
  hailDmg: number;
  windDmg: number;
  ageDmg: number;
  notes: { text: string; date: string }[];
  timeline: { title: string; desc: string; date: string; color: string }[];
}

type SortKey = keyof Lead | '';
type SortDir = 'asc' | 'desc' | null;

/* ────────────────────────────────────────────
   Mock Data — 18 realistic leads
   ──────────────────────────────────────────── */

const LEADS: Lead[] = [
  { id: 'VA-004782', address: '742 Evergreen Terrace, Dallas TX 75201', owner: 'Sarah Johnson', dps: 97, tier: 'Critical', roofAge: 18, material: 'Asphalt', claims: 2, revenue: 24500, status: 'New', assignedTo: 'Marcus R.', lastActivity: '—', phone: '(214) 555-0147', email: 's.johnson@email.com', propertyType: 'Single Family', yearBuilt: 2007, squareFootage: 3200, roofType: 'Gable', roofPitch: '6/12', hoa: 'Yes — Lakewood Estates', insurance: 'State Farm', hailDmg: 92, windDmg: 45, ageDmg: 78, notes: [], timeline: [] },
  { id: 'VA-004791', address: '1847 Oak Valley Rd, Plano TX 75023', owner: 'Michael Chen', dps: 94, tier: 'Critical', roofAge: 22, material: 'Asphalt', claims: 1, revenue: 21800, status: 'Contacted', assignedTo: 'Dana L.', lastActivity: 'Jun 8, 3:42 PM', phone: '(972) 555-0234', email: 'mchen@email.com', propertyType: 'Single Family', yearBuilt: 2003, squareFootage: 2800, roofType: 'Hip', roofPitch: '8/12', hoa: 'No', insurance: 'Allstate', hailDmg: 88, windDmg: 62, ageDmg: 85, notes: [], timeline: [] },
  { id: 'VA-004805', address: '3291 Pinehurst Ave, Dallas TX 75214', owner: 'Robert Williams', dps: 91, tier: 'Critical', roofAge: 15, material: 'Tile', claims: 0, revenue: 19200, status: 'New', assignedTo: 'Marcus R.', lastActivity: '—', phone: '(214) 555-0198', email: 'rwilliams@email.com', propertyType: 'Single Family', yearBuilt: 2010, squareFootage: 3500, roofType: 'Mansard', roofPitch: '5/12', hoa: 'Yes — Pinehurst HOA', insurance: 'Farmers', hailDmg: 85, windDmg: 38, ageDmg: 55, notes: [], timeline: [] },
  { id: 'VA-004823', address: '1050 Riverdale Ln, Frisco TX 75034', owner: 'Emily Davis', dps: 88, tier: 'High', roofAge: 12, material: 'Asphalt', claims: 3, revenue: 17900, status: 'Qualified', assignedTo: 'Dana L.', lastActivity: 'Jun 7, 11:20 AM', phone: '(972) 555-0165', email: 'edavis@email.com', propertyType: 'Single Family', yearBuilt: 2013, squareFootage: 2600, roofType: 'Gable', roofPitch: '7/12', hoa: 'No', insurance: 'Liberty Mutual', hailDmg: 82, windDmg: 71, ageDmg: 42, notes: [], timeline: [] },
  { id: 'VA-004845', address: '6621 Maple Creek Dr, Allen TX 75013', owner: 'James Wilson', dps: 86, tier: 'High', roofAge: 25, material: 'Asphalt', claims: 1, revenue: 16400, status: 'New', assignedTo: 'Marcus R.', lastActivity: '—', phone: '(972) 555-0187', email: 'jwilson@email.com', propertyType: 'Single Family', yearBuilt: 2000, squareFootage: 2400, roofType: 'Hip', roofPitch: '6/12', hoa: 'Yes — Maple Creek', insurance: 'State Farm', hailDmg: 80, windDmg: 55, ageDmg: 90, notes: [], timeline: [] },
  { id: 'VA-004867', address: '4890 Cedar Bend Way, Dallas TX 75240', owner: 'Linda Martinez', dps: 82, tier: 'High', roofAge: 19, material: 'Metal', claims: 0, revenue: 15800, status: 'Contacted', assignedTo: 'Dana L.', lastActivity: 'Jun 8, 10:15 AM', phone: '(214) 555-0209', email: 'lmartinez@email.com', propertyType: 'Single Family', yearBuilt: 2006, squareFootage: 2900, roofType: 'Gable', roofPitch: '4/12', hoa: 'No', insurance: 'Progressive', hailDmg: 76, windDmg: 48, ageDmg: 72, notes: [], timeline: [] },
  { id: 'VA-004889', address: '7733 Birchwood Ct, Plano TX 75024', owner: 'David Anderson', dps: 79, tier: 'High', roofAge: 14, material: 'Asphalt', claims: 2, revenue: 14200, status: 'Proposal', assignedTo: 'Marcus R.', lastActivity: 'Jun 6, 2:30 PM', phone: '(972) 555-0143', email: 'danderson@email.com', propertyType: 'Single Family', yearBuilt: 2011, squareFootage: 3100, roofType: 'Gable', roofPitch: '8/12', hoa: 'Yes — Birchwood', insurance: 'Allstate', hailDmg: 72, windDmg: 65, ageDmg: 50, notes: [], timeline: [] },
  { id: 'VA-004901', address: '1120 Willowbrook Rd, Frisco TX 75035', owner: 'Patricia Thomas', dps: 71, tier: 'Moderate', roofAge: 11, material: 'Tile', claims: 0, revenue: 12800, status: 'New', assignedTo: 'Dana L.', lastActivity: '—', phone: '(972) 555-0176', email: 'pthomas@email.com', propertyType: 'Single Family', yearBuilt: 2014, squareFootage: 3300, roofType: 'Hip', roofPitch: '6/12', hoa: 'No', insurance: 'Nationwide', hailDmg: 65, windDmg: 40, ageDmg: 35, notes: [], timeline: [] },
  { id: 'VA-004923', address: '5540 Magnolia St, Dallas TX 75206', owner: 'Christopher Lee', dps: 68, tier: 'Moderate', roofAge: 17, material: 'Asphalt', claims: 1, revenue: 11500, status: 'Contacted', assignedTo: 'Marcus R.', lastActivity: 'Jun 7, 4:50 PM', phone: '(214) 555-0132', email: 'clee@email.com', propertyType: 'Townhouse', yearBuilt: 2008, squareFootage: 2100, roofType: 'Gable', roofPitch: '7/12', hoa: 'Yes — Magnolia Place', insurance: 'USAA', hailDmg: 60, windDmg: 52, ageDmg: 68, notes: [], timeline: [] },
  { id: 'VA-004945', address: '3001 Sycamore Dr, Allen TX 75002', owner: 'Jennifer Brown', dps: 64, tier: 'Moderate', roofAge: 20, material: 'Asphalt', claims: 0, revenue: 10900, status: 'Qualified', assignedTo: 'Dana L.', lastActivity: 'Jun 5, 9:00 AM', phone: '(972) 555-0154', email: 'jbrown@email.com', propertyType: 'Single Family', yearBuilt: 2005, squareFootage: 2750, roofType: 'Hip', roofPitch: '5/12', hoa: 'No', insurance: 'Geico', hailDmg: 55, windDmg: 42, ageDmg: 75, notes: [], timeline: [] },
  { id: 'VA-004967', address: '8904 Juniper Ln, Dallas TX 75225', owner: 'Daniel Taylor', dps: 58, tier: 'Moderate', roofAge: 9, material: 'Slate', claims: 1, revenue: 9800, status: 'New', assignedTo: 'Marcus R.', lastActivity: '—', phone: '(214) 555-0189', email: 'dtaylor@email.com', propertyType: 'Single Family', yearBuilt: 2016, squareFootage: 3800, roofType: 'Gambrel', roofPitch: '10/12', hoa: 'Yes — Juniper Lane', insurance: 'State Farm', hailDmg: 50, windDmg: 35, ageDmg: 25, notes: [], timeline: [] },
  { id: 'VA-004989', address: '2230 Aspen Ct, Plano TX 75093', owner: 'Maria Garcia', dps: 52, tier: 'Low', roofAge: 13, material: 'Asphalt', claims: 0, revenue: 8400, status: 'Contacted', assignedTo: 'Dana L.', lastActivity: 'Jun 6, 1:15 PM', phone: '(972) 555-0211', email: 'mgarcia@email.com', propertyType: 'Single Family', yearBuilt: 2012, squareFootage: 2300, roofType: 'Gable', roofPitch: '6/12', hoa: 'No', insurance: 'Allstate', hailDmg: 42, windDmg: 30, ageDmg: 45, notes: [], timeline: [] },
  { id: 'VA-005001', address: '4450 Cypress Ave, Frisco TX 75033', owner: 'Kevin Rodriguez', dps: 48, tier: 'Low', roofAge: 16, material: 'Metal', claims: 2, revenue: 7900, status: 'New', assignedTo: 'Marcus R.', lastActivity: '—', phone: '(972) 555-0167', email: 'krodriguez@email.com', propertyType: 'Single Family', yearBuilt: 2009, squareFootage: 2500, roofType: 'Hip', roofPitch: '4/12', hoa: 'Yes — Cypress Village', insurance: 'Farmers', hailDmg: 38, windDmg: 28, ageDmg: 55, notes: [], timeline: [] },
  { id: 'VA-005023', address: '6780 Redwood Dr, Allen TX 75013', owner: 'Amanda White', dps: 41, tier: 'Low', roofAge: 21, material: 'Asphalt', claims: 0, revenue: 7200, status: 'Lost', assignedTo: 'Dana L.', lastActivity: 'Jun 1, 5:00 PM', phone: '(972) 555-0190', email: 'awhite@email.com', propertyType: 'Single Family', yearBuilt: 2004, squareFootage: 2200, roofType: 'Gable', roofPitch: '6/12', hoa: 'No', insurance: 'Progressive', hailDmg: 32, windDmg: 25, ageDmg: 62, notes: [], timeline: [] },
  { id: 'VA-005045', address: '9100 Dogwood St, Dallas TX 75230', owner: 'Steven Harris', dps: 35, tier: 'Low', roofAge: 8, material: 'Asphalt', claims: 1, revenue: 6800, status: 'New', assignedTo: 'Marcus R.', lastActivity: '—', phone: '(214) 555-0223', email: 'sharris@email.com', propertyType: 'Condo', yearBuilt: 2017, squareFootage: 1800, roofType: 'Flat', roofPitch: '1/12', hoa: 'Yes — Dogwood Condos', insurance: 'Liberty Mutual', hailDmg: 28, windDmg: 22, ageDmg: 20, notes: [], timeline: [] },
  { id: 'VA-005067', address: '1200 Elmwood Ave, Plano TX 75025', owner: 'Nicole King', dps: 27, tier: 'Minimal', roofAge: 5, material: 'Metal', claims: 0, revenue: 5200, status: 'Contacted', assignedTo: 'Dana L.', lastActivity: 'Jun 8, 9:30 AM', phone: '(972) 555-0245', email: 'nking@email.com', propertyType: 'Single Family', yearBuilt: 2020, squareFootage: 3000, roofType: 'Hip', roofPitch: '6/12', hoa: 'No', insurance: 'USAA', hailDmg: 18, windDmg: 12, ageDmg: 10, notes: [], timeline: [] },
  { id: 'VA-005089', address: '3401 Fairview Ln, Frisco TX 75036', owner: 'Brian Scott', dps: 23, tier: 'Minimal', roofAge: 7, material: 'Asphalt', claims: 0, revenue: 4800, status: 'New', assignedTo: 'Marcus R.', lastActivity: '—', phone: '(972) 555-0267', email: 'bscott@email.com', propertyType: 'Single Family', yearBuilt: 2018, squareFootage: 2600, roofType: 'Gable', roofPitch: '7/12', hoa: 'Yes — Fairview Farms', insurance: 'Nationwide', hailDmg: 15, windDmg: 10, ageDmg: 18, notes: [], timeline: [] },
  { id: 'VA-005101', address: '5602 Pinewood Dr, Allen TX 75013', owner: 'Rachel Adams', dps: 19, tier: 'Minimal', roofAge: 4, material: 'Asphalt', claims: 0, revenue: 4200, status: 'Qualified', assignedTo: 'Dana L.', lastActivity: 'Jun 4, 11:45 AM', phone: '(972) 555-0289', email: 'radams@email.com', propertyType: 'Single Family', yearBuilt: 2021, squareFootage: 3400, roofType: 'Hip', roofPitch: '5/12', hoa: 'No', insurance: 'Geico', hailDmg: 12, windDmg: 8, ageDmg: 8, notes: [], timeline: [] },
];

const STAGES: { key: LeadStatus; label: string; count: number; color: string }[] = [
  { key: 'New', label: 'NEW', count: 342, color: '#2563EB' },
  { key: 'Contacted', label: 'CONTACTED', count: 198, color: '#F59E0B' },
  { key: 'Qualified', label: 'QUALIFIED', count: 127, color: '#10B981' },
  { key: 'Proposal', label: 'PROPOSAL', count: 89, color: '#A78BFA' },
  { key: 'Converted', label: 'CONVERTED', count: 67, color: '#10B981' },
];

/* ────────────────────────────────────────────
   Helpers
   ──────────────────────────────────────────── */

function getTierFromDps(dps: number): RiskTier {
  if (dps >= 90) return 'Critical';
  if (dps >= 75) return 'High';
  if (dps >= 55) return 'Moderate';
  if (dps >= 30) return 'Low';
  return 'Minimal';
}

function tierColor(tier: RiskTier): string {
  switch (tier) {
    case 'Critical': return '#DC2626';
    case 'High': return '#F97316';
    case 'Moderate': return '#EAB308';
    case 'Low': return '#3B82F6';
    case 'Minimal': return '#6B7280';
  }
}

function tierBg(tier: RiskTier): string {
  switch (tier) {
    case 'Critical': return 'rgba(220,38,38,0.15)';
    case 'High': return 'rgba(249,115,22,0.15)';
    case 'Moderate': return 'rgba(234,179,8,0.15)';
    case 'Low': return 'rgba(59,130,246,0.15)';
    case 'Minimal': return 'rgba(107,114,128,0.15)';
  }
}

function statusConfig(status: LeadStatus) {
  switch (status) {
    case 'New': return { bg: 'rgba(59,130,246,0.15)', text: '#3B82F6', dot: true };
    case 'Contacted': return { bg: 'rgba(245,158,11,0.15)', text: '#F59E0B', dot: true };
    case 'Qualified': return { bg: 'rgba(16,185,129,0.15)', text: '#10B981', dot: true };
    case 'Proposal': return { bg: 'rgba(167,139,250,0.15)', text: '#A78BFA', dot: false };
    case 'Converted': return { bg: 'rgba(16,185,129,0.2)', text: '#10B981', dot: false };
    case 'Lost': return { bg: 'rgba(107,114,128,0.15)', text: '#6B7280', dot: false };
  }
}

function StatusBadge({ status }: { status: LeadStatus }) {
  const cfg = statusConfig(status);
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
      style={{ backgroundColor: cfg.bg, color: cfg.text }}
    >
      {cfg.dot && <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: cfg.text }} />}
      {status === 'Converted' && <CheckCircle2 size={12} />}
      {status === 'Lost' && <XCircle size={12} />}
      {status}
    </span>
  );
}

function DpsBadge({ dps }: { dps: number }) {
  const tier = getTierFromDps(dps);
  return (
    <span
      className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-semibold font-mono"
      style={{ backgroundColor: tierBg(tier), color: tierColor(tier) }}
    >
      {dps}
    </span>
  );
}

const EXPO_EASE = [0.16, 1, 0.3, 1] as [number, number, number, number];

/* ────────────────────────────────────────────
   Detail Modal
   ──────────────────────────────────────────── */

function LeadDetailModal({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const [noteText, setNoteText] = useState('');
  const [savedNotes, setSavedNotes] = useState(lead.notes.length > 0 ? lead.notes : [
    { text: 'Left voicemail. Will follow up tomorrow.', date: 'Jun 8, 4:00 PM' },
  ]);

  const timelineData = lead.timeline.length > 0 ? lead.timeline : [
    { title: 'Lead Created', desc: 'AI automatically flagged from storm scan', date: 'Jun 8, 2:47 PM', color: '#2563EB' },
    { title: 'Initial Assessment', desc: `DPS score calculated: ${lead.dps} (${lead.tier})`, date: 'Jun 8, 2:48 PM', color: '#E94560' },
    { title: lead.status === 'New' ? 'Status Update' : 'Status Changed', desc: lead.status === 'New' ? 'Awaiting first contact' : `Status changed to '${lead.status}'`, date: 'Jun 8, 3:42 PM', color: '#F59E0B' },
  ];

  const addNote = () => {
    if (!noteText.trim()) return;
    setSavedNotes(prev => [{ text: noteText, date: 'Just now' }, ...prev]);
    setNoteText('');
  };

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-[8px]" onClick={onClose} />

      {/* Panel */}
      <motion.div
        className="relative w-full max-w-[720px] max-h-[90vh] overflow-y-auto rounded-2xl p-8 z-[110]"
        style={{ backgroundColor: 'rgba(10,15,28,0.95)', border: '1px solid rgba(148,163,184,0.16)' }}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.4, ease: EXPO_EASE }}
      >
        {/* Close */}
        <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-[#1E293B] transition-colors">
          <X size={18} className="text-[#94A3B8]" />
        </button>

        {/* Lead ID */}
        <p className="text-xs text-[#64748B] font-mono mb-1">{lead.id}</p>
        <h2 className="text-xl font-bold text-[#F1F5F9] mb-4">{lead.address}</h2>

        {/* Stat pills */}
        <motion.div
          className="flex flex-wrap gap-2 mb-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4, ease: EXPO_EASE }}
        >
          <DpsBadge dps={lead.dps} />
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: tierBg(lead.tier), color: tierColor(lead.tier) }}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: tierColor(lead.tier) }} />
            {lead.tier}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[rgba(148,163,184,0.1)] text-[#94A3B8]">
            <Calendar size={12} /> {lead.roofAge}yr
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[rgba(148,163,184,0.1)] text-[#94A3B8]">
            <Hammer size={12} /> {lead.material}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[rgba(16,185,129,0.1)] text-[#10B981] font-mono">
            <DollarSign size={12} /> ${lead.revenue.toLocaleString()}
          </span>
          <StatusBadge status={lead.status} />
        </motion.div>

        {/* DPS Analysis */}
        <motion.div
          className="mb-6 p-4 rounded-xl"
          style={{ background: 'rgba(37,99,235,0.08)', border: '1px solid rgba(37,99,235,0.2)' }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4, ease: EXPO_EASE }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Brain size={16} className="text-[#A78BFA]" />
            <h3 className="text-sm font-semibold text-[#F1F5F9]">AI Damage Assessment</h3>
          </div>
          <div className="flex items-center gap-6 mb-3">
            <div className="text-center">
              <p className="text-4xl font-bold font-mono" style={{ color: tierColor(lead.tier), textShadow: `0 0 20px ${tierColor(lead.tier)}40` }}>{lead.dps}</p>
              <p className="text-xs text-[#64748B]">DPS Score</p>
            </div>
            <div className="flex-1 space-y-2">
              <div>
                <div className="flex justify-between text-xs mb-0.5"><span className="text-[#94A3B8]">Hail</span><span className="text-[#F1F5F9] font-mono">{lead.hailDmg}%</span></div>
                <div className="h-1.5 rounded-full bg-[#1E293B] overflow-hidden"><div className="h-full rounded-full bg-[#DC2626]" style={{ width: `${lead.hailDmg}%` }} /></div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-0.5"><span className="text-[#94A3B8]">Wind</span><span className="text-[#F1F5F9] font-mono">{lead.windDmg}%</span></div>
                <div className="h-1.5 rounded-full bg-[#1E293B] overflow-hidden"><div className="h-full rounded-full bg-[#F59E0B]" style={{ width: `${lead.windDmg}%` }} /></div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-0.5"><span className="text-[#94A3B8]">Age</span><span className="text-[#F1F5F9] font-mono">{lead.ageDmg}%</span></div>
                <div className="h-1.5 rounded-full bg-[#1E293B] overflow-hidden"><div className="h-full rounded-full bg-[#6B7280]" style={{ width: `${lead.ageDmg}%` }} /></div>
              </div>
            </div>
          </div>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            High probability of hail impact damage based on recent storm data. {lead.material} shingles show typical vulnerability at {lead.roofAge} years. Recommend full inspection.
          </p>
        </motion.div>

        {/* Property + Contact */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.4, ease: EXPO_EASE }}
          >
            <h3 className="text-sm font-semibold text-[#F1F5F9] mb-2 flex items-center gap-2">
              <MapPin size={14} className="text-[#3B82F6]" /> Property Details
            </h3>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between"><span className="text-[#64748B]">Type</span><span className="text-[#F1F5F9]">{lead.propertyType}</span></div>
              <div className="flex justify-between"><span className="text-[#64748B]">Year Built</span><span className="text-[#F1F5F9]">{lead.yearBuilt}</span></div>
              <div className="flex justify-between"><span className="text-[#64748B]">Square Footage</span><span className="text-[#F1F5F9]">{lead.squareFootage.toLocaleString()} sq ft</span></div>
              <div className="flex justify-between"><span className="text-[#64748B]">Roof Type</span><span className="text-[#F1F5F9]">{lead.roofType}</span></div>
              <div className="flex justify-between"><span className="text-[#64748B]">Pitch</span><span className="text-[#F1F5F9]">{lead.roofPitch}</span></div>
              <div className="flex justify-between"><span className="text-[#64748B]">HOA</span><span className="text-[#F1F5F9]">{lead.hoa}</span></div>
              <div className="flex justify-between"><span className="text-[#64748B]">Insurance</span><span className="text-[#F1F5F9]">{lead.insurance}</span></div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4, ease: EXPO_EASE }}
          >
            <h3 className="text-sm font-semibold text-[#F1F5F9] mb-2 flex items-center gap-2">
              <Phone size={14} className="text-[#3B82F6]" /> Homeowner Contact
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center"><span className="text-[#64748B]">Owner</span><span className="text-[#F1F5F9] font-medium">{lead.owner}</span></div>
              <div className="flex justify-between items-center">
                <span className="text-[#64748B]">Phone</span>
                <div className="flex items-center gap-1">
                  <span className="text-[#F1F5F9] font-mono">{lead.phone}</span>
                  <button className="p-1 rounded hover:bg-[#1E293B] text-[#3B82F6]"><Phone size={12} /></button>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#64748B]">Email</span>
                <div className="flex items-center gap-1">
                  <span className="text-[#F1F5F9]">{lead.email}</span>
                  <button className="p-1 rounded hover:bg-[#1E293B] text-[#3B82F6]"><Mail size={12} /></button>
                </div>
              </div>
              <div className="flex justify-between"><span className="text-[#64748B]">Preferred</span><span className="text-[#F1F5F9]">Phone (evenings)</span></div>
              <div className="flex justify-between"><span className="text-[#64748B]">Assigned To</span><span className="text-[#F1F5F9]">{lead.assignedTo}</span></div>
            </div>
          </motion.div>
        </div>

        {/* Activity Timeline */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4, ease: EXPO_EASE }}
        >
          <h3 className="text-sm font-semibold text-[#F1F5F9] mb-3 flex items-center gap-2">
            <Clock size={14} className="text-[#3B82F6]" /> Activity Timeline
          </h3>
          <div className="relative pl-4">
            {timelineData.map((item, i) => (
              <motion.div
                key={i}
                className="relative pb-4 last:pb-0"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.1, duration: 0.3 }}
              >
                {/* connector */}
                {i < timelineData.length - 1 && (
                  <div className="absolute left-[5px] top-3 w-px h-full bg-[#64748B] opacity-30" />
                )}
                <div className="flex items-start gap-3">
                  <div className="w-3 h-3 rounded-full mt-0.5 flex-shrink-0 ring-2" style={{ backgroundColor: item.color, outline: `2px solid ${item.color}40`, outlineOffset: '1px' }} />
                  <div>
                    <p className="text-xs font-medium text-[#F1F5F9]">{item.title}</p>
                    <p className="text-[11px] text-[#94A3B8]">{item.desc}</p>
                    <p className="text-[11px] text-[#64748B]">{item.date}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Notes */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4, ease: EXPO_EASE }}
        >
          <h3 className="text-sm font-semibold text-[#F1F5F9] mb-3">Notes</h3>
          <div className="space-y-2 mb-3">
            {savedNotes.map((note, i) => (
              <div key={i} className="p-2.5 rounded-lg glass-light text-xs">
                <p className="text-[#94A3B8] mb-0.5">{note.text}</p>
                <p className="text-[10px] text-[#64748B]">{note.date}</p>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addNote()}
              placeholder="Add a note..."
              className="flex-1 bg-transparent border border-[rgba(148,163,184,0.12)] rounded-lg px-3 py-2 text-xs text-[#F1F5F9] placeholder:text-[#64748B] outline-none focus:border-[#2563EB] transition-colors"
            />
            <button
              onClick={addNote}
              className="px-3 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium transition-colors"
            >
              Save
            </button>
          </div>
        </motion.div>

        {/* Action Footer */}
        <motion.div
          className="flex flex-wrap gap-2 pt-4 border-t border-[rgba(148,163,184,0.08)] sticky bottom-0"
          style={{ backgroundColor: 'rgba(10,15,28,0.95)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.4 }}
        >
          <button className="px-3 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium transition-colors">
            Edit Lead
          </button>
          <button className="px-3 py-2 rounded-lg bg-[rgba(16,185,129,0.15)] hover:bg-[rgba(16,185,129,0.25)] text-[#10B981] text-xs font-medium transition-colors flex items-center gap-1.5">
            <CheckCircle2 size={14} /> Convert to Job
          </button>
          <button className="px-3 py-2 rounded-lg glass-light hover:bg-[#1E293B] text-[#F1F5F9] text-xs font-medium transition-colors flex items-center gap-1.5">
            <Phone size={14} /> Log Call
          </button>
          <button className="px-3 py-2 rounded-lg glass-light hover:bg-[#1E293B] text-[#F1F5F9] text-xs font-medium transition-colors flex items-center gap-1.5">
            <Mail size={14} /> Send Email
          </button>
          <button className="px-3 py-2 rounded-lg glass-light hover:bg-[#1E293B] text-[#F1F5F9] text-xs font-medium transition-colors flex items-center gap-1.5">
            <MapPin size={14} /> View on Map
          </button>
          <button
            className="ml-auto px-3 py-2 rounded-lg hover:bg-[rgba(233,69,96,0.1)] text-[#64748B] hover:text-[#E94560] text-xs font-medium transition-colors flex items-center gap-1.5"
            onClick={onClose}
          >
            <Trash2 size={14} /> Delete Lead
          </button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/* ────────────────────────────────────────────
   Main Component
   ──────────────────────────────────────────── */

export default function LeadManager() {
  /* state */
  const [view, setView] = useState<'table' | 'card'>('table');
  const [search, setSearch] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('');
  const [sortDir, setSortDir] = useState<SortDir>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [detailLead, setDetailLead] = useState<Lead | null>(null);
  const [statusFilter, setStatusFilter] = useState<Set<LeadStatus>>(new Set(['New', 'Contacted', 'Qualified', 'Proposal', 'Converted', 'Lost']));
  const [tierFilter, setTierFilter] = useState<Set<RiskTier>>(new Set(['Critical', 'High', 'Moderate', 'Low', 'Minimal']));
  const [revMin, setRevMin] = useState('');
  const [revMax, setRevMax] = useState('');

  /* derived */
  const filtered = useMemo(() => {
    let data = LEADS.filter(l => {
      if (search) {
        const q = search.toLowerCase();
        const match = l.address.toLowerCase().includes(q) || l.owner.toLowerCase().includes(q) || l.id.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (!statusFilter.has(l.status)) return false;
      if (!tierFilter.has(l.tier)) return false;
      if (revMin && l.revenue < Number(revMin)) return false;
      if (revMax && l.revenue > Number(revMax)) return false;
      return true;
    });

    if (sortKey && sortDir) {
      data = [...data].sort((a, b) => {
        const ak = a[sortKey as keyof Lead];
        const bk = b[sortKey as keyof Lead];
        if (typeof ak === 'number' && typeof bk === 'number') {
          return sortDir === 'asc' ? ak - bk : bk - ak;
        }
        const as = String(ak).toLowerCase();
        const bs = String(bk).toLowerCase();
        return sortDir === 'asc' ? as.localeCompare(bs) : bs.localeCompare(as);
      });
    }
    return data;
  }, [search, sortKey, sortDir, statusFilter, tierFilter, revMin, revMax]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  /* helpers */
  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      if (sortDir === 'asc') setSortDir('desc');
      else if (sortDir === 'desc') { setSortKey(''); setSortDir(null); }
      else setSortDir('asc');
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  }

  function SortIcon({ col }: { col: SortKey }) {
    if (sortKey !== col || !sortDir) return <ChevronsUpDown size={12} className="text-[#64748B] opacity-50" />;
    return sortDir === 'asc' ? <ChevronUp size={12} className="text-[#3B82F6]" /> : <ChevronDown size={12} className="text-[#3B82F6]" />;
  }

  function SortHeader({ col, children, className }: { col: SortKey; children: ReactNode; className?: string }) {
    return (
      <th
        onClick={() => toggleSort(col)}
        className={cn('cursor-pointer select-none hover:text-[#F1F5F9] transition-colors', className)}
      >
        <div className="flex items-center gap-1">
          {children}
          <SortIcon col={col} />
        </div>
      </th>
    );
  }

  const allSelected = paginated.length > 0 && paginated.every(l => selected.has(l.id));
  const someSelected = paginated.some(l => selected.has(l.id)) && !allSelected;

  /* ── render ── */
  return (
    <motion.div
      className="space-y-6 pb-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* ── Page Header + Pipeline ── */}
      <div className="gradient-network px-8 pt-6 pb-4">
        <motion.div
          className="flex items-center gap-3 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EXPO_EASE }}
        >
          <Users size={28} className="text-[#3B82F6]" />
          <div>
            <h1 className="text-2xl font-bold text-[#F1F5F9] tracking-tight">Lead Manager</h1>
            <p className="text-sm text-[#94A3B8]">Track, manage, and convert your roofing leads</p>
          </div>
        </motion.div>

        {/* Pipeline Funnel */}
        <div className="flex items-center gap-3 flex-wrap">
          {STAGES.map((stage, i) => {
            const pct = ((stage.count / 1283) * 100).toFixed(1);
            return (
              <motion.div
                key={stage.key}
                className="flex items-center gap-3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.1, duration: 0.5, ease: EXPO_EASE }}
              >
                <button
                  className={cn(
                    'glass-light rounded-lg px-4 py-2.5 text-left hover:border-[rgba(148,163,184,0.2)] transition-all duration-150 min-w-[100px]',
                    statusFilter.has(stage.key) ? '' : 'opacity-40'
                  )}
                  onClick={() => {
                    setStatusFilter(prev => {
                      const next = new Set(prev);
                      if (next.has(stage.key)) {
                        if (next.size > 1) next.delete(stage.key);
                      } else next.add(stage.key);
                      return next;
                    });
                    setPage(1);
                  }}
                >
                  <p className="overline text-[#64748B] mb-1">{stage.label}</p>
                  <p className="text-xl font-bold font-mono text-[#F1F5F9] data-numeral" style={{ textShadow: '0 0 20px rgba(37,99,235,0.3)' }}>
                    {stage.count}
                  </p>
                  <div className="h-1 rounded-full bg-[#1E293B] overflow-hidden mt-1">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: stage.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ delay: 0.5 + i * 0.1, duration: 0.6, ease: EXPO_EASE }}
                    />
                  </div>
                </button>
                {i < STAGES.length - 1 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 + i * 0.1, duration: 0.2 }}
                  >
                    <ArrowRight size={16} className="text-[#64748B]" />
                  </motion.div>
                )}
              </motion.div>
            );
          })}
          <motion.p
            className="text-xs text-[#64748B] ml-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.4 }}
          >
            1,283 Total Leads
          </motion.p>
        </div>
      </div>

      {/* ── Toolbar + Table / Card View ── */}
      <div className="px-8 space-y-4">
        {/* Glass Card wrapper */}
        <div className="glass-medium rounded-xl border border-[rgba(148,163,184,0.12)] overflow-hidden">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-[rgba(148,163,184,0.08)]">
            {/* Left */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={allSelected}
                ref={el => { if (el) el.indeterminate = someSelected; }}
                onChange={() => {
                  if (allSelected) {
                    const next = new Set(selected);
                    paginated.forEach(l => next.delete(l.id));
                    setSelected(next);
                  } else {
                    const next = new Set(selected);
                    paginated.forEach(l => next.add(l.id));
                    setSelected(next);
                  }
                }}
                className="w-4 h-4 rounded border-[#64748B] accent-[#2563EB]"
              />
              <AnimatePresence>
                {selected.size > 0 && (
                  <motion.div
                    className="flex items-center gap-2 text-xs"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <span className="text-[#3B82F6] font-medium">{selected.size} selected</span>
                    <button className="px-2 py-1 rounded bg-[rgba(37,99,235,0.15)] text-[#3B82F6] hover:bg-[rgba(37,99,235,0.25)] transition-colors text-[11px] font-medium">
                      Change Status
                    </button>
                    <button className="p-1.5 rounded hover:bg-[#1E293B] text-[#94A3B8] hover:text-[#E94560] transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Center: Search */}
            <div className="flex-1 max-w-xs">
              <div className="glass-light flex items-center gap-2 px-3 py-2 rounded-lg border border-[rgba(148,163,184,0.08)]">
                <Search size={14} className="text-[#64748B]" />
                <input
                  type="text"
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1); }}
                  placeholder="Search by address, name, or ID..."
                  className="bg-transparent border-none outline-none text-xs text-[#F1F5F9] placeholder:text-[#64748B] w-full"
                />
                {search && (
                  <button onClick={() => setSearch('')} className="text-[#64748B] hover:text-[#F1F5F9]">
                    <X size={12} />
                  </button>
                )}
              </div>
            </div>

            {/* Right */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFilterOpen(!filterOpen)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors',
                  filterOpen
                    ? 'bg-[rgba(37,99,235,0.15)] border-[rgba(37,99,235,0.3)] text-[#3B82F6]'
                    : 'border-[rgba(148,163,184,0.2)] text-[#94A3B8] hover:bg-[#1E293B] hover:text-[#F1F5F9]'
                )}
              >
                <Filter size={14} /> Filters
              </button>
              <div className="flex items-center rounded-lg border border-[rgba(148,163,184,0.2)] overflow-hidden">
                <button
                  onClick={() => setView('table')}
                  className={cn('p-2 transition-colors', view === 'table' ? 'bg-[rgba(37,99,235,0.15)] text-[#3B82F6]' : 'text-[#94A3B8] hover:text-[#F1F5F9]')}
                >
                  <List size={14} />
                </button>
                <button
                  onClick={() => setView('card')}
                  className={cn('p-2 transition-colors', view === 'card' ? 'bg-[rgba(37,99,235,0.15)] text-[#3B82F6]' : 'text-[#94A3B8] hover:text-[#F1F5F9]')}
                >
                  <LayoutGrid size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Filter Panel */}
          <AnimatePresence>
            {filterOpen && (
              <motion.div
                className="px-5 py-4 border-b border-[rgba(148,163,184,0.08)]"
                style={{ backgroundColor: '#1A2235' }}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex flex-wrap gap-6">
                  {/* DPS Tier */}
                  <div>
                    <p className="overline text-[#64748B] mb-2">DPS Tier</p>
                    <div className="flex gap-1.5 flex-wrap">
                      {(['Critical', 'High', 'Moderate', 'Low', 'Minimal'] as RiskTier[]).map(t => (
                        <button
                          key={t}
                          onClick={() => {
                            setTierFilter(prev => {
                              const next = new Set(prev);
                              if (next.has(t)) { if (next.size > 1) next.delete(t); }
                              else next.add(t);
                              return next;
                            });
                            setPage(1);
                          }}
                          className={cn(
                            'px-2.5 py-1 rounded-full text-[11px] font-medium transition-all duration-150',
                            tierFilter.has(t)
                              ? 'ring-1'
                              : 'opacity-40'
                          )}
                          style={{
                            backgroundColor: tierFilter.has(t) ? tierBg(t) : 'rgba(107,114,128,0.1)',
                            color: tierFilter.has(t) ? tierColor(t) : '#64748B',
                            boxShadow: tierFilter.has(t) ? `0 0 8px ${tierColor(t)}30` : 'none',
                          }}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Status */}
                  <div>
                    <p className="overline text-[#64748B] mb-2">Status</p>
                    <div className="flex gap-1.5 flex-wrap">
                      {(['New', 'Contacted', 'Qualified', 'Proposal', 'Converted', 'Lost'] as LeadStatus[]).map(s => {
                        const cfg = statusConfig(s);
                        return (
                          <button
                            key={s}
                            onClick={() => {
                              setStatusFilter(prev => {
                                const next = new Set(prev);
                                if (next.has(s)) { if (next.size > 1) next.delete(s); }
                                else next.add(s);
                                return next;
                              });
                              setPage(1);
                            }}
                            className={cn(
                              'px-2.5 py-1 rounded-full text-[11px] font-medium transition-all duration-150',
                              statusFilter.has(s) ? '' : 'opacity-40'
                            )}
                            style={{
                              backgroundColor: statusFilter.has(s) ? cfg.bg : 'rgba(107,114,128,0.1)',
                              color: statusFilter.has(s) ? cfg.text : '#64748B',
                            }}
                          >
                            {s}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Revenue Range */}
                  <div>
                    <p className="overline text-[#64748B] mb-2">Revenue Range</p>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={revMin}
                        onChange={e => setRevMin(e.target.value)}
                        placeholder="Min $"
                        className="w-20 bg-transparent border border-[rgba(148,163,184,0.12)] rounded-lg px-2.5 py-1.5 text-xs text-[#F1F5F9] placeholder:text-[#64748B] outline-none focus:border-[#2563EB]"
                      />
                      <span className="text-[#64748B]">-</span>
                      <input
                        type="number"
                        value={revMax}
                        onChange={e => setRevMax(e.target.value)}
                        placeholder="Max $"
                        className="w-20 bg-transparent border border-[rgba(148,163,184,0.12)] rounded-lg px-2.5 py-1.5 text-xs text-[#F1F5F9] placeholder:text-[#64748B] outline-none focus:border-[#2563EB]"
                      />
                    </div>
                  </div>

                  {/* Quick ranges */}
                  <div className="flex items-end">
                    <div className="flex gap-1.5">
                      {['<$5K', '$5K-$15K', '$15K-$25K', '$25K+'].map(r => (
                        <button
                          key={r}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[rgba(148,163,184,0.06)] text-[#94A3B8] hover:bg-[#1E293B] hover:text-[#F1F5F9] transition-colors"
                          onClick={() => {
                            if (r === '<$5K') { setRevMin(''); setRevMax('5000'); }
                            else if (r === '$5K-$15K') { setRevMin('5000'); setRevMax('15000'); }
                            else if (r === '$15K-$25K') { setRevMin('15000'); setRevMax('25000'); }
                            else { setRevMin('25000'); setRevMax(''); }
                            setPage(1);
                          }}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Table View ── */}
          <AnimatePresence mode="wait">
            {view === 'table' ? (
              <motion.div
                key="table"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-[#64748B]" style={{ backgroundColor: '#1A2235' }}>
                        <th className="px-4 py-3 w-10">
                          <input
                            type="checkbox"
                            checked={allSelected}
                            ref={el => { if (el) el.indeterminate = someSelected; }}
                            onChange={() => {
                              if (allSelected) {
                                const next = new Set(selected);
                                paginated.forEach(l => next.delete(l.id));
                                setSelected(next);
                              } else {
                                const next = new Set(selected);
                                paginated.forEach(l => next.add(l.id));
                                setSelected(next);
                              }
                            }}
                            className="w-4 h-4 rounded accent-[#2563EB]"
                          />
                        </th>
                        <SortHeader col="id" className="px-4 py-3 text-left font-medium overline">Lead ID</SortHeader>
                        <SortHeader col="address" className="px-4 py-3 text-left font-medium overline">Address</SortHeader>
                        <SortHeader col="owner" className="px-4 py-3 text-left font-medium overline">Owner</SortHeader>
                        <SortHeader col="dps" className="px-4 py-3 text-left font-medium overline">DPS</SortHeader>
                        <SortHeader col="tier" className="px-4 py-3 text-left font-medium overline">Tier</SortHeader>
                        <SortHeader col="roofAge" className="px-4 py-3 text-left font-medium overline">Roof Age</SortHeader>
                        <SortHeader col="material" className="px-4 py-3 text-left font-medium overline">Material</SortHeader>
                        <SortHeader col="revenue" className="px-4 py-3 text-left font-medium overline">Est. Revenue</SortHeader>
                        <SortHeader col="status" className="px-4 py-3 text-left font-medium overline">Status</SortHeader>
                        <SortHeader col="assignedTo" className="px-4 py-3 text-left font-medium overline">Assigned</SortHeader>
                        <SortHeader col="lastActivity" className="px-4 py-3 text-left font-medium overline">Last Activity</SortHeader>
                        <th className="px-4 py-3 text-left font-medium overline">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginated.map((lead, i) => {
                        const isSelected = selected.has(lead.id);
                        return (
                          <motion.tr
                            key={lead.id}
                            className={cn(
                              'border-b border-[rgba(148,163,184,0.06)] transition-colors duration-150',
                              isSelected ? 'bg-[rgba(37,99,235,0.05)] border-l-[3px] border-l-[#2563EB]' : 'hover:bg-[#1E293B]'
                            )}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.04, duration: 0.35, ease: EXPO_EASE }}
                          >
                            <td className="px-4 py-3.5">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {
                                  const next = new Set(selected);
                                  if (next.has(lead.id)) next.delete(lead.id); else next.add(lead.id);
                                  setSelected(next);
                                }}
                                className="w-4 h-4 rounded accent-[#2563EB]"
                              />
                            </td>
                            <td className="px-4 py-3.5 font-mono text-[#64748B] text-[11px]">{lead.id}</td>
                            <td className="px-4 py-3.5 text-[#F1F5F9] font-medium max-w-[200px] truncate" title={lead.address}>{lead.address}</td>
                            <td className="px-4 py-3.5 text-[#F1F5F9]">{lead.owner}</td>
                            <td className="px-4 py-3.5"><DpsBadge dps={lead.dps} /></td>
                            <td className="px-4 py-3.5">
                              <span className="flex items-center gap-1.5 text-[#F1F5F9]" style={{ color: tierColor(lead.tier) }}>
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: tierColor(lead.tier) }} />
                                {lead.tier}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-[#94A3B8]">{lead.roofAge}yr</td>
                            <td className="px-4 py-3.5 text-[#94A3B8]">{lead.material}</td>
                            <td className="px-4 py-3.5 text-[#10B981] font-mono font-medium">${lead.revenue.toLocaleString()}</td>
                            <td className="px-4 py-3.5"><StatusBadge status={lead.status} /></td>
                            <td className="px-4 py-3.5 text-[#94A3B8]">{lead.assignedTo}</td>
                            <td className="px-4 py-3.5 text-[#64748B]">{lead.lastActivity}</td>
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => setDetailLead(lead)}
                                  className="p-1.5 rounded-md hover:bg-[#1E293B] text-[#94A3B8] hover:text-[#3B82F6] transition-colors"
                                >
                                  <Eye size={14} />
                                </button>
                                <button className="p-1.5 rounded-md hover:bg-[#1E293B] text-[#94A3B8] hover:text-[#F59E0B] transition-colors">
                                  <Pencil size={14} />
                                </button>
                                <button className="p-1.5 rounded-md hover:bg-[#1E293B] text-[#94A3B8] hover:text-[#E94560] transition-colors">
                                  <MoreVertical size={14} />
                                </button>
                              </div>
                            </td>
                          </motion.tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            ) : (
              /* ── Card View ── */
              <motion.div
                key="cards"
                className="p-5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {paginated.map((lead, i) => (
                    <motion.div
                      key={lead.id}
                      className="glass-light rounded-xl p-5 border border-[rgba(148,163,184,0.08)] hover:border-[rgba(148,163,184,0.2)] transition-all duration-200 hover:-translate-y-1 cursor-pointer"
                      style={{ borderLeft: `3px solid ${tierColor(lead.tier)}` }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06, duration: 0.4, ease: EXPO_EASE }}
                      onClick={() => setDetailLead(lead)}
                    >
                      {/* Header */}
                      <div className="flex items-center justify-between mb-3">
                        <DpsBadge dps={lead.dps} />
                        <StatusBadge status={lead.status} />
                      </div>
                      <p className="text-[10px] text-[#64748B] font-mono mb-1">{lead.id}</p>
                      <h3 className="text-sm font-semibold text-[#F1F5F9] mb-1 truncate">{lead.address}</h3>
                      <p className="text-xs text-[#94A3B8] flex items-center gap-1 mb-3">
                        <User size={12} /> {lead.owner}
                      </p>

                      {/* Detail grid */}
                      <div className="grid grid-cols-2 gap-2 mb-4">
                        <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                          <Calendar size={12} /> {lead.roofAge}yr
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                          <Hammer size={12} /> {lead.material}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                          <FileText size={12} /> {lead.claims} claims
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-[#10B981] font-mono font-medium">
                          <DollarSign size={12} /> ${lead.revenue.toLocaleString()}
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-3 border-t border-[rgba(148,163,184,0.08)]">
                        <span className="text-[10px] text-[#64748B]">{lead.lastActivity}</span>
                        <div className="flex items-center gap-1">
                          <button onClick={e => { e.stopPropagation(); setDetailLead(lead); }} className="p-1.5 rounded-md hover:bg-[#1E293B] text-[#94A3B8] hover:text-[#3B82F6] transition-colors">
                            <Eye size={14} />
                          </button>
                          <button onClick={e => e.stopPropagation()} className="p-1.5 rounded-md hover:bg-[#1E293B] text-[#94A3B8] hover:text-[#F59E0B] transition-colors">
                            <Pencil size={14} />
                          </button>
                          <button onClick={e => e.stopPropagation()} className="p-1.5 rounded-md hover:bg-[#1E293B] text-[#94A3B8] hover:text-[#E94560] transition-colors">
                            <MoreVertical size={14} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-[rgba(148,163,184,0.08)]">
            <div className="flex items-center gap-3">
              <select
                value={perPage}
                onChange={e => { setPerPage(Number(e.target.value)); setPage(1); }}
                className="bg-transparent border border-[rgba(148,163,184,0.12)] rounded-lg px-2.5 py-1.5 text-xs text-[#F1F5F9] outline-none focus:border-[#2563EB]"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
              <span className="text-xs text-[#64748B]">
                Showing {(page - 1) * perPage + 1}-{Math.min(page * perPage, filtered.length)} of {filtered.length} leads
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(1)}
                disabled={page === 1}
                className="p-1.5 rounded-lg hover:bg-[#1E293B] text-[#94A3B8] disabled:opacity-30 transition-colors"
              >
                <ChevronsLeft size={14} />
              </button>
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg hover:bg-[#1E293B] text-[#94A3B8] disabled:opacity-30 transition-colors"
              >
                <ChevronLeft size={14} />
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let num: number;
                if (totalPages <= 5) num = i + 1;
                else if (page <= 3) num = i + 1;
                else if (page >= totalPages - 2) num = totalPages - 4 + i;
                else num = page - 2 + i;
                return (
                  <button
                    key={num}
                    onClick={() => setPage(num)}
                    className={cn(
                      'w-7 h-7 rounded-lg text-xs font-medium transition-colors',
                      page === num ? 'bg-[#2563EB] text-white' : 'text-[#94A3B8] hover:bg-[#1E293B]'
                    )}
                  >
                    {num}
                  </button>
                );
              })}
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-1.5 rounded-lg hover:bg-[#1E293B] text-[#94A3B8] disabled:opacity-30 transition-colors"
              >
                <ChevronRight size={14} />
              </button>
              <button
                onClick={() => setPage(totalPages)}
                disabled={page === totalPages}
                className="p-1.5 rounded-lg hover:bg-[#1E293B] text-[#94A3B8] disabled:opacity-30 transition-colors"
              >
                <ChevronsRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Detail Modal ── */}
      <AnimatePresence>
        {detailLead && (
          <LeadDetailModal lead={detailLead} onClose={() => setDetailLead(null)} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

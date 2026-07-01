import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type ScenarioKey = "curb" | "exterior" | "structural";

type Lead = {
  address: string;
  city: string;
  segment: string;
  score: number;
  confidence: number;
  value: number;
  roi: number;
  upliftLow: number;
  upliftHigh: number;
  freshness: string;
  signals: string[];
};

const leads: Lead[] = [
  {
    address: "4821 Preston Hollow Dr",
    city: "Dallas, TX",
    segment: "High equity exterior refresh",
    score: 96,
    confidence: 88,
    value: 18400,
    roi: 82,
    upliftLow: 24000,
    upliftHigh: 38500,
    freshness: "Street view 19d, ACS 2024, 7 comps",
    signals: ["Aged garage door", "High curb-appeal delta", "Owner occupied 9y"],
  },
  {
    address: "1203 Westlake Ave",
    city: "Plano, TX",
    segment: "Garage door replacement",
    score: 91,
    confidence: 76,
    value: 12200,
    roi: 94,
    upliftLow: 16500,
    upliftHigh: 30100,
    freshness: "Street view 43d, ACS 2024, 4 comps",
    signals: ["Panel deformation", "Neighborhood remodel velocity", "Permit friction low"],
  },
  {
    address: "7730 Ridgecrest Blvd",
    city: "Richardson, TX",
    segment: "Roof plus fascia triage",
    score: 87,
    confidence: 69,
    value: 14800,
    roi: 68,
    upliftLow: 13400,
    upliftHigh: 28600,
    freshness: "Aerial 12d, hail swath 6d, 3 comps",
    signals: ["Roof age risk", "Storm overlap", "Sparse recent comps"],
  },
  {
    address: "5550 Oak Cliff Terr",
    city: "Dallas, TX",
    segment: "Investor resale packet",
    score: 84,
    confidence: 81,
    value: 11300,
    roi: 77,
    upliftLow: 14100,
    upliftHigh: 24700,
    freshness: "Street view 8d, ACS 2024, 9 comps",
    signals: ["Vacancy indicator", "Exterior paint decay", "Buyer demand rising"],
  },
];

const scenarios: Record<
  ScenarioKey,
  {
    label: string;
    short: string;
    cost: number;
    roi: number;
    payback: string;
    timeline: string;
    confidence: number;
    color: string;
    stages: string[];
  }
> = {
  curb: {
    label: "Low-Cost Curb Appeal",
    short: "Curb",
    cost: 7400,
    roi: 93,
    payback: "4-7 mo",
    timeline: "10 days",
    confidence: 86,
    color: "#43d9ff",
    stages: ["Garage door skin", "Paint correction", "Lighting refresh"],
  },
  exterior: {
    label: "Full Exterior Refresh",
    short: "Exterior",
    cost: 18600,
    roi: 80,
    payback: "8-13 mo",
    timeline: "24 days",
    confidence: 78,
    color: "#7ddf64",
    stages: ["Garage door", "Siding accents", "Windows and trim"],
  },
  structural: {
    label: "High-Impact Structural",
    short: "Structural",
    cost: 31200,
    roi: 66,
    payback: "14-22 mo",
    timeline: "42 days",
    confidence: 64,
    color: "#ffbd4a",
    stages: ["Roof system", "Fascia repair", "Envelope resilience"],
  },
};

const valuationSeries = [
  { month: "Jan", base: 16.2, low: 13.4, high: 21.1 },
  { month: "Feb", base: 17.8, low: 14.3, high: 23.2 },
  { month: "Mar", base: 19.5, low: 15.7, high: 26.1 },
  { month: "Apr", base: 22.4, low: 18.2, high: 30.2 },
  { month: "May", base: 26.7, low: 21.6, high: 35.4 },
  { month: "Jun", base: 31.8, low: 25.9, high: 42.6 },
];

const channelMix = [
  { name: "Direct Mail", value: 42 },
  { name: "Geo Ads", value: 31 },
  { name: "Agent Call", value: 24 },
  { name: "Partner API", value: 38 },
];

const pipeline = [
  { name: "Geofence scan", status: "Complete", detail: "1,248 parcels scored inside target bands" },
  { name: "Vision inference", status: "Running", detail: "Segmentation, homography, and decay detection" },
  { name: "Knowledge layer", status: "Running", detail: "ACS, assessor, incentives, comps, weather" },
  { name: "Decision engine", status: "Queued", detail: "Rules, ROI intervals, confidence weighting" },
  { name: "Marketing pack", status: "Queued", detail: "Personalized offer, render, one-pager, CTA" },
];

const evidence = [
  { source: "ACS 2024 5-year", role: "demographic weighting", confidence: "High" },
  { source: "County assessor extract", role: "ownership and assessed value", confidence: "Medium" },
  { source: "MLS/transactional adapter", role: "comp delta and resale velocity", confidence: "Medium" },
  { source: "Street-level imagery", role: "feature condition and render mask", confidence: "Medium" },
  { source: "Rules repository v0.7", role: "permit, claim, incentive constraints", confidence: "High" },
];

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function StatusPill({ status }: { status: string }) {
  const tone =
    status === "Complete"
      ? "bg-emerald-400/15 text-emerald-200 border-emerald-300/30"
      : status === "Running"
        ? "bg-cyan-400/15 text-cyan-200 border-cyan-300/30"
        : "bg-white/8 text-slate-300 border-white/15";

  return <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${tone}`}>{status}</span>;
}

function MetricCard({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string;
  hint: string;
  accent: string;
}) {
  return (
    <section className="atlas-panel p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">{label}</span>
        <span className="h-2 w-2 rounded-full" style={{ background: accent, boxShadow: `0 0 18px ${accent}` }} />
      </div>
      <div className="text-2xl font-black text-white">{value}</div>
      <p className="mt-2 text-xs leading-5 text-slate-400">{hint}</p>
    </section>
  );
}

function PropertySketch({ scenario }: { scenario: ScenarioKey }) {
  const active = scenarios[scenario];

  return (
    <div className="blueprint-stage">
      <div className="scanline" />
      <div className="absolute left-5 top-5 rounded-full border border-cyan-300/30 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-cyan-100">
        AR render node
      </div>
      <div className="house-wrap">
        <svg viewBox="0 0 680 430" className="h-full w-full" role="img" aria-label="Blueprint style exterior rendering">
          <defs>
            <linearGradient id="roof" x1="0" x2="1">
              <stop offset="0" stopColor="#1f3d53" />
              <stop offset="1" stopColor="#0d1b2a" />
            </linearGradient>
            <linearGradient id="glow" x1="0" x2="1">
              <stop offset="0" stopColor={active.color} stopOpacity="0.2" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d="M88 211 L340 76 L594 211" fill="none" stroke="#8de9ff" strokeWidth="3" />
          <path d="M128 214 L340 104 L552 214 L552 350 L128 350 Z" fill="rgba(7,20,35,.82)" stroke="#58dfff" strokeWidth="2" />
          <path d="M82 214 L340 76 L598 214 L560 226 L340 112 L120 226 Z" fill="url(#roof)" stroke="#c7f7ff" strokeOpacity=".65" />
          <rect x="171" y="242" width="120" height="108" fill="rgba(67,217,255,.08)" stroke="#43d9ff" />
          <rect x="389" y="238" width="140" height="112" fill="url(#glow)" stroke={active.color} strokeWidth="3" />
          <path d="M402 257 H516 M402 277 H516 M402 297 H516 M402 317 H516" stroke={active.color} strokeOpacity=".9" />
          <path d="M199 263 H263 M199 286 H263 M199 309 H263" stroke="#8de9ff" strokeOpacity=".58" />
          <circle cx="459" cy="294" r="74" fill="none" stroke={active.color} strokeDasharray="6 8" opacity=".62" />
          <path d="M459 220 V176 M459 368 V396 M385 294 H337 M533 294 H587" stroke={active.color} strokeDasharray="4 7" />
          <text x="397" y="218" fill={active.color} fontSize="14" fontFamily="JetBrains Mono, monospace">
            {active.label}
          </text>
          <text x="390" y="388" fill="#aeefff" fontSize="12" fontFamily="JetBrains Mono, monospace">
            mask confidence {active.confidence}% | homography locked
          </text>
        </svg>
      </div>
    </div>
  );
}

export default function App() {
  const [scenario, setScenario] = useState<ScenarioKey>("curb");
  const [selectedLead, setSelectedLead] = useState(leads[0]);
  const selectedScenario = scenarios[scenario];

  useEffect(() => {
    document.title = "VIVELLA ATLAS Prospector";
  }, []);

  const weightedConfidence = useMemo(() => {
    return Math.round((selectedLead.confidence * 0.55 + selectedScenario.confidence * 0.45) * 10) / 10;
  }, [selectedLead.confidence, selectedScenario.confidence]);

  const upliftMid = Math.round((selectedLead.upliftLow + selectedLead.upliftHigh) / 2);
  const netValue = Math.round(upliftMid - selectedScenario.cost);

  return (
    <main className="min-h-screen overflow-hidden bg-[#05070d] text-slate-100">
      <div className="atlas-grid" />
      <header className="sticky top-0 z-40 border-b border-cyan-200/10 bg-[#05070d]/88 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-4 py-3 lg:px-6">
          <div className="flex items-center gap-3">
            <div className="brand-mark">VA</div>
            <div>
              <div className="text-sm font-black uppercase tracking-[0.32em] text-white">VIVELLA ATLAS</div>
              <div className="text-[11px] uppercase tracking-[0.24em] text-cyan-200/70">Prospector Decision Engine</div>
            </div>
          </div>
          <div className="hidden items-center gap-2 md:flex">
            {["OpenAPI", "AsyncAPI", "Rules v0.7", "Audit live"].map((item) => (
              <span key={item} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-slate-300">
                {item}
              </span>
            ))}
          </div>
          <button className="rounded-md border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-cyan-100 shadow-[0_0_25px_rgba(67,217,255,.16)]">
            Export Brief
          </button>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-5 px-4 py-5 lg:grid-cols-[300px_minmax(0,1fr)_340px] lg:px-6">
        <aside className="space-y-4">
          <section className="atlas-panel p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-black uppercase tracking-[0.22em] text-cyan-100">Target Queue</h2>
              <span className="text-xs text-slate-400">Dallas MSA</span>
            </div>
            <div className="space-y-3">
              {leads.map((lead) => (
                <button
                  key={lead.address}
                  onClick={() => setSelectedLead(lead)}
                  className={`w-full rounded-md border p-3 text-left transition ${
                    selectedLead.address === lead.address
                      ? "border-cyan-300/55 bg-cyan-300/10 shadow-[0_0_28px_rgba(67,217,255,.14)]"
                      : "border-white/10 bg-white/[0.03] hover:border-cyan-300/25"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-white">{lead.address}</div>
                      <div className="mt-1 text-xs text-slate-400">{lead.city}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-lg font-black text-cyan-200">{lead.score}</div>
                      <div className="text-[10px] uppercase tracking-[0.18em] text-slate-500">score</div>
                    </div>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-emerald-300" style={{ width: `${lead.confidence}%` }} />
                  </div>
                  <div className="mt-2 text-[11px] text-slate-400">{lead.segment}</div>
                </button>
              ))}
            </div>
          </section>

          <section className="atlas-panel p-4">
            <h2 className="mb-4 text-sm font-black uppercase tracking-[0.22em] text-cyan-100">Agent Pipeline</h2>
            <div className="space-y-3">
              {pipeline.map((step, index) => (
                <div key={step.name} className="grid grid-cols-[28px_1fr] gap-3">
                  <div className="flex flex-col items-center">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-300/10 font-mono text-xs text-cyan-100">
                      {index + 1}
                    </div>
                    {index < pipeline.length - 1 && <div className="h-full min-h-8 w-px bg-cyan-300/20" />}
                  </div>
                  <div className="pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-semibold text-white">{step.name}</div>
                      <StatusPill status={step.status} />
                    </div>
                    <p className="mt-1 text-xs leading-5 text-slate-400">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>

        <section className="space-y-5">
          <div className="grid gap-4 md:grid-cols-4">
            <MetricCard label="Lead Value" value={formatMoney(selectedLead.value)} hint="Projected job value before incentives." accent="#43d9ff" />
            <MetricCard label="Net Uplift" value={formatMoney(netValue)} hint="Midpoint value delta less scenario cost." accent="#7ddf64" />
            <MetricCard label="ROI Interval" value={`${selectedLead.roi - 9}-${selectedLead.roi + 13}%`} hint="Confidence-aware range, not a single-point claim." accent="#ffbd4a" />
            <MetricCard label="Confidence" value={`${weightedConfidence}%`} hint={weightedConfidence < 72 ? "Low: sparse comps require review." : "Evidence density is decision-ready."} accent="#ff6bcb" />
          </div>

          <section className="atlas-panel overflow-hidden">
            <div className="grid gap-0 2xl:grid-cols-[minmax(0,1.1fr)_380px]">
              <PropertySketch scenario={scenario} />
              <div className="border-t border-white/10 p-5 2xl:border-l 2xl:border-t-0">
                <div className="mb-5">
                  <div className="text-[11px] font-bold uppercase tracking-[0.24em] text-cyan-200/70">Active Recommendation</div>
                  <h1 className="mt-2 text-3xl font-black leading-tight text-white">{selectedScenario.label}</h1>
                  <p className="mt-3 text-sm leading-6 text-slate-400">
                    Prioritizes the cheapest highest-return intervention, then produces an AR render, one-page homeowner brief, and campaign packet with an evidence chain.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-md border border-white/10 bg-white/[0.04] p-3">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Cost</div>
                    <div className="mt-1 font-mono text-lg font-black text-white">{formatMoney(selectedScenario.cost)}</div>
                  </div>
                  <div className="rounded-md border border-white/10 bg-white/[0.04] p-3">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Payback</div>
                    <div className="mt-1 font-mono text-lg font-black text-white">{selectedScenario.payback}</div>
                  </div>
                  <div className="rounded-md border border-white/10 bg-white/[0.04] p-3">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Timeline</div>
                    <div className="mt-1 font-mono text-lg font-black text-white">{selectedScenario.timeline}</div>
                  </div>
                </div>

                <div className="mt-5 space-y-2">
                  {selectedScenario.stages.map((stage) => (
                    <div key={stage} className="flex items-center gap-3 rounded-md border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-slate-300">
                      <span className="h-2 w-2 rounded-full" style={{ background: selectedScenario.color }} />
                      {stage}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="grid gap-5 xl:grid-cols-[1fr_360px]">
            <div className="atlas-panel p-5">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-black uppercase tracking-[0.22em] text-cyan-100">Scenario Planning</h2>
                  <p className="mt-1 text-xs text-slate-400">Toggle packages to re-price pro-forma, render target, and risk.</p>
                </div>
                <div className="flex rounded-md border border-white/10 bg-black/20 p-1">
                  {(Object.keys(scenarios) as ScenarioKey[]).map((key) => (
                    <button
                      key={key}
                      onClick={() => setScenario(key)}
                      aria-label={`Scenario ${scenarios[key].short}`}
                      className={`rounded px-3 py-2 text-xs font-bold transition ${
                        scenario === key ? "bg-cyan-300/15 text-cyan-100" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {scenarios[key].short}
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={valuationSeries}>
                    <defs>
                      <linearGradient id="baseArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={selectedScenario.color} stopOpacity={0.42} />
                        <stop offset="95%" stopColor={selectedScenario.color} stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="rgba(255,255,255,.08)" vertical={false} />
                    <XAxis dataKey="month" stroke="#718096" tickLine={false} axisLine={false} />
                    <YAxis stroke="#718096" tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}k`} />
                    <Tooltip
                      contentStyle={{ background: "#07111f", border: "1px solid rgba(125,223,255,.22)", borderRadius: 8 }}
                      labelStyle={{ color: "#e6fbff" }}
                    />
                    <Area type="monotone" dataKey="high" stroke="rgba(255,255,255,.18)" fill="transparent" strokeDasharray="3 5" />
                    <Area type="monotone" dataKey="low" stroke="rgba(255,255,255,.18)" fill="transparent" strokeDasharray="3 5" />
                    <Area type="monotone" dataKey="base" stroke={selectedScenario.color} strokeWidth={3} fill="url(#baseArea)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="atlas-panel p-5">
              <h2 className="text-sm font-black uppercase tracking-[0.22em] text-cyan-100">Campaign Yield</h2>
              <p className="mt-1 text-xs text-slate-400">Modeled conversion lift by delivery channel.</p>
              <div className="mt-5 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={channelMix} layout="vertical" margin={{ left: 18 }}>
                    <CartesianGrid stroke="rgba(255,255,255,.08)" horizontal={false} />
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="name" width={82} stroke="#94a3b8" tickLine={false} axisLine={false} />
                    <Tooltip
                      cursor={{ fill: "rgba(67,217,255,.05)" }}
                      contentStyle={{ background: "#07111f", border: "1px solid rgba(125,223,255,.22)", borderRadius: 8 }}
                    />
                    <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                      {channelMix.map((entry, index) => (
                        <Cell key={entry.name} fill={["#43d9ff", "#7ddf64", "#ffbd4a", "#ff6bcb"][index]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        </section>

        <aside className="space-y-4">
          <section className="atlas-panel p-4">
            <h2 className="text-sm font-black uppercase tracking-[0.22em] text-cyan-100">Why This Lead</h2>
            <div className="mt-4 space-y-3">
              {selectedLead.signals.map((signal, index) => (
                <div key={signal} className="rounded-md border border-white/10 bg-white/[0.04] p-3">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold text-white">{signal}</div>
                    <div className="font-mono text-xs text-cyan-200">{[42, 34, 24][index]}%</div>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full rounded-full bg-cyan-300" style={{ width: `${[42, 34, 24][index] * 2}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-md border border-amber-300/20 bg-amber-300/10 p-3 text-xs leading-5 text-amber-100">
              {weightedConfidence < 72
                ? "Confidence warning: sparse recent comps in this sector. Route to analyst before automated mail."
                : "Decision-ready: evidence density is strong enough for automated outreach and render generation."}
            </div>
          </section>

          <section className="atlas-panel p-4">
            <h2 className="text-sm font-black uppercase tracking-[0.22em] text-cyan-100">Evidence Chain</h2>
            <div className="mt-4 space-y-3">
              {evidence.map((item) => (
                <div key={item.source} className="rounded-md border border-white/10 bg-black/20 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-white">{item.source}</div>
                      <div className="mt-1 text-xs text-slate-400">{item.role}</div>
                    </div>
                    <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2 py-1 text-[10px] text-emerald-100">
                      {item.confidence}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 border-t border-white/10 pt-4 text-xs leading-5 text-slate-400">
              Data freshness: {selectedLead.freshness}. All recommendation payloads are idempotency-keyed and traceable to source timestamps.
            </div>
          </section>

          <section className="atlas-panel p-4">
            <h2 className="text-sm font-black uppercase tracking-[0.22em] text-cyan-100">Next Action</h2>
            <div className="mt-4 rounded-md border border-cyan-300/20 bg-cyan-300/10 p-4">
              <div className="text-lg font-black text-white">Generate homeowner packet</div>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Includes AR preview, ROI interval, financing CTA, contractor slot, and audit appendix.
              </p>
              <button className="mt-4 w-full rounded-md bg-cyan-200 px-4 py-3 text-sm font-black uppercase tracking-[0.18em] text-slate-950">
                Queue Render
              </button>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}

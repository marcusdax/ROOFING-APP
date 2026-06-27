import { useState } from 'react';
import { cn } from '../App';
import { Card, Button } from '../components/ui';
import { ROOF_PLANES } from '../data/constants';

export default function MeasureTab() {
  const [selPlane, setSelPlane] = useState<typeof ROOF_PLANES[0] | null>(null);
  const [viewMode, setViewMode] = useState<"2D" | "3D" | "Damage">("2D");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
            📐 Measure — AI Roof Intelligence
          </h2>
          <p className="text-slate-400 text-sm mt-1">Satellite-grade measurement · Instant free sketch · One-click certified report</p>
        </div>
        <div className="flex gap-2">
          {["2D", "3D", "Damage"].map(mode => (
            <Button key={mode} variant={viewMode === mode ? "primary" : "secondary"} size="sm" onClick={() => setViewMode(mode as any)}>
              {mode}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8">
          <Card className="h-full">
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-semibold text-slate-200">4821 Preston Hollow Dr, Dallas TX 75225</p>
                  <p className="text-xs text-slate-500">AI Sketch · Nearmap aerial · Generated 02/25/2026</p>
                </div>
              </div>
              <div className="bg-slate-800/50 rounded-xl overflow-hidden">
                <svg viewBox="0 0 580 340" className="w-full">
                  <rect x="0" y="0" width="580" height="340" fill="#0a1628"/>
                  <rect x="40" y="40" width="500" height="260" rx="4" fill="#0d1f3c" stroke="rgba(6,182,212,0.1)" strokeWidth="1"/>
                  {ROOF_PLANES.map((plane, idx) => (
                    <g key={plane.id} onClick={() => setSelPlane(plane)} className="cursor-pointer">
                      <polygon
                        points={[
                          "290,60 60,180 290,210 520,180",
                          "290,210 60,180 80,290 290,290",
                          "290,210 520,180 500,290 290,290",
                          "290,60 60,180 80,130",
                          "290,60 520,180 500,130",
                          "230,100 230,160 290,160 290,100 260,75",
                          "350,100 350,160 410,160 410,100 380,75"
                        ][idx] || "290,60 60,180 290,210 520,180"}
                        fill={selPlane?.id === plane.id ? plane.color.replace("0.3", "0.5") : plane.color}
                        stroke={plane.border}
                        strokeWidth={selPlane?.id === plane.id ? 2.5 : 1.5}
                        className="transition-all hover:opacity-80"
                      />
                    </g>
                  ))}
                  <line x1="290" y1="60" x2="290" y2="210" stroke="#fff" strokeWidth="2" strokeDasharray="6,3" opacity="0.4"/>
                  <line x1="60" y1="180" x2="520" y2="180" stroke="#fff" strokeWidth="1" strokeDasharray="4,4" opacity="0.2"/>
                  {[[120,140],[180,165],[340,150],[420,160],[260,120]].map(([x,y],i) => (
                    <g key={i}>
                      <circle cx={x} cy={y} r="8" fill="rgba(239,68,68,0.2)" stroke="#ef4444" strokeWidth="1.5"/>
                      <text x={x} y={y+4} textAnchor="middle" fontSize="9" fill="#ef4444">✕</text>
                    </g>
                  ))}
                  <text x="290" y="240" textAnchor="middle" fontSize="11" fill="#94a3b8">← 52.3 ft →</text>
                  <text x="35" y="185" textAnchor="middle" fontSize="11" fill="#94a3b8" transform="rotate(-90,35,185)">48.7 ft</text>
                  <text x="545" y="60" fontSize="12" fill="#64748b">N↑</text>
                </svg>
              </div>
              <div className="flex gap-6 mt-4 text-xs">
                {ROOF_PLANES.slice(0, 4).map(p => (
                  <div key={p.id} className="flex items-center gap-2">
                    <span style={{ color: p.border }}>■</span>
                    <span className="text-slate-400">{p.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>

        <div className="col-span-4 space-y-4">
          <Card>
            <div className="p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Roof Summary</div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                {[
                  { label: "Total Area", value: "38.4 SQ" },
                  { label: "Waste Factor", value: "12%" },
                  { label: "Pitch (Avg)", value: "5.8/12" },
                  { label: "Perimeter", value: "210 LF" },
                  { label: "Ridges", value: "82 LF" },
                  { label: "Valleys", value: "34 LF" },
                ].map(stat => (
                  <div key={stat.label} className="bg-slate-800/50 rounded-lg p-3">
                    <div className="text-lg font-bold text-slate-200">{stat.value}</div>
                    <div className="text-xs text-slate-500">{stat.label}</div>
                  </div>
                ))}
              </div>
              <div className="border-t border-slate-700/50 pt-3">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Roof Planes</div>
                {ROOF_PLANES.map(plane => (
                  <div
                    key={plane.id}
                    onClick={() => setSelPlane(plane)}
                    className={cn(
                      "flex justify-between items-center p-2 rounded-lg cursor-pointer transition-colors",
                      selPlane?.id === plane.id ? "bg-slate-700/50" : "hover:bg-slate-800/30"
                    )}
                  >
                    <span className="text-sm text-slate-400 flex items-center gap-2">
                      <span style={{ color: plane.border }}>■</span> {plane.label}
                    </span>
                    <span className="text-sm font-medium text-slate-300">{plane.sqft} sqft · {plane.pitch}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card className="border-amber-500/30">
            <div className="p-4">
              <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-3">AI Damage Analysis</div>
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <span className="text-red-400">🔴</span>
                  <span className="text-slate-300"><span className="text-red-400 font-medium">5 impact zones</span> detected on Front Slope</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-amber-400">🟡</span>
                  <span className="text-slate-300">Granule loss pattern consistent with 2.5&quot; hail</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-green-400">✅</span>
                  <span className="text-slate-300">Recommended scope: <span className="text-green-400 font-medium">Full Replacement</span></span>
                </div>
              </div>
              <Button className="w-full mt-4" variant="primary">Order Certified Report — $65 →</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

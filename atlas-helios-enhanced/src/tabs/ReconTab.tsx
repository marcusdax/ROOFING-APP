import { useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../App';
import { Card, CardHeader, Badge, Button, ProgressBar, DataTable } from '../components/ui';
import { STORMS, LEADS, scoreColor, severityColor } from '../data/constants';

// Map Component
const StormMap = ({ storms, leads, selectedStorm, onStormSelect }: { storms: typeof STORMS; leads: typeof LEADS; selectedStorm: any; onStormSelect: (s: any) => void }) => {
  // Simplified map visualization without Leaflet for standalone use
  return (
    <div className="w-full h-full bg-slate-800/50 rounded-lg relative overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-2">🗺️</div>
          <div className="text-slate-400">Interactive Storm Map</div>
          <div className="text-sm text-slate-500">{storms.length} active storm events</div>
          <div className="text-sm text-slate-500">{leads.length} high-probability leads</div>
        </div>
      </div>
      {/* Storm indicators */}
      {storms.map((storm, i) => (
        <motion.div
          key={storm.id}
          className="absolute cursor-pointer"
          style={{
            left: `${20 + i * 20}%`,
            top: `${30 + (i % 2) * 25}%`,
          }}
          onClick={() => onStormSelect(storm)}
          whileHover={{ scale: 1.1 }}
        >
          <div 
            className="w-16 h-16 rounded-full flex items-center justify-center text-lg animate-pulse"
            style={{ 
              backgroundColor: `${severityColor[storm.severity]}33`,
              border: `2px solid ${severityColor[storm.severity]}`,
              boxShadow: `0 0 20px ${severityColor[storm.severity]}44`
            }}
          >
            {storm.severity === 'critical' ? '🔴' : storm.severity === 'high' ? '🟠' : '🟡'}
          </div>
          <div className="text-xs text-center mt-1 text-slate-400">{storm.name}</div>
        </motion.div>
      ))}
      {/* Lead indicators */}
      {leads.map((lead, i) => (
        <motion.div
          key={lead.id}
          className="absolute"
          style={{
            left: `${15 + (i * 12) % 70}%`,
            top: `${60 + (i * 8) % 25}%`,
          }}
        >
          <div 
            className="w-3 h-3 rounded-full"
            style={{ 
              backgroundColor: scoreColor(lead.score),
              boxShadow: `0 0 8px ${scoreColor(lead.score)}`
            }}
          />
        </motion.div>
      ))}
    </div>
  );
};

export default function ReconTab() {
  const [selStorm, setSelStorm] = useState(STORMS[0]);
  const [selLead, setSelLead] = useState<typeof LEADS[0] | null>(null);
  const [viewMode, setViewMode] = useState<"map" | "list">("map");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-amber-400 bg-clip-text text-transparent">
            🛰️ Recon Intelligence — Storm Command
          </h2>
          <p className="text-slate-400 text-sm mt-1">AI-powered storm detection · Damage Probability Engine · Predictive lead generation</p>
        </div>
        <div className="flex gap-2">
          <Button variant={viewMode === "map" ? "primary" : "secondary"} size="sm" onClick={() => setViewMode("map")}>Map View</Button>
          <Button variant={viewMode === "list" ? "primary" : "secondary"} size="sm" onClick={() => setViewMode("list")}>List View</Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Storm List */}
        <div className="col-span-3 space-y-3">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Storm Events</div>
          {STORMS.map(storm => (
            <Card
              key={storm.id}
              className={cn(
                "cursor-pointer transition-all",
                selStorm?.id === storm.id && "border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.15)]"
              )}
              onClick={() => setSelStorm(storm)}
            >
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-slate-200">{storm.name}</span>
                  <Badge variant={storm.severity === "critical" ? "danger" : storm.severity === "high" ? "warning" : "info"} size="sm">
                    {storm.severity.toUpperCase()}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 mb-3">
                  <span>🧊 Hail: <span className="text-slate-200 font-medium">{storm.hail}</span></span>
                  <span>💨 Wind: <span className="text-slate-200 font-medium">{storm.wind}</span></span>
                  <span>📍 Leads: <span className="text-cyan-400 font-medium">{storm.leads}</span></span>
                  <span>🕐 {storm.time}</span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Damage Probability</span>
                    <span className="font-medium" style={{ color: scoreColor(storm.score) }}>{storm.score}%</span>
                  </div>
                  <ProgressBar value={storm.score} max={100} color={storm.score >= 90 ? "red" : storm.score >= 75 ? "amber" : "green"} size="sm" showValue={false} />
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Main Content */}
        <div className="col-span-9 space-y-6">
          {selStorm && (
            <Card glow>
              <div className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-100">{selStorm.name}</h3>
                    <p className="text-sm text-slate-400">Preston Hollow, Dallas TX · Radar confirmed 02/24/2026 14:32 CST</p>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-black" style={{ color: scoreColor(selStorm.score) }}>{selStorm.score}</div>
                    <div className="text-xs text-slate-500">DAMAGE PROB SCORE™</div>
                  </div>
                </div>

                {viewMode === "map" ? (
                  <div className="h-64 rounded-lg overflow-hidden mb-4">
                    <StormMap storms={STORMS} leads={LEADS} selectedStorm={selStorm} onStormSelect={setSelStorm} />
                  </div>
                ) : (
                  <div className="h-64 bg-slate-800/50 rounded-lg flex items-center justify-center mb-4">
                    <div className="text-center">
                      <div className="text-4xl mb-2">📊</div>
                      <div className="text-slate-400">Storm Impact Visualization</div>
                      <div className="text-sm text-slate-500">{selStorm.properties} properties affected</div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-4 gap-4">
                  {[
                    { icon: "🧊", label: "Hail Size", value: selStorm.hail },
                    { icon: "💨", label: "Max Wind", value: selStorm.wind },
                    { icon: "📍", label: "Leads", value: selStorm.leads.toString() },
                    { icon: "⏱️", label: "Duration", value: "38 min" },
                  ].map((stat, i) => (
                    <div key={i} className="bg-slate-800/50 rounded-lg p-3 text-center">
                      <div className="text-2xl mb-1">{stat.icon}</div>
                      <div className="text-lg font-bold text-slate-200">{stat.value}</div>
                      <div className="text-xs text-slate-500">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          )}

          <Card>
            <CardHeader 
              title="Top Priority Leads" 
              subtitle={`${selStorm?.name} — ${LEADS.length} properties`}
              action={<Button variant="primary" size="sm">Export to CRM →</Button>}
            />
            <DataTable
              columns={[
                { key: "score", label: "Score", render: (row) => (
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold" style={{ background: `${scoreColor(row.score)}22`, color: scoreColor(row.score), border: `1px solid ${scoreColor(row.score)}44` }}>
                      {row.score}
                    </div>
                  </div>
                )},
                { key: "addr", label: "Address", render: (row) => (
                  <div>
                    <div className="font-medium text-slate-200">{row.addr}</div>
                    <div className="text-xs text-slate-500">{row.roof} · {row.sqft.toLocaleString()} sqft</div>
                  </div>
                )},
                { key: "damageType", label: "Damage Type" },
                { key: "status", label: "Status", render: (row) => (
                  <Badge variant={row.status === "Won" ? "success" : row.status === "Inspecting" ? "primary" : row.status === "Contacted" ? "info" : "default"} size="sm">
                    {row.status}
                  </Badge>
                )},
                { key: "val", label: "Est. Value", render: (row) => (
                  <span className="font-bold text-green-400">{row.val}</span>
                )},
              ]}
              data={LEADS}
              onRowClick={setSelLead}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}

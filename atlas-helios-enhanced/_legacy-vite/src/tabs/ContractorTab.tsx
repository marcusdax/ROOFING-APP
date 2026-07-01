import { useState } from 'react';
import { cn } from '../App';
import { Card, CardHeader, Badge, Button, ProgressBar, DataTable } from '../components/ui';
import { CONTRACTORS, PROJECT_TIMELINE } from '../data/constants';

export default function ContractorTab() {
  const [selectedContractor, setSelectedContractor] = useState<typeof CONTRACTORS[0] | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent">
            👷 Contractor Module — Performance & Scheduling
          </h2>
          <p className="text-slate-400 text-sm mt-1">AI-ranked recommendations · Critical path optimization · Quality assurance</p>
        </div>
        <Button variant="primary" size="sm">Post Project</Button>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8 space-y-6">
          <Card>
            <CardHeader title="AI-Ranked Contractors" subtitle="Performance prediction with survival analysis" />
            <DataTable
              columns={[
                { key: "name", label: "Contractor", render: (row) => (
                  <div>
                    <div className="font-medium text-slate-200">{row.name}</div>
                    <div className="text-xs text-slate-500">{row.specialty}</div>
                  </div>
                )},
                { key: "score", label: "AI Score", render: (row) => (
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold bg-gradient-to-br from-orange-500 to-red-500 text-white">
                      {row.score}
                    </div>
                  </div>
                )},
                { key: "rating", label: "Rating", render: (row) => (
                  <div className="flex items-center gap-1">
                    <span className="text-amber-400">★</span>
                    <span className="text-slate-300">{row.rating}</span>
                    <span className="text-slate-500 text-xs">({row.projects})</span>
                  </div>
                )},
                { key: "availability", label: "Availability", render: (row) => (
                  <Badge variant={row.availability === "Immediate" ? "success" : "info"} size="sm">{row.availability}</Badge>
                )},
                { key: "insurance", label: "Coverage", render: (row) => <span className="text-slate-400 text-sm">{row.insurance}</span> },
              ]}
              data={CONTRACTORS}
              onRowClick={setSelectedContractor}
            />
          </Card>

          <Card>
            <CardHeader title="Project Timeline" subtitle="Critical path optimization with weather integration" />
            <div className="p-5">
              <div className="relative">
                <div className="flex items-center justify-between mb-4">
                  {PROJECT_TIMELINE.map((phase, i) => (
                    <div key={i} className="flex flex-col items-center">
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center text-lg mb-2",
                        phase.status === "complete" ? "bg-green-500/20 text-green-400 border border-green-500/50" :
                        phase.status === "active" ? "bg-amber-500/20 text-amber-400 border border-amber-500/50 animate-pulse" :
                        "bg-slate-700/50 text-slate-500"
                      )}>
                        {phase.status === "complete" ? "✓" : phase.status === "active" ? "◉" : "○"}
                      </div>
                      <span className="text-xs text-slate-400 text-center max-w-20">{phase.phase}</span>
                    </div>
                  ))}
                </div>
                <div className="h-4 bg-slate-800/50 rounded-full overflow-hidden flex">
                  {PROJECT_TIMELINE.map((phase, i) => (
                    <div
                      key={i}
                      className={cn(
                        "h-full",
                        phase.status === "complete" ? "bg-green-500" :
                        phase.status === "active" ? "bg-amber-500" :
                        "bg-slate-700"
                      )}
                      style={{ width: `${100 / PROJECT_TIMELINE.length}%` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="col-span-4 space-y-4">
          {selectedContractor ? (
            <Card glow className="border-orange-500/30">
              <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-slate-100">{selectedContractor.name}</h3>
                    <p className="text-sm text-slate-500">{selectedContractor.specialty}</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-xl font-bold text-white">
                    {selectedContractor.score}
                  </div>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-slate-400">Rating:</span> <span className="text-amber-400">★ {selectedContractor.rating}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Projects:</span> <span className="text-slate-200">{selectedContractor.projects}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Location:</span> <span className="text-slate-200">{selectedContractor.location}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Insurance:</span> <span className="text-slate-200">{selectedContractor.insurance}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Bond:</span> <span className="text-slate-200">{selectedContractor.bond}</span></div>
                </div>
                <Button className="w-full mt-4" variant="primary">Engage Contractor</Button>
              </div>
            </Card>
          ) : (
            <Card className="h-48 flex items-center justify-center">
              <div className="text-center text-slate-500">
                <div className="text-3xl mb-2">👷</div>
                <div>Select a contractor to view details</div>
              </div>
            </Card>
          )}

          <Card>
            <div className="p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Performance Metrics</div>
              <div className="space-y-4">
                {[
                  { label: "Schedule Adherence", value: 94, color: "green" },
                  { label: "Cost Performance", value: 89, color: "cyan" },
                  { label: "Quality Score", value: 96, color: "purple" },
                  { label: "Safety Record", value: 98, color: "amber" },
                ].map((metric, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-400">{metric.label}</span>
                      <span className="text-slate-200">{metric.value}%</span>
                    </div>
                    <ProgressBar value={metric.value} color={metric.color as any} size="sm" showValue={false} />
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card className="border-green-500/30">
            <div className="p-4">
              <div className="text-xs font-semibold text-green-400 uppercase tracking-wider mb-3">Smart Contract Integration</div>
              <div className="space-y-2 text-sm text-slate-300">
                <div className="flex items-center gap-2">
                  <span className="text-green-400">✓</span> Milestone-based payments
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-green-400">✓</span> Automated escrow release
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-green-400">✓</span> Blockchain-anchored audit
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-green-400">✓</span> Dispute resolution ready
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

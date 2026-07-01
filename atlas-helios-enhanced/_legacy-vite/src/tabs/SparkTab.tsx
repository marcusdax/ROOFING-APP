import { Card, CardHeader, Button } from '../components/ui';

export default function SparkTab() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
            ⚡ NEXUS Spark — Citizen Gig Economy
          </h2>
          <p className="text-slate-400 text-sm mt-1">Community verifiers · Tiered rewards · Nexus Stars earning</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {[
          { tier: "T1", title: "Basic Surveyor", rate: "$10–$15/hr", color: "#6b7280", tasks: ["Exterior photo audits", "Sidewalk condition checks", "Basic damage reporting"] },
          { tier: "T2", title: "Verified Inspector", rate: "$25–$50/hr", color: "#2563eb", tasks: ["Drone-assisted inspection", "Detailed damage surveys", "Certified report support"] },
          { tier: "T3", title: "Remote Expert", rate: "$75–$150/hr", color: "#d97706", tasks: ["Licensed adjuster sign-off", "RemoteSight AI sessions", "B2B client certified reports"] },
        ].map(t => (
          <Card key={t.tier} className="border-t-4" style={{ borderTopColor: t.color }}>
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold px-2 py-1 rounded" style={{ background: `${t.color}22`, color: t.color }}>{t.tier}</span>
                <span className="text-lg font-bold text-amber-400">{t.rate}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-200 mb-3">{t.title}</h3>
              <div className="space-y-2">
                {t.tasks.map(tk => (
                  <div key={tk} className="flex items-center gap-2 text-sm text-slate-400">
                    <span style={{ color: t.color }}>▸</span> {tk}
                  </div>
                ))}
              </div>
              <Button className="w-full mt-5" variant="secondary" style={{ background: `linear-gradient(135deg, ${t.color}, ${t.color}bb)` }}>
                Apply for {t.tier} Certification →
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader title="Value Recycling — Citizen Earning Channels" />
        <div className="p-5">
          <div className="grid grid-cols-5 gap-4">
            {[
              { channel: "Per Mission", ex: "$10–$50/mission", icon: "⭐", color: "#06b6d4", desc: "Verified scans & gigs" },
              { channel: "Claim Prevention", ex: "% of saved claims", icon: "🛡️", color: "#22c55e", desc: "Risk ID bonuses" },
              { channel: "Data Subscription", ex: "Monthly royalties", icon: "📊", color: "#8b5cf6", desc: "Passive data income" },
              { channel: "DeFi Staking", ex: "15% APY", icon: "💎", color: "#fbbf24", desc: "Token yield rewards" },
              { channel: "Expert Session", ex: "$75–$150/hr", icon: "🎓", color: "#f97316", desc: "Remote adjuster fees" },
            ].map(c => (
              <div key={c.channel} className="text-center p-4 bg-slate-800/30 rounded-lg" style={{ border: `1px solid ${c.color}22` }}>
                <div className="text-3xl mb-2">{c.icon}</div>
                <div className="font-bold mb-1" style={{ color: c.color }}>{c.ex}</div>
                <div className="text-sm font-medium text-slate-200 mb-1">{c.channel}</div>
                <div className="text-xs text-slate-500">{c.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}

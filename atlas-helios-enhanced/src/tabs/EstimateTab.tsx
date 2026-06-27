import { useState, useMemo } from 'react';
import { cn } from '../App';
import { Card, CardHeader, Badge, Button, DataTable } from '../components/ui';
import { LINE_ITEMS } from '../data/constants';

export default function EstimateTab() {
  const [lineItems] = useState(LINE_ITEMS);
  const estTotal = useMemo(() => lineItems.reduce((a, i) => a + i.total, 0), [lineItems]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-green-400 to-cyan-400 bg-clip-text text-transparent">
            📋 Estimate — Xactimate Replacement Engine
          </h2>
          <p className="text-slate-400 text-sm mt-1">Line-item estimating · Carrier-compliant · AI scope suggestion · Auto work orders</p>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8 space-y-4">
          <Card>
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-200">EST-2024-0847 · 4821 Preston Hollow Dr</p>
                <p className="text-xs text-slate-500">Claim #: USAA-2024-449821 · Adjuster: M. Thompson</p>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm">Save Draft</Button>
                <Button variant="secondary" size="sm">Preview PDF</Button>
                <Button variant="success" size="sm">Send to Carrier</Button>
              </div>
            </div>
          </Card>

          <Card>
            <DataTable
              columns={[
                { key: "code", label: "Code", render: (row) => <span className="font-mono text-xs text-slate-500">{row.code}</span> },
                { key: "desc", label: "Description" },
                { key: "qty", label: "Qty", render: (row) => <span className="text-slate-400">{row.qty}</span> },
                { key: "unit", label: "Unit", render: (row) => <span className="text-slate-500">{row.unit}</span> },
                { key: "price", label: "Unit Price", render: (row) => <span className="text-slate-400">${row.price.toFixed(2)}</span> },
                { key: "total", label: "Total", render: (row) => <span className="font-bold text-green-400">${row.total.toFixed(2)}</span> },
              ]}
              data={lineItems}
            />
            <div className="p-4 border-t border-slate-700/50 flex justify-end gap-8">
              {[
                { label: "Subtotal", value: estTotal, bold: false },
                { label: "O&P (10%)", value: estTotal * 0.1, bold: false },
                { label: "Grand Total", value: estTotal * 1.1, bold: true },
              ].map((item, i) => (
                <div key={i} className="text-right">
                  <div className="text-xs text-slate-500">{item.label}</div>
                  <div className={cn("text-lg", item.bold ? "text-xl font-bold text-green-400" : "text-slate-300")}>
                    ${item.value.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="col-span-4 space-y-4">
          <Card className="border-amber-500/30">
            <div className="p-4">
              <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-3">AI Scope Wizard</div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-400">🎯 Confidence:</span> <span className="text-amber-400 font-medium">96%</span></div>
                <div className="flex justify-between"><span className="text-slate-400">📸 Photos analyzed:</span> <span className="text-slate-200">14</span></div>
                <div className="flex justify-between"><span className="text-slate-400">🏠 Roof age factor:</span> <span className="text-red-400 font-medium">HIGH</span></div>
                <div className="flex justify-between"><span className="text-slate-400">📋 Xactimate™ compliant:</span> <span className="text-green-400 font-medium">YES</span></div>
              </div>
            </div>
          </Card>

          <Card>
            <div className="p-4">
              <div className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-3">Auto-Generated</div>
              {[
                { icon: "📅", label: "Project Schedule", value: "Ready" },
                { icon: "🛒", label: "Material List", value: "Ready" },
                { icon: "👷", label: "Work Orders", value: "2 crews" },
                { icon: "🔄", label: "Change Order", value: "Template" },
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center py-2 border-b border-slate-800/50 last:border-0">
                  <span className="text-sm text-slate-400">{item.icon} {item.label}</span>
                  <span className="text-sm font-medium text-green-400">{item.value}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Pricing Layers</div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-400">🔵 Compliance Price:</span> <span className="text-cyan-400 font-medium">${(estTotal * 1.1).toFixed(0)}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">🟡 True Cost (P&L):</span> <span className="text-amber-400 font-medium">${(estTotal * 0.82).toFixed(0)}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">🟢 Margin:</span> <span className="text-green-400 font-medium">28.0%</span></div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

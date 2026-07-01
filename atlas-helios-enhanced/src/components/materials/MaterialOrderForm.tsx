'use client';

import { useActionState, useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { MaterialOrderStatus } from '@prisma/client';

type State = { error?: string; success?: boolean };

type LineItem = { materialName: string; quantity: string; unitCost: string };

interface MaterialOrderFormProps {
  action: (state: State, formData: FormData) => Promise<State>;
  initialData?: {
    id: string;
    supplier: string;
    status: MaterialOrderStatus;
    orderedAt: Date | string | null;
    deliveredAt: Date | string | null;
    lineItems: { materialName: string; quantity: number; unitCost: number }[];
  };
  onSuccess?: () => void;
}

const statusOptions = Object.values(MaterialOrderStatus).map((s) => ({
  value: s,
  label: s.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
}));

function toDateInput(value: Date | string | null | undefined): string {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '';
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function MaterialOrderForm({ action, initialData, onSuccess }: MaterialOrderFormProps) {
  const [state, formAction, pending] = useActionState(action, { error: '' });
  const [lineItems, setLineItems] = useState<LineItem[]>(() =>
    initialData && initialData.lineItems.length > 0
      ? initialData.lineItems.map((item) => ({
          materialName: item.materialName,
          quantity: String(item.quantity),
          unitCost: String(item.unitCost),
        }))
      : [{ materialName: '', quantity: '1', unitCost: '' }]
  );

  useEffect(() => {
    if (state?.success && onSuccess) {
      onSuccess();
    }
  }, [state, onSuccess]);

  const addLine = () => setLineItems((prev) => [...prev, { materialName: '', quantity: '1', unitCost: '' }]);

  const removeLine = (index: number) => setLineItems((prev) => prev.filter((_, i) => i !== index));

  const updateLine = (index: number, field: keyof LineItem, value: string) => {
    setLineItems((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  };

  const total = lineItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1) * (Number(item.unitCost) || 0),
    0
  );

  return (
    <form action={formAction} className="space-y-4">
      {initialData && <input type="hidden" name="id" value={initialData.id} />}
      <input type="hidden" name="lineItems" value={JSON.stringify(lineItems)} />
      <Input name="supplier" label="Supplier" defaultValue={initialData?.supplier ?? ''} required />
      <Select name="status" label="Status" options={statusOptions} defaultValue={initialData?.status ?? 'pending'} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input name="orderedAt" type="date" label="Ordered At" defaultValue={toDateInput(initialData?.orderedAt)} />
        <Input name="deliveredAt" type="date" label="Delivered At" defaultValue={toDateInput(initialData?.deliveredAt)} />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-foreground">Line Items</p>
        {lineItems.map((item, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-border bg-slate-50 p-3 sm:grid-cols-[1fr,80px,100px,auto]">
            <Input
              placeholder="Material name"
              value={item.materialName}
              onChange={(e) => updateLine(index, 'materialName', e.target.value)}
              required
            />
            <Input
              type="number"
              min="1"
              placeholder="Qty"
              value={item.quantity}
              onChange={(e) => updateLine(index, 'quantity', e.target.value)}
              required
            />
            <Input
              type="number"
              step="0.01"
              placeholder="Unit cost"
              value={item.unitCost}
              onChange={(e) => updateLine(index, 'unitCost', e.target.value)}
              required
            />
            <Button type="button" variant="ghost" size="sm" onClick={() => removeLine(index)} disabled={lineItems.length === 1}>
              Remove
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={addLine}>
          + Add Line Item
        </Button>
        <p className="text-right text-sm font-medium text-foreground">Total: ${total.toFixed(2)}</p>
      </div>

      {state?.error && <p className="text-sm text-danger">{state.error}</p>}
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? 'Saving…' : initialData ? 'Save Order' : 'Create Order'}
        </Button>
      </div>
    </form>
  );
}

'use client';

import { useActionState, useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { EstimateStatus } from '@prisma/client';

type State = { error?: string; success?: boolean };

type LineItem = { description: string; quantity: string; unitPrice: string };

interface EstimateFormProps {
  action: (state: State, formData: FormData) => Promise<State>;
  initialData?: {
    id: string;
    title: string;
    description: string | null;
    status: EstimateStatus;
    customerId: string;
    lineItems: { description: string; quantity: number; unitPrice: number }[];
  };
  customers: { id: string; name: string }[];
  onSuccess?: () => void;
}

const statusOptions = Object.values(EstimateStatus).map((s) => ({
  value: s,
  label: s.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
}));

export function EstimateForm({ action, initialData, customers, onSuccess }: EstimateFormProps) {
  const [state, formAction, pending] = useActionState(action, { error: '' });
  const [lineItems, setLineItems] = useState<LineItem[]>(() =>
    initialData && initialData.lineItems.length > 0
      ? initialData.lineItems.map((item) => ({
          description: item.description,
          quantity: String(item.quantity),
          unitPrice: String(item.unitPrice),
        }))
      : [{ description: '', quantity: '1', unitPrice: '' }]
  );

  useEffect(() => {
    if (state?.success && onSuccess) {
      onSuccess();
    }
  }, [state, onSuccess]);

  const addLine = () => setLineItems((prev) => [...prev, { description: '', quantity: '1', unitPrice: '' }]);

  const removeLine = (index: number) =>
    setLineItems((prev) => prev.filter((_, i) => i !== index));

  const updateLine = (index: number, field: keyof LineItem, value: string) => {
    setLineItems((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  };

  const total = lineItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1) * (Number(item.unitPrice) || 0),
    0
  );

  const customerOptions = customers.map((c) => ({ value: c.id, label: c.name }));

  return (
    <form action={formAction} className="space-y-4">
      {initialData && <input type="hidden" name="id" value={initialData.id} />}
      <input type="hidden" name="lineItems" value={JSON.stringify(lineItems)} />
      <Input name="title" label="Title" defaultValue={initialData?.title ?? ''} required />
      <Input name="description" label="Description" defaultValue={initialData?.description ?? ''} />
      <Select name="status" label="Status" options={statusOptions} defaultValue={initialData?.status ?? 'draft'} />
      <Select
        name="customerId"
        label="Customer"
        options={customerOptions}
        defaultValue={initialData?.customerId ?? ''}
        required
      />

      <div className="space-y-2">
        <p className="text-sm font-medium text-foreground">Line Items</p>
        {lineItems.map((item, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-border bg-slate-50 p-3 sm:grid-cols-[1fr,80px,100px,auto]">
            <Input
              placeholder="Description"
              value={item.description}
              onChange={(e) => updateLine(index, 'description', e.target.value)}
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
              placeholder="Unit price"
              value={item.unitPrice}
              onChange={(e) => updateLine(index, 'unitPrice', e.target.value)}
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
          {pending ? 'Saving…' : initialData ? 'Save Estimate' : 'Create Estimate'}
        </Button>
      </div>
    </form>
  );
}

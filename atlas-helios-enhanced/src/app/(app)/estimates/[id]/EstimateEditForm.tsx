'use client';

import { useState } from 'react';
import { useActionState } from 'react';
import { Estimate, EstimateStatus, Customer, EstimateLineItem } from '@prisma/client';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

const statuses: EstimateStatus[] = ['draft', 'sent', 'approved', 'declined'];

interface LineItemInput {
  id?: string;
  description: string;
  quantity: string;
  unitPrice: string;
}

export function EstimateEditForm({
  estimate,
  customers,
  action,
}: {
  estimate: Estimate & { lineItems: EstimateLineItem[] };
  customers: Customer[];
  action: (prevState: unknown, formData: FormData) => Promise<{ error?: string } | void>;
}) {
  const [state, formAction, pending] = useActionState(action, { error: '' });
  const [items, setItems] = useState<LineItemInput[]>(
    estimate.lineItems.length
      ? estimate.lineItems.map((item) => ({
          id: item.id,
          description: item.description,
          quantity: item.quantity.toString(),
          unitPrice: item.unitPrice.toString(),
        }))
      : [{ description: '', quantity: '1', unitPrice: '' }]
  );

  function addItem() {
    setItems([...items, { description: '', quantity: '1', unitPrice: '' }]);
  }

  function updateItem(index: number, field: keyof LineItemInput, value: string) {
    const next = [...items];
    next[index][field] = value;
    setItems(next);
  }

  function removeItem(index: number) {
    setItems(items.filter((_, i) => i !== index));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Estimate</CardTitle>
      </CardHeader>
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="id" value={estimate.id} />
        <Input name="title" label="Title" defaultValue={estimate.title} required />
        <Select
          name="customerId"
          label="Customer"
          options={customers.map((c) => ({ value: c.id, label: c.name }))}
          defaultValue={estimate.customerId}
          required
        />
        <Select
          name="status"
          label="Status"
          options={statuses.map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))}
          defaultValue={estimate.status}
        />
        <Input name="description" label="Description" defaultValue={estimate.description || ''} />

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Line Items</label>
          <div className="space-y-2">
            {items.map((item, index) => (
              <div key={index} className="grid grid-cols-12 gap-2">
                <div className="col-span-6">
                  <Input
                    name={`lineItems[${index}].description`}
                    placeholder="Description"
                    value={item.description}
                    onChange={(e) => updateItem(index, 'description', e.target.value)}
                    required
                  />
                </div>
                <div className="col-span-2">
                  <Input
                    name={`lineItems[${index}].quantity`}
                    type="number"
                    min={1}
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                    required
                  />
                </div>
                <div className="col-span-3">
                  <Input
                    name={`lineItems[${index}].unitPrice`}
                    type="number"
                    step="0.01"
                    placeholder="Price"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(index, 'unitPrice', e.target.value)}
                    required
                  />
                </div>
                <div className="col-span-1 flex items-center">
                  <Button type="button" variant="ghost" size="sm" onClick={() => removeItem(index)} disabled={items.length === 1}>
                    ×
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" className="mt-2" onClick={addItem}>
            + Add Item
          </Button>
        </div>

        {state?.error && <p className="text-sm text-danger">{state.error}</p>}
        <div className="flex justify-end">
          <Button type="submit" disabled={pending}>
            {pending ? 'Saving…' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </Card>
  );
}

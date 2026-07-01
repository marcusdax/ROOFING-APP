'use client';

import { useState } from 'react';
import { useActionState } from 'react';
import { createEstimate, updateEstimate } from '@/lib/actions/crm-leads-customers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import type { Customer, Estimate, EstimateLineItem } from '@prisma/client';

const statusOptions = [
  { value: 'draft', label: 'Draft' },
  { value: 'sent', label: 'Sent' },
  { value: 'approved', label: 'Approved' },
  { value: 'declined', label: 'Declined' },
];

type LineItem = Partial<EstimateLineItem>;

export function EstimateForm({ estimate, customers }: { estimate?: Estimate & { lineItems: EstimateLineItem[] }; customers: Customer[] }) {
  const action = estimate ? updateEstimate : createEstimate;
  const [state, formAction, pending] = useActionState(action, { error: '' });
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<LineItem[]>(
    estimate?.lineItems.length ? estimate.lineItems : [{ description: '', quantity: 1, unitPrice: '0' }]
  );

  const updateItem = (index: number, field: keyof LineItem, value: string | number) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  };

  const addItem = () => setItems((prev) => [...prev, { description: '', quantity: 1, unitPrice: '0' }]);
  const removeItem = (index: number) => setItems((prev) => prev.filter((_, i) => i !== index));

  const total = items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0), 0);

  return (
    <>
      <Button onClick={() => setOpen(true)}>{estimate ? 'Edit Estimate' : 'Add Estimate'}</Button>
      <Modal open={open} onClose={() => setOpen(false)} title={estimate ? 'Edit Estimate' : 'New Estimate'}>
        <form action={formAction} className="space-y-4">
          {estimate && <input type="hidden" name="id" value={estimate.id} />}
          <Input name="title" label="Title" defaultValue={estimate?.title} required />
          <Select
            name="customerId"
            label="Customer"
            options={customers.map((c) => ({ value: c.id, label: c.name }))}
            defaultValue={estimate?.customerId}
            required
          />
          <Select name="status" label="Status" options={statusOptions} defaultValue={estimate?.status || 'draft'} />
          <Input name="description" label="Description" defaultValue={estimate?.description || ''} />

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Line Items</label>
            {items.map((item, index) => (
              <div key={index} className="grid gap-2 rounded-lg border border-border p-3 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <Input
                    name={`lineItems[${index}].description`}
                    placeholder="Description"
                    value={item.description || ''}
                    onChange={(e) => updateItem(index, 'description', e.target.value)}
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    name={`lineItems[${index}].quantity`}
                    type="number"
                    min={1}
                    placeholder="Qty"
                    value={item.quantity || ''}
                    onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value, 10) || 0)}
                    required
                  />
                </div>
                <div className="sm:col-span-3">
                  <Input
                    name={`lineItems[${index}].unitPrice`}
                    type="number"
                    step="0.01"
                    placeholder="Unit price"
                    value={item.unitPrice || ''}
                    onChange={(e) => updateItem(index, 'unitPrice', e.target.value)}
                    required
                  />
                </div>
                <div className="flex items-center justify-between sm:col-span-2">
                  <span className="text-sm text-muted">
                    ${((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0)).toFixed(2)}
                  </span>
                  <Button type="button" variant="ghost" size="sm" onClick={() => removeItem(index)} disabled={items.length === 1}>
                    Remove
                  </Button>
                </div>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={addItem}>
              Add Line Item
            </Button>
          </div>

          <div className="text-right text-lg font-semibold text-foreground">Total: ${total.toFixed(2)}</div>

          {state?.error && <p className="text-sm text-danger">{state.error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Saving…' : estimate ? 'Save Changes' : 'Create Estimate'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

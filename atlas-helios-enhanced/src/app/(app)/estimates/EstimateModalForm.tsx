'use client';

import { useState } from 'react';
import { useActionState } from 'react';
import { EstimateStatus, Customer } from '@prisma/client';
import { createEstimate } from '@/lib/actions/estimates-jobs-schedule';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';

const statuses: EstimateStatus[] = ['draft', 'sent', 'approved', 'declined'];

interface LineItem {
  description: string;
  quantity: string;
  unitPrice: string;
}

export function EstimateModalForm({ customers }: { customers: Customer[] }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(createEstimate, { error: '' });
  const [items, setItems] = useState<LineItem[]>([{ description: '', quantity: '1', unitPrice: '' }]);

  function addItem() {
    setItems([...items, { description: '', quantity: '1', unitPrice: '' }]);
  }

  function updateItem(index: number, field: keyof LineItem, value: string) {
    const next = [...items];
    next[index][field] = value;
    setItems(next);
  }

  function removeItem(index: number) {
    setItems(items.filter((_, i) => i !== index));
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>New Estimate</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Create Estimate">
        <form action={formAction} className="space-y-4">
          <Input name="title" label="Title" required />
          <Select
            name="customerId"
            label="Customer"
            options={customers.map((c) => ({ value: c.id, label: c.name }))}
            required
          />
          <Select
            name="status"
            label="Status"
            options={statuses.map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))}
            defaultValue="draft"
          />
          <Input name="description" label="Description" />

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
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Creating…' : 'Create Estimate'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

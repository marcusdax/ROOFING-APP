'use client';

import { useActionState, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { createMaterialOrder } from '@/lib/actions/crew-materials';
import { MaterialOrderStatus } from '@prisma/client';

const statusOptions: { value: MaterialOrderStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'ordered', label: 'Ordered' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

interface LineItem {
  materialName: string;
  quantity: string;
  unitCost: string;
}

export function MaterialOrderForm() {
  const [state, formAction, pending] = useActionState(createMaterialOrder, {});
  const [items, setItems] = useState<LineItem[]>([{ materialName: '', quantity: '1', unitCost: '' }]);

  function updateItem(index: number, field: keyof LineItem, value: string) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  }

  function addItem() {
    setItems((prev) => [...prev, { materialName: '', quantity: '1', unitCost: '' }]);
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Input name="supplier" label="Supplier" placeholder="Supplier name" required className="sm:col-span-2" />
        <Select name="status" label="Status" options={statusOptions} defaultValue="pending" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input type="date" name="orderedAt" label="Ordered date" />
        <Input type="date" name="deliveredAt" label="Delivered date" />
      </div>

      <div className="space-y-3">
        <p className="text-sm font-medium text-foreground">Line Items</p>
        {items.map((item, index) => (
          <div key={index} className="grid gap-3 rounded-lg border border-border bg-slate-50/50 p-3 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <Input
                name={`materialName_${index}`}
                label={index === 0 ? 'Material' : undefined}
                placeholder="Material name"
                value={item.materialName}
                onChange={(e) => updateItem(index, 'materialName', e.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                name={`quantity_${index}`}
                label={index === 0 ? 'Qty' : undefined}
                type="number"
                min="1"
                value={item.quantity}
                onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-3">
              <Input
                name={`unitCost_${index}`}
                label={index === 0 ? 'Unit cost' : undefined}
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={item.unitCost}
                onChange={(e) => updateItem(index, 'unitCost', e.target.value)}
                required
              />
            </div>
            <div className="flex items-end sm:col-span-2">
              <Button type="button" variant="outline" size="sm" onClick={() => removeItem(index)} disabled={items.length === 1}>
                Remove
              </Button>
            </div>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={addItem}>
          Add Line Item
        </Button>
      </div>

      {state.error && <p className="text-sm text-danger">{state.error}</p>}
      {state.success && <p className="text-sm text-success">{state.success}</p>}
      <Button type="submit" disabled={pending}>
        Create Order
      </Button>
    </form>
  );
}

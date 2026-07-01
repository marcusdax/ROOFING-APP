'use client';

import { useActionState, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { updateMaterialOrder, deleteMaterialOrder } from '@/lib/actions/crew-materials';
import { MaterialOrderStatus, MaterialOrderLineItem } from '@prisma/client';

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

function toDateInputValue(date: Date | null | undefined): string {
  if (!date) return '';
  const d = new Date(date);
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60 * 1000);
  return local.toISOString().split('T')[0];
}

export function EditMaterialOrderForm({
  order,
  initialItems,
}: {
  order: {
    id: string;
    supplier: string;
    status: MaterialOrderStatus;
    total: number;
    orderedAt: Date | null;
    deliveredAt: Date | null;
  };
  initialItems: MaterialOrderLineItem[];
}) {
  const [updateState, updateAction, updatePending] = useActionState(updateMaterialOrder, {});
  const [deleteState, deleteAction, deletePending] = useActionState(deleteMaterialOrder, {});
  const [items, setItems] = useState<LineItem[]>(
    initialItems.length > 0
      ? initialItems.map((item) => ({
          materialName: item.materialName,
          quantity: String(item.quantity),
          unitCost: item.unitCost.toString(),
        }))
      : [{ materialName: '', quantity: '1', unitCost: '' }]
  );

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
    <div className="space-y-6">
      <form action={updateAction} className="space-y-4">
        <input type="hidden" name="id" value={order.id} />
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            name="supplier"
            label="Supplier"
            defaultValue={order.supplier}
            required
            className="sm:col-span-2"
          />
          <Select name="status" label="Status" options={statusOptions} defaultValue={order.status} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input type="date" name="orderedAt" label="Ordered date" defaultValue={toDateInputValue(order.orderedAt)} />
          <Input type="date" name="deliveredAt" label="Delivered date" defaultValue={toDateInputValue(order.deliveredAt)} />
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

        {updateState.error && <p className="text-sm text-danger">{updateState.error}</p>}
        {updateState.success && <p className="text-sm text-success">{updateState.success}</p>}
        <Button type="submit" disabled={updatePending}>
          Update Order
        </Button>
      </form>

      <div className="border-t border-border pt-6">
        <form action={deleteAction} className="space-y-3">
          <input type="hidden" name="id" value={order.id} />
          {deleteState.error && <p className="text-sm text-danger">{deleteState.error}</p>}
          <Button type="submit" variant="danger" disabled={deletePending}>
            Delete Order
          </Button>
        </form>
      </div>
    </div>
  );
}

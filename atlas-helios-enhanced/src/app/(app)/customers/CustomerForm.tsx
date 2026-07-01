'use client';

import { useState } from 'react';
import { useActionState } from 'react';
import { createCustomer, updateCustomer } from '@/lib/actions/crm-leads-customers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import type { Customer } from '@prisma/client';

export function CustomerForm({ customer, onClose }: { customer?: Customer; onClose?: () => void }) {
  const action = customer ? updateCustomer : createCustomer;
  const [state, formAction, pending] = useActionState(action, { error: '' });
  const [open, setOpen] = useState(!!customer);

  const handleClose = () => {
    setOpen(false);
    onClose?.();
  };

  return (
    <>
      {!customer && (
        <Button onClick={() => setOpen(true)}>
          Add Customer
        </Button>
      )}
      <Modal open={open} onClose={handleClose} title={customer ? 'Edit Customer' : 'New Customer'}>
        <form action={formAction} className="space-y-4">
          {customer && <input type="hidden" name="id" value={customer.id} />}
          <Input name="name" label="Name" defaultValue={customer?.name} required />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input name="email" type="email" label="Email" defaultValue={customer?.email || ''} />
            <Input name="phone" label="Phone" defaultValue={customer?.phone || ''} />
          </div>
          <Input name="address" label="Address" defaultValue={customer?.address || ''} />
          <div className="grid gap-4 sm:grid-cols-3">
            <Input name="city" label="City" defaultValue={customer?.city || ''} />
            <Input name="state" label="State" defaultValue={customer?.state || ''} />
            <Input name="zip" label="ZIP" defaultValue={customer?.zip || ''} />
          </div>
          <Input name="notes" label="Notes" defaultValue={customer?.notes || ''} />
          {state?.error && <p className="text-sm text-danger">{state.error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Saving…' : customer ? 'Save Changes' : 'Create Customer'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

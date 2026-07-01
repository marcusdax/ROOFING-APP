'use client';

import { useState } from 'react';
import { useActionState } from 'react';
import { createCustomer } from '@/lib/actions/estimates-jobs-schedule';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';

export function CustomerModalForm() {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(createCustomer, { error: '' });

  return (
    <>
      <Button onClick={() => setOpen(true)}>New Customer</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Create Customer">
        <form action={formAction} className="space-y-4">
          <Input name="name" label="Name" required />
          <Input name="email" type="email" label="Email" />
          <Input name="phone" type="tel" label="Phone" />
          <Input name="address" label="Address" />
          <div className="grid grid-cols-3 gap-2">
            <Input name="city" label="City" />
            <Input name="state" label="State" />
            <Input name="zip" label="ZIP" />
          </div>
          <Input name="notes" label="Notes" />
          {state?.error && <p className="text-sm text-danger">{state.error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Creating…' : 'Create Customer'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

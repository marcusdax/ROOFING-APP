'use client';

import { useState } from 'react';
import { useActionState } from 'react';
import { createLead } from '@/lib/actions/estimates-jobs-schedule';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { LeadStatus, Customer } from '@prisma/client';

const statuses: LeadStatus[] = ['new', 'qualified', 'proposal', 'won', 'lost'];

export function LeadModalForm({ customers }: { customers?: Customer[] }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(createLead, { error: '' });

  return (
    <>
      <Button onClick={() => setOpen(true)}>New Lead</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Create Lead">
        <form action={formAction} className="space-y-4">
          <Input name="source" label="Source" placeholder="Referral, Google, etc." />
          <Select
            name="status"
            label="Status"
            options={statuses.map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))}
            defaultValue="new"
          />
          <Input name="estimatedValue" type="number" step="0.01" label="Estimated Value" />
          {customers && customers.length > 0 && (
            <Select
              name="customerId"
              label="Link to Customer"
              options={[{ value: '', label: 'None' }, ...customers.map((c) => ({ value: c.id, label: c.name }))]}
            />
          )}
          <Input name="notes" label="Notes" />
          {state?.error && <p className="text-sm text-danger">{state.error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Creating…' : 'Create Lead'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

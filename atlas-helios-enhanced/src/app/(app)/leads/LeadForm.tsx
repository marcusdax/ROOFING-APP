'use client';

import { useState } from 'react';
import { useActionState } from 'react';
import { createLead, updateLead } from '@/lib/actions/crm-leads-customers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import type { Customer, Lead } from '@prisma/client';

const statusOptions = [
  { value: 'new', label: 'New' },
  { value: 'qualified', label: 'Qualified' },
  { value: 'proposal', label: 'Proposal' },
  { value: 'won', label: 'Won' },
  { value: 'lost', label: 'Lost' },
];

export function LeadForm({ lead, customers }: { lead?: Lead; customers: Customer[] }) {
  const action = lead ? updateLead : createLead;
  const [state, formAction, pending] = useActionState(action, { error: '' });
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>{lead ? 'Edit Lead' : 'Add Lead'}</Button>
      <Modal open={open} onClose={() => setOpen(false)} title={lead ? 'Edit Lead' : 'New Lead'}>
        <form action={formAction} className="space-y-4">
          {lead && <input type="hidden" name="id" value={lead.id} />}
          <Input name="source" label="Source" defaultValue={lead?.source || ''} />
          <Select name="status" label="Status" options={statusOptions} defaultValue={lead?.status || 'new'} />
          <Input name="estimatedValue" type="number" step="0.01" label="Estimated Value" defaultValue={lead?.estimatedValue?.toString() || ''} />
          <Select
            name="customerId"
            label="Link to Customer"
            options={[{ value: '', label: 'None' }, ...customers.map((c) => ({ value: c.id, label: c.name }))]}
            defaultValue={lead?.customerId || ''}
          />
          <Input name="notes" label="Notes" defaultValue={lead?.notes || ''} />
          {state?.error && <p className="text-sm text-danger">{state.error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Saving…' : lead ? 'Save Changes' : 'Create Lead'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

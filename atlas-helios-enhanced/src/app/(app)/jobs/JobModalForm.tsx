'use client';

import { useState } from 'react';
import { useActionState } from 'react';
import { JobStatus, Customer, Estimate } from '@prisma/client';
import { createJob } from '@/lib/actions/estimates-jobs-schedule';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';

const statuses: JobStatus[] = ['pending', 'scheduled', 'in_progress', 'completed', 'cancelled'];

export function JobModalForm({
  customers,
  estimates,
}: {
  customers: Customer[];
  estimates: (Estimate & { customer: { name: string } })[];
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(createJob, { error: '' });

  return (
    <>
      <Button onClick={() => setOpen(true)}>New Job</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Create Job">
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
            options={statuses.map((s) => ({ value: s, label: s.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()) }))}
            defaultValue="pending"
          />
          <Input name="address" label="Job Address" />
          <div className="grid grid-cols-2 gap-2">
            <Input name="scheduledStart" type="datetime-local" label="Scheduled Start" />
            <Input name="scheduledEnd" type="datetime-local" label="Scheduled End" />
          </div>
          <Select
            name="estimateId"
            label="Estimate"
            options={[
              { value: '', label: 'None' },
              ...estimates.map((e) => ({ value: e.id, label: `${e.title} — ${e.customer.name}` })),
            ]}
          />
          <Input name="notes" label="Notes" />
          {state?.error && <p className="text-sm text-danger">{state.error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Creating…' : 'Create Job'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

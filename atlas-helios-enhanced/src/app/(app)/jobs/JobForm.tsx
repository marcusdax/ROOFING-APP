'use client';

import { useState } from 'react';
import { useActionState } from 'react';
import { createJob, updateJob } from '@/lib/actions/crm-leads-customers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import type { Customer, Estimate, Job } from '@prisma/client';

const statusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function JobForm({
  job,
  customers,
  estimates,
}: {
  job?: Job;
  customers: Customer[];
  estimates: (Estimate & { customer: Customer })[];
}) {
  const action = job ? updateJob : createJob;
  const [state, formAction, pending] = useActionState(action, { error: '' });
  const [open, setOpen] = useState(false);

  const estimateOptions = [{ value: '', label: 'None' }, ...estimates.map((e) => ({ value: e.id, label: `${e.title} — ${e.customer.name}` }))];

  return (
    <>
      <Button onClick={() => setOpen(true)}>{job ? 'Edit Job' : 'Add Job'}</Button>
      <Modal open={open} onClose={() => setOpen(false)} title={job ? 'Edit Job' : 'New Job'}>
        <form action={formAction} className="space-y-4">
          {job && <input type="hidden" name="id" value={job.id} />}
          <Input name="title" label="Title" defaultValue={job?.title} required />
          <Select
            name="customerId"
            label="Customer"
            options={customers.map((c) => ({ value: c.id, label: c.name }))}
            defaultValue={job?.customerId}
            required
          />
          <Select name="status" label="Status" options={statusOptions} defaultValue={job?.status || 'pending'} />
          <Input name="address" label="Address" defaultValue={job?.address || ''} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              name="scheduledStart"
              type="datetime-local"
              label="Scheduled Start"
              defaultValue={job?.scheduledStart ? new Date(job.scheduledStart).toISOString().slice(0, 16) : ''}
            />
            <Input
              name="scheduledEnd"
              type="datetime-local"
              label="Scheduled End"
              defaultValue={job?.scheduledEnd ? new Date(job.scheduledEnd).toISOString().slice(0, 16) : ''}
            />
          </div>
          <Select name="estimateId" label="Estimate" options={estimateOptions} defaultValue={job?.estimateId || ''} />
          <Input name="notes" label="Notes" defaultValue={job?.notes || ''} />
          {state?.error && <p className="text-sm text-danger">{state.error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Saving…' : job ? 'Save Changes' : 'Create Job'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

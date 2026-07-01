'use client';

import { useActionState } from 'react';
import { Job, JobStatus, Customer, Estimate } from '@prisma/client';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

const statuses: JobStatus[] = ['pending', 'scheduled', 'in_progress', 'completed', 'cancelled'];

function toDateTimeLocal(value: Date | null | undefined): string {
  if (!value) return '';
  const d = new Date(value);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export function JobEditForm({
  job,
  customers,
  estimates,
  action,
}: {
  job: Job;
  customers: Customer[];
  estimates: (Estimate & { customer: { name: string } })[];
  action: (prevState: unknown, formData: FormData) => Promise<{ error?: string } | void>;
}) {
  const [state, formAction, pending] = useActionState(action, { error: '' });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Job</CardTitle>
      </CardHeader>
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="id" value={job.id} />
        <Input name="title" label="Title" defaultValue={job.title} required />
        <Select
          name="customerId"
          label="Customer"
          options={customers.map((c) => ({ value: c.id, label: c.name }))}
          defaultValue={job.customerId}
          required
        />
        <Select
          name="status"
          label="Status"
          options={statuses.map((s) => ({ value: s, label: s.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()) }))}
          defaultValue={job.status}
        />
        <Input name="address" label="Job Address" defaultValue={job.address || ''} />
        <div className="grid grid-cols-2 gap-2">
          <Input
            name="scheduledStart"
            type="datetime-local"
            label="Scheduled Start"
            defaultValue={toDateTimeLocal(job.scheduledStart)}
          />
          <Input
            name="scheduledEnd"
            type="datetime-local"
            label="Scheduled End"
            defaultValue={toDateTimeLocal(job.scheduledEnd)}
          />
        </div>
        <Select
          name="estimateId"
          label="Estimate"
          options={[
            { value: '', label: 'None' },
            ...estimates.map((e) => ({ value: e.id, label: `${e.title} — ${e.customer.name}` })),
          ]}
          defaultValue={job.estimateId || ''}
        />
        <Input name="notes" label="Notes" defaultValue={job.notes || ''} />
        {state?.error && <p className="text-sm text-danger">{state.error}</p>}
        <div className="flex justify-end">
          <Button type="submit" disabled={pending}>
            {pending ? 'Saving…' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </Card>
  );
}

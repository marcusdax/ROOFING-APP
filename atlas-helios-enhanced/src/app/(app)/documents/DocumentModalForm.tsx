'use client';

import { useState } from 'react';
import { useActionState } from 'react';
import { Job, Estimate, Invoice } from '@prisma/client';
import { createDocument } from '@/lib/actions/estimates-jobs-schedule';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';

const entityTypes = [
  { value: 'estimate', label: 'Estimate' },
  { value: 'job', label: 'Job' },
  { value: 'invoice', label: 'Invoice' },
];

export function DocumentModalForm({
  jobs,
  estimates,
  invoices,
}: {
  jobs: (Job & { customer: { name: string } })[];
  estimates: (Estimate & { customer: { name: string } })[];
  invoices: (Invoice & { customer: { name: string } })[];
}) {
  const [open, setOpen] = useState(false);
  const [entityType, setEntityType] = useState('job');
  const [state, formAction, pending] = useActionState(createDocument, { error: '' });

  const entityOptions =
    entityType === 'estimate'
      ? estimates.map((e) => ({ value: e.id, label: `${e.title} — ${e.customer.name}` }))
      : entityType === 'invoice'
      ? invoices.map((i) => ({ value: i.id, label: `${i.id.slice(0, 8)} — ${i.customer.name}` }))
      : jobs.map((j) => ({ value: j.id, label: `${j.title} — ${j.customer.name}` }));

  return (
    <>
      <Button onClick={() => setOpen(true)}>Add Document</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Add Document">
        <form action={formAction} className="space-y-4">
          <Input name="name" label="Document Name" required />
          <Input name="url" label="Document URL" placeholder="https://…" required />
          <Select
            name="entityType"
            label="Entity Type"
            options={entityTypes}
            value={entityType}
            onChange={(e) => setEntityType(e.target.value)}
            required
          />
          <Select
            name="entityId"
            label="Entity"
            options={entityOptions}
            required
          />
          <Select
            name="jobId"
            label="Link to Job (optional)"
            options={[{ value: '', label: 'None' }, ...jobs.map((j) => ({ value: j.id, label: j.title }))]}
          />
          {state?.error && <p className="text-sm text-danger">{state.error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Adding…' : 'Add Document'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

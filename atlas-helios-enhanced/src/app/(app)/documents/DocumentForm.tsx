'use client';

import { useState } from 'react';
import { useActionState } from 'react';
import { createDocument } from '@/lib/actions/crm-leads-customers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import type { Customer, Job } from '@prisma/client';

const entityOptions = [
  { value: 'estimate', label: 'Estimate' },
  { value: 'job', label: 'Job' },
  { value: 'invoice', label: 'Invoice' },
];

export function DocumentForm({ jobs }: { jobs: (Job & { customer: Customer })[] }) {
  const [state, formAction, pending] = useActionState(createDocument, { error: '' });
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Add Document</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Add Document">
        <form action={formAction} className="space-y-4">
          <Input name="name" label="Name" required />
          <Input name="url" label="Document URL" placeholder="https://..." required />
          <Select name="entityType" label="Entity Type" options={entityOptions} required />
          <Input name="entityId" label="Entity ID" placeholder="ID of estimate/job/invoice" required />
          <Select
            name="jobId"
            label="Related Job (optional)"
            options={[{ value: '', label: 'None' }, ...jobs.map((j) => ({ value: j.id, label: `${j.title} — ${j.customer.name}` }))]}
            defaultValue=""
          />
          {state?.error && <p className="text-sm text-danger">{state.error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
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

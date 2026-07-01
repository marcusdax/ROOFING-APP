'use client';

import { useState } from 'react';
import { useActionState } from 'react';
import { createPhoto } from '@/lib/actions/crm-leads-customers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import type { Customer, Job } from '@prisma/client';

export function PhotoForm({ jobs }: { jobs: (Job & { customer: Customer })[] }) {
  const [state, formAction, pending] = useActionState(createPhoto, { error: '' });
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Add Photo</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Add Photo">
        <form action={formAction} className="space-y-4">
          <Select
            name="jobId"
            label="Job"
            options={jobs.map((j) => ({ value: j.id, label: `${j.title} — ${j.customer.name}` }))}
            required
          />
          <Input name="url" label="Image URL" placeholder="https://..." required />
          <Input name="caption" label="Caption" />
          {state?.error && <p className="text-sm text-danger">{state.error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Adding…' : 'Add Photo'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

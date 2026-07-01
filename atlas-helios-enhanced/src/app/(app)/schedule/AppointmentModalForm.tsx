'use client';

import { useState } from 'react';
import { useActionState } from 'react';
import { Job, User } from '@prisma/client';
import { createAppointment } from '@/lib/actions/estimates-jobs-schedule';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';

export function AppointmentModalForm({
  jobs,
  staff,
}: {
  jobs: (Job & { customer: { name: string } })[];
  staff: User[];
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(createAppointment, { error: '' });

  return (
    <>
      <Button onClick={() => setOpen(true)}>New Appointment</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Create Appointment">
        <form action={formAction} className="space-y-4">
          <Input name="title" label="Title" required />
          <div className="grid grid-cols-2 gap-2">
            <Input name="start" type="datetime-local" label="Start" required />
            <Input name="end" type="datetime-local" label="End" required />
          </div>
          <Select
            name="jobId"
            label="Job"
            options={[
              { value: '', label: 'None' },
              ...jobs.map((j) => ({ value: j.id, label: `${j.title} — ${j.customer.name}` })),
            ]}
          />
          <Select
            name="userId"
            label="Assign To"
            options={[
              { value: '', label: 'Unassigned' },
              ...staff.map((u) => ({ value: u.id, label: u.name })),
            ]}
          />
          <Input name="description" label="Description" />
          {state?.error && <p className="text-sm text-danger">{state.error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Creating…' : 'Create Appointment'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

'use client';

import { useState } from 'react';
import { useActionState } from 'react';
import { createAppointment, updateAppointment } from '@/lib/actions/crm-leads-customers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import type { Appointment, Job, User } from '@prisma/client';

export function AppointmentForm({
  appointment,
  jobs,
  users,
}: {
  appointment?: Appointment;
  jobs: (Job & { customer: { name: string } })[];
  users: User[];
}) {
  const action = appointment ? updateAppointment : createAppointment;
  const [state, formAction, pending] = useActionState(action, { error: '' });
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)} variant={appointment ? 'ghost' : 'primary'} size={appointment ? 'sm' : 'md'}>
        {appointment ? 'Edit' : 'Add Appointment'}
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title={appointment ? 'Edit Appointment' : 'New Appointment'}>
        <form action={formAction} className="space-y-4">
          {appointment && <input type="hidden" name="id" value={appointment.id} />}
          <Input name="title" label="Title" defaultValue={appointment?.title} required />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              name="start"
              type="datetime-local"
              label="Start"
              defaultValue={appointment ? new Date(appointment.start).toISOString().slice(0, 16) : ''}
              required
            />
            <Input
              name="end"
              type="datetime-local"
              label="End"
              defaultValue={appointment ? new Date(appointment.end).toISOString().slice(0, 16) : ''}
              required
            />
          </div>
          <Select
            name="jobId"
            label="Job"
            options={[{ value: '', label: 'None' }, ...jobs.map((j) => ({ value: j.id, label: `${j.title} — ${j.customer.name}` }))]}
            defaultValue={appointment?.jobId || ''}
          />
          <Select
            name="userId"
            label="Assigned To"
            options={[{ value: '', label: 'None' }, ...users.map((u) => ({ value: u.id, label: u.name }))]}
            defaultValue={appointment?.userId || ''}
          />
          <Input name="description" label="Description" defaultValue={appointment?.description || ''} />
          {state?.error && <p className="text-sm text-danger">{state.error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Saving…' : appointment ? 'Save Changes' : 'Create Appointment'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

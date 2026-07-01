'use client';

import { useActionState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

type State = { error?: string; success?: boolean };

interface AppointmentFormProps {
  action: (state: State, formData: FormData) => Promise<State>;
  initialData?: {
    id: string;
    title: string;
    start: Date | string;
    end: Date | string;
    description: string | null;
    jobId: string | null;
    userId: string | null;
  };
  jobs: { id: string; title: string }[];
  users: { id: string; name: string }[];
  onSuccess?: () => void;
}

function toDatetimeLocal(value: Date | string | null | undefined): string {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '';
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function AppointmentForm({ action, initialData, jobs, users, onSuccess }: AppointmentFormProps) {
  const [state, formAction, pending] = useActionState(action, { error: '' });

  useEffect(() => {
    if (state?.success && onSuccess) {
      onSuccess();
    }
  }, [state, onSuccess]);

  const jobOptions = [{ value: '', label: '— None —' }, ...jobs.map((j) => ({ value: j.id, label: j.title }))];
  const userOptions = [{ value: '', label: '— None —' }, ...users.map((u) => ({ value: u.id, label: u.name }))];

  return (
    <form action={formAction} className="space-y-4">
      {initialData && <input type="hidden" name="id" value={initialData.id} />}
      <Input name="title" label="Title" defaultValue={initialData?.title ?? ''} required />
      <Input name="start" type="datetime-local" label="Start" defaultValue={toDatetimeLocal(initialData?.start)} required />
      <Input name="end" type="datetime-local" label="End" defaultValue={toDatetimeLocal(initialData?.end)} required />
      <Select name="jobId" label="Job" options={jobOptions} defaultValue={initialData?.jobId ?? ''} />
      <Select name="userId" label="Assigned User" options={userOptions} defaultValue={initialData?.userId ?? ''} />
      <Input name="description" label="Description" defaultValue={initialData?.description ?? ''} />
      {state?.error && <p className="text-sm text-danger">{state.error}</p>}
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? 'Saving…' : initialData ? 'Save Appointment' : 'Create Appointment'}
        </Button>
      </div>
    </form>
  );
}

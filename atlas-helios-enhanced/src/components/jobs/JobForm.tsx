'use client';

import { useActionState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { JobStatus } from '@prisma/client';

type State = { error?: string; success?: boolean };

interface JobFormProps {
  action: (state: State, formData: FormData) => Promise<State>;
  initialData?: {
    id: string;
    title: string;
    status: JobStatus;
    address: string | null;
    scheduledStart: Date | string | null;
    scheduledEnd: Date | string | null;
    notes: string | null;
    customerId: string;
    estimateId: string | null;
  };
  customers: { id: string; name: string }[];
  estimates: { id: string; title: string }[];
  onSuccess?: () => void;
}

const statusOptions = Object.values(JobStatus).map((s) => ({
  value: s,
  label: s.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
}));

function toDatetimeLocal(value: Date | string | null | undefined): string {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '';
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function JobForm({ action, initialData, customers, estimates, onSuccess }: JobFormProps) {
  const [state, formAction, pending] = useActionState(action, { error: '' });

  useEffect(() => {
    if (state?.success && onSuccess) {
      onSuccess();
    }
  }, [state, onSuccess]);

  const customerOptions = customers.map((c) => ({ value: c.id, label: c.name }));
  const estimateOptions = [{ value: '', label: '— None —' }, ...estimates.map((e) => ({ value: e.id, label: e.title }))];

  return (
    <form action={formAction} className="space-y-4">
      {initialData && <input type="hidden" name="id" value={initialData.id} />}
      <Input name="title" label="Title" defaultValue={initialData?.title ?? ''} required />
      <Select name="status" label="Status" options={statusOptions} defaultValue={initialData?.status ?? 'pending'} />
      <Input name="address" label="Address" defaultValue={initialData?.address ?? ''} />
      <Input
        name="scheduledStart"
        type="datetime-local"
        label="Scheduled Start"
        defaultValue={toDatetimeLocal(initialData?.scheduledStart)}
      />
      <Input
        name="scheduledEnd"
        type="datetime-local"
        label="Scheduled End"
        defaultValue={toDatetimeLocal(initialData?.scheduledEnd)}
      />
      <Select
        name="customerId"
        label="Customer"
        options={customerOptions}
        defaultValue={initialData?.customerId ?? ''}
        required
      />
      <Select
        name="estimateId"
        label="Estimate"
        options={estimateOptions}
        defaultValue={initialData?.estimateId ?? ''}
      />
      <Input name="notes" label="Notes" defaultValue={initialData?.notes ?? ''} />
      {state?.error && <p className="text-sm text-danger">{state.error}</p>}
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? 'Saving…' : initialData ? 'Save Job' : 'Create Job'}
        </Button>
      </div>
    </form>
  );
}

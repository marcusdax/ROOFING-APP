'use client';

import { useActionState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { LeadStatus } from '@prisma/client';

type State = { error?: string; success?: boolean };

interface LeadFormProps {
  action: (state: State, formData: FormData) => Promise<State>;
  initialData?: {
    id: string;
    source: string | null;
    status: LeadStatus;
    estimatedValue: number | string | null;
    notes: string | null;
    customerId: string | null;
  };
  customers: { id: string; name: string }[];
  onSuccess?: () => void;
}

const statusOptions = Object.values(LeadStatus).map((s) => ({
  value: s,
  label: s.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
}));

export function LeadForm({ action, initialData, customers, onSuccess }: LeadFormProps) {
  const [state, formAction, pending] = useActionState(action, { error: '' });

  useEffect(() => {
    if (state?.success && onSuccess) {
      onSuccess();
    }
  }, [state, onSuccess]);

  const customerOptions = [
    { value: '', label: '— None —' },
    ...customers.map((c) => ({ value: c.id, label: c.name })),
  ];

  return (
    <form action={formAction} className="space-y-4">
      {initialData && <input type="hidden" name="id" value={initialData.id} />}
      <Input name="source" label="Source" defaultValue={initialData?.source ?? ''} />
      <Select
        name="status"
        label="Status"
        options={statusOptions}
        defaultValue={initialData?.status ?? 'new'}
      />
      <Input
        name="estimatedValue"
        type="number"
        step="0.01"
        label="Estimated Value"
        defaultValue={initialData?.estimatedValue ?? ''}
      />
      <Select
        name="customerId"
        label="Customer"
        options={customerOptions}
        defaultValue={initialData?.customerId ?? ''}
      />
      <Input name="notes" label="Notes" defaultValue={initialData?.notes ?? ''} />
      {state?.error && <p className="text-sm text-danger">{state.error}</p>}
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? 'Saving…' : initialData ? 'Save Lead' : 'Create Lead'}
        </Button>
      </div>
    </form>
  );
}

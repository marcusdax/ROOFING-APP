'use client';

import { useActionState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

type State = { error?: string; success?: boolean };

interface DocumentFormProps {
  action: (state: State, formData: FormData) => Promise<State>;
  jobs: { id: string; title: string }[];
  onSuccess?: () => void;
}

const entityOptions = [
  { value: 'estimate', label: 'Estimate' },
  { value: 'job', label: 'Job' },
  { value: 'invoice', label: 'Invoice' },
];

export function DocumentForm({ action, jobs, onSuccess }: DocumentFormProps) {
  const [state, formAction, pending] = useActionState(action, { error: '' });

  useEffect(() => {
    if (state?.success && onSuccess) {
      onSuccess();
    }
  }, [state, onSuccess]);

  const jobOptions = [{ value: '', label: '— None —' }, ...jobs.map((j) => ({ value: j.id, label: j.title }))];

  return (
    <form action={formAction} className="space-y-4">
      <Input name="name" label="Document Name" required />
      <Input name="url" type="url" label="Document URL" placeholder="https://..." required />
      <Select name="entityType" label="Entity Type" options={entityOptions} required />
      <Input name="entityId" label="Entity ID" required />
      <Select name="jobId" label="Related Job (optional)" options={jobOptions} />
      {state?.error && <p className="text-sm text-danger">{state.error}</p>}
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? 'Adding…' : 'Add Document'}
        </Button>
      </div>
    </form>
  );
}

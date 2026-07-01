'use client';

import { useActionState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

type State = { error?: string; success?: boolean };

interface PhotoFormProps {
  action: (state: State, formData: FormData) => Promise<State>;
  jobs: { id: string; title: string }[];
  onSuccess?: () => void;
}

export function PhotoForm({ action, jobs, onSuccess }: PhotoFormProps) {
  const [state, formAction, pending] = useActionState(action, { error: '' });

  useEffect(() => {
    if (state?.success && onSuccess) {
      onSuccess();
    }
  }, [state, onSuccess]);

  const jobOptions = jobs.map((j) => ({ value: j.id, label: j.title }));

  return (
    <form action={formAction} className="space-y-4">
      <Select name="jobId" label="Job" options={jobOptions} required />
      <Input name="url" type="url" label="Photo URL" placeholder="https://..." required />
      <Input name="caption" label="Caption" />
      {state?.error && <p className="text-sm text-danger">{state.error}</p>}
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? 'Adding…' : 'Add Photo'}
        </Button>
      </div>
    </form>
  );
}

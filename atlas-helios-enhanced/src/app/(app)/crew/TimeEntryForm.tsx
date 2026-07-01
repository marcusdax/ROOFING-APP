'use client';

import { useActionState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

type ActionResult = { error?: string; success?: boolean };

type TimeEntryAction = (state: ActionResult, formData: FormData) => Promise<ActionResult>;

export function TimeEntryForm({
  action,
  crew,
  jobs,
  onSuccess,
}: {
  action: TimeEntryAction;
  crew: { id: string; name: string }[];
  jobs: { id: string; title: string }[];
  onSuccess: () => void;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  useEffect(() => {
    if (state.success) onSuccess();
  }, [state.success, onSuccess]);

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          name="userId"
          label="Crew member"
          options={[{ value: '', label: 'Select crew member' }, ...crew.map((u) => ({ value: u.id, label: u.name }))]}
          required
        />
        <Select
          name="jobId"
          label="Job (optional)"
          options={[{ value: '', label: 'No job' }, ...jobs.map((j) => ({ value: j.id, label: j.title }))]}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input type="datetime-local" name="clockIn" label="Clock in" required />
        <Input type="datetime-local" name="clockOut" label="Clock out" />
      </div>
      <Input name="notes" label="Notes" placeholder="Optional notes" />
      {state.error && <p className="text-sm text-danger">{state.error}</p>}
      {state.success && <p className="text-sm text-success">Time entry recorded.</p>}
      <Button type="submit" disabled={pending}>
        Add Time Entry
      </Button>
    </form>
  );
}

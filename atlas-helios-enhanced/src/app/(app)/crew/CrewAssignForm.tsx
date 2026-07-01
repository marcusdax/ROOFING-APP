'use client';

import { useActionState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';

type ActionResult = { error?: string; success?: boolean };

type CrewAssignAction = (state: ActionResult, formData: FormData) => Promise<ActionResult>;

export function CrewAssignForm({
  action,
  crew,
  jobs,
  onSuccess,
}: {
  action: CrewAssignAction;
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
          label="Job"
          options={[{ value: '', label: 'Select job' }, ...jobs.map((j) => ({ value: j.id, label: j.title }))]}
          required
        />
      </div>
      {state.error && <p className="text-sm text-danger">{state.error}</p>}
      {state.success && <p className="text-sm text-success">Crew assigned to job.</p>}
      <Button type="submit" disabled={pending}>
        Assign to Job
      </Button>
    </form>
  );
}

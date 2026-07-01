'use client';

import { useActionState } from 'react';
import { Button } from '@/components/ui/Button';
import { removeCrewAssignment } from '@/lib/actions/crew-materials';

export function RemoveAssignmentForm({ assignmentId }: { assignmentId: string }) {
  const [state, formAction, pending] = useActionState(removeCrewAssignment, {});

  return (
    <form action={formAction} className="inline">
      <input type="hidden" name="id" value={assignmentId} />
      {state.error && <p className="text-xs text-danger">{state.error}</p>}
      <Button type="submit" variant="ghost" size="sm" disabled={pending}>
        Remove
      </Button>
    </form>
  );
}

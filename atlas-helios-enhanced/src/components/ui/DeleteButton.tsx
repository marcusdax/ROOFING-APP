'use client';

import { useActionState } from 'react';
import { Button } from './Button';

interface DeleteButtonProps {
  action: (state: { error?: string }, formData: FormData) => Promise<{ error?: string }>;
  id: string;
  label?: string;
}

export function DeleteButton({ action, id, label = 'Delete' }: DeleteButtonProps) {
  const [state, formAction, pending] = useActionState(action, { error: '' });

  return (
    <form action={formAction} className="inline-block">
      <input type="hidden" name="id" value={id} />
      <Button type="submit" variant="danger" size="sm" disabled={pending}>
        {pending ? 'Deleting…' : label}
      </Button>
      {state?.error && <p className="mt-1 text-xs text-danger">{state.error}</p>}
    </form>
  );
}

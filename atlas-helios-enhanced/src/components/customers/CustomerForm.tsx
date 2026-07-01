'use client';

import { useActionState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

type State = { error?: string; success?: boolean };

interface CustomerFormProps {
  action: (state: State, formData: FormData) => Promise<State>;
  initialData?: {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    zip: string | null;
    notes: string | null;
  };
  onSuccess?: () => void;
}

export function CustomerForm({ action, initialData, onSuccess }: CustomerFormProps) {
  const [state, formAction, pending] = useActionState(action, { error: '' });

  useEffect(() => {
    if (state?.success && onSuccess) {
      onSuccess();
    }
  }, [state, onSuccess]);

  return (
    <form action={formAction} className="space-y-4">
      {initialData && <input type="hidden" name="id" value={initialData.id} />}
      <Input name="name" label="Name" defaultValue={initialData?.name ?? ''} required />
      <Input name="email" type="email" label="Email" defaultValue={initialData?.email ?? ''} />
      <Input name="phone" type="tel" label="Phone" defaultValue={initialData?.phone ?? ''} />
      <Input name="address" label="Address" defaultValue={initialData?.address ?? ''} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Input name="city" label="City" defaultValue={initialData?.city ?? ''} />
        <Input name="state" label="State" defaultValue={initialData?.state ?? ''} />
        <Input name="zip" label="ZIP" defaultValue={initialData?.zip ?? ''} />
      </div>
      <Input name="notes" label="Notes" defaultValue={initialData?.notes ?? ''} />
      {state?.error && <p className="text-sm text-danger">{state.error}</p>}
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? 'Saving…' : initialData ? 'Save Customer' : 'Create Customer'}
        </Button>
      </div>
    </form>
  );
}

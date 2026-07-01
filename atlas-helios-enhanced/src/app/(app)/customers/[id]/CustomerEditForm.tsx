'use client';

import { useActionState } from 'react';
import { Customer } from '@prisma/client';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export function CustomerEditForm({
  customer,
  action,
}: {
  customer: Customer;
  action: (prevState: unknown, formData: FormData) => Promise<{ error?: string } | void>;
}) {
  const [state, formAction, pending] = useActionState(action, { error: '' });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Customer</CardTitle>
      </CardHeader>
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="id" value={customer.id} />
        <Input name="name" label="Name" defaultValue={customer.name} required />
        <Input name="email" type="email" label="Email" defaultValue={customer.email || ''} />
        <Input name="phone" type="tel" label="Phone" defaultValue={customer.phone || ''} />
        <Input name="address" label="Address" defaultValue={customer.address || ''} />
        <div className="grid grid-cols-3 gap-2">
          <Input name="city" label="City" defaultValue={customer.city || ''} />
          <Input name="state" label="State" defaultValue={customer.state || ''} />
          <Input name="zip" label="ZIP" defaultValue={customer.zip || ''} />
        </div>
        <Input name="notes" label="Notes" defaultValue={customer.notes || ''} />
        {state?.error && <p className="text-sm text-danger">{state.error}</p>}
        <div className="flex justify-end">
          <Button type="submit" disabled={pending}>
            {pending ? 'Saving…' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </Card>
  );
}

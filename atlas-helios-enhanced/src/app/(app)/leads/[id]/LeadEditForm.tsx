'use client';

import { useActionState } from 'react';
import { Lead, LeadStatus, Customer } from '@prisma/client';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

const statuses: LeadStatus[] = ['new', 'qualified', 'proposal', 'won', 'lost'];

export function LeadEditForm({
  lead,
  customers,
  action,
}: {
  lead: Lead & { customer: Customer | null };
  customers: Customer[];
  action: (prevState: unknown, formData: FormData) => Promise<{ error?: string } | void>;
}) {
  const [state, formAction, pending] = useActionState(action, { error: '' });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Lead</CardTitle>
      </CardHeader>
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="id" value={lead.id} />
        <Input name="source" label="Source" defaultValue={lead.source || ''} />
        <Select
          name="status"
          label="Status"
          options={statuses.map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))}
          defaultValue={lead.status}
        />
        <Input
          name="estimatedValue"
          type="number"
          step="0.01"
          label="Estimated Value"
          defaultValue={lead.estimatedValue?.toString() || ''}
        />
        <Select
          name="customerId"
          label="Link to Customer"
          options={[{ value: '', label: 'None' }, ...customers.map((c) => ({ value: c.id, label: c.name }))]}
          defaultValue={lead.customerId || ''}
        />
        <Input name="notes" label="Notes" defaultValue={lead.notes || ''} />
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

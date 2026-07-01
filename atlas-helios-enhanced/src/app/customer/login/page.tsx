'use client';

import { useActionState } from 'react';
import { customerLogin } from '@/lib/actions';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { HardHat } from 'lucide-react';

export default function CustomerLoginPage() {
  const [state, formAction, pending] = useActionState(customerLogin, { error: '' });

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <HardHat className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Atlas Helios</h1>
          <p className="text-sm text-muted">Sign in to your customer portal</p>
        </div>
        <form action={formAction} className="space-y-4">
          <Input name="email" type="email" label="Email" placeholder="customer@example.com" required />
          <Input name="password" type="password" label="Password" placeholder="••••••••" required />
          {state?.error && <p className="text-sm text-danger">{state.error}</p>}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </div>
    </div>
  );
}

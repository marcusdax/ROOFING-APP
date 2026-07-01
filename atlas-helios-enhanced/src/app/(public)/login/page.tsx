'use client';

import { useActionState } from 'react';
import { login } from '@/lib/actions';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { HardHat } from 'lucide-react';

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, { error: '' });

  return (
    <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-sm">
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <HardHat className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">Atlas Helios</h1>
        <p className="text-sm text-muted">Sign in to your staff account</p>
      </div>
      <form action={formAction} className="space-y-4">
        <Input name="email" type="email" label="Email" placeholder="admin@atlas.local" required />
        <Input name="password" type="password" label="Password" placeholder="••••••••" required />
        {state?.error && <p className="text-sm text-danger">{state.error}</p>}
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
      <div className="mt-6 rounded-lg bg-slate-50 p-3 text-xs text-muted">
        <p className="font-medium text-foreground">Demo accounts</p>
        <p>admin@atlas.local / password</p>
        <p>office@atlas.local / password</p>
        <p>estimator@atlas.local / password</p>
        <p>crew@atlas.local / password</p>
      </div>
    </div>
  );
}

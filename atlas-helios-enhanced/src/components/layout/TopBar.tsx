'use client';

import { Menu, LogOut } from 'lucide-react';
import { logout } from '@/lib/actions';

export function TopBar({ name }: { name: string }) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-card px-4 md:px-6">
      <div className="flex items-center gap-3 md:hidden">
        <button className="rounded p-2 text-muted hover:bg-slate-100">
          <Menu className="h-5 w-5" />
        </button>
        <span className="font-bold text-foreground">Atlas Helios</span>
      </div>
      <div className="hidden md:block" />
      <div className="flex items-center gap-4">
        <span className="hidden text-sm text-muted md:inline">{name}</span>
        <form action={logout}>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-slate-100 hover:text-foreground"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </form>
      </div>
    </header>
  );
}

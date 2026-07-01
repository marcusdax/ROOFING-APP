'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, HardHat, Receipt, Image as ImageIcon, LogOut } from 'lucide-react';
import { logout } from '@/lib/actions';

const nav = [
  { href: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/customer/jobs', label: 'Jobs', icon: HardHat },
  { href: '/customer/invoices', label: 'Invoices', icon: Receipt },
  { href: '/customer/photos', label: 'Photos', icon: ImageIcon },
];

export function PortalNav({ name }: { name: string }) {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col border-b border-border bg-card md:h-screen md:w-64 md:border-b-0 md:border-r">
      <div className="flex h-16 items-center border-b border-border px-6">
        <Link href="/customer/dashboard" className="text-xl font-bold tracking-tight text-foreground">
          Atlas <span className="text-accent">Helios</span>
        </Link>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active ? 'bg-accent/10 text-accent' : 'text-muted hover:bg-slate-100 hover:text-foreground'
              }`}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border p-4">
        <p className="text-sm font-medium text-foreground">{name}</p>
        <p className="text-xs text-muted">Customer Portal</p>
        <form action={logout} className="mt-3">
          <button
            type="submit"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-slate-100 hover:text-foreground"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </form>
      </div>
    </aside>
  );
}

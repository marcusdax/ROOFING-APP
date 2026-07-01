import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { UserRole } from '@prisma/client';
import { LogOut, LayoutDashboard, HardHat, Receipt, Image as ImageIcon } from 'lucide-react';
import { logout } from '@/lib/actions';

const nav = [
  { href: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/customer/jobs', label: 'Jobs', icon: HardHat },
  { href: '/customer/invoices', label: 'Invoices', icon: Receipt },
  { href: '/customer/photos', label: 'Photos', icon: ImageIcon },
];

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session.user || session.user.role !== UserRole.customer) {
    redirect('/customer/login');
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border bg-card px-4 py-3 md:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link href="/customer/dashboard" className="text-lg font-bold text-foreground">
            Atlas <span className="text-accent">Helios</span>
          </Link>
          <nav className="hidden gap-1 md:flex">
            {nav.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-slate-100 hover:text-foreground"
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted md:inline">{session.user.name}</span>
            <form action={logout}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-slate-100 hover:text-foreground"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="flex-1 bg-slate-50 p-4 md:p-6">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
      <nav className="flex justify-around border-t border-border bg-card p-2 md:hidden">
        {nav.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-1 rounded-lg p-2 text-xs font-medium text-muted hover:bg-slate-100 hover:text-foreground"
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

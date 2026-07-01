'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Target,
  FileText,
  HardHat,
  CalendarDays,
  Wrench,
  Receipt,
  Package,
  Image as ImageIcon,
  FolderOpen,
  Shield,
} from 'lucide-react';
import { UserRole } from '@prisma/client';
import { cn } from '@/lib/utils';

const nav = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard, roles: [UserRole.admin, UserRole.office, UserRole.estimator, UserRole.crew] },
  { href: '/customers', label: 'Customers', icon: Users, roles: [UserRole.admin, UserRole.office, UserRole.estimator] },
  { href: '/leads', label: 'Leads', icon: Target, roles: [UserRole.admin, UserRole.office, UserRole.estimator] },
  { href: '/estimates', label: 'Estimates', icon: FileText, roles: [UserRole.admin, UserRole.office, UserRole.estimator] },
  { href: '/jobs', label: 'Jobs', icon: HardHat, roles: [UserRole.admin, UserRole.office, UserRole.estimator, UserRole.crew] },
  { href: '/schedule', label: 'Schedule', icon: CalendarDays, roles: [UserRole.admin, UserRole.office, UserRole.estimator, UserRole.crew] },
  { href: '/crew', label: 'Crew', icon: Wrench, roles: [UserRole.admin, UserRole.office] },
  { href: '/invoices', label: 'Invoices', icon: Receipt, roles: [UserRole.admin, UserRole.office] },
  { href: '/materials', label: 'Materials', icon: Package, roles: [UserRole.admin, UserRole.office, UserRole.estimator] },
  { href: '/photos', label: 'Photos', icon: ImageIcon, roles: [UserRole.admin, UserRole.office, UserRole.estimator, UserRole.crew] },
  { href: '/documents', label: 'Documents', icon: FolderOpen, roles: [UserRole.admin, UserRole.office, UserRole.estimator, UserRole.crew] },
  { href: '/settings', label: 'Settings', icon: Shield, roles: [UserRole.admin] },
];

export function Sidebar({ role, name }: { role: UserRole; name: string }) {
  const pathname = usePathname();
  const items = nav.filter((item) => item.roles.includes(role));

  return (
    <aside className="hidden w-64 flex-col border-r border-border bg-card md:flex">
      <div className="flex h-16 items-center border-b border-border px-6">
        <Link href="/" className="text-xl font-bold tracking-tight text-foreground">
          Atlas <span className="text-accent">Helios</span>
        </Link>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                active ? 'bg-accent/10 text-accent' : 'text-muted hover:bg-slate-100 hover:text-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border p-4">
        <p className="text-sm font-medium text-foreground">{name}</p>
        <p className="text-xs capitalize text-muted">{role.replace('_', ' ')}</p>
      </div>
    </aside>
  );
}

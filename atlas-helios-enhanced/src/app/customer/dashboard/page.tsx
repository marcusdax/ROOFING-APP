import Link from 'next/link';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { UserRole } from '@prisma/client';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate } from '@/lib/format';
import { HardHat, Receipt, Image as ImageIcon } from 'lucide-react';

export default async function CustomerDashboardPage() {
  const session = await getSession();
  if (!session.user || session.user.role !== UserRole.customer) {
    redirect('/customer/login');
  }

  const customer = await prisma.customer.findUnique({
    where: { userId: session.user.id },
    include: {
      jobs: { orderBy: { createdAt: 'desc' }, take: 5 },
      invoices: { orderBy: { createdAt: 'desc' }, take: 5, include: { payments: true } },
      _count: { select: { photos: true } },
    },
  });

  if (!customer) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-center">
        <h1 className="text-xl font-bold text-foreground">Welcome, {session.user.name}</h1>
        <p className="mt-2 text-sm text-muted">Your account is not linked to a customer profile yet.</p>
      </div>
    );
  }

  const recentPhotos = await prisma.photo.findMany({
    where: { job: { customerId: customer.id } },
    orderBy: { uploadedAt: 'desc' },
    take: 4,
    include: { job: true },
  });

  const totalOwed = customer.invoices.reduce((sum, inv) => {
    const paid = inv.payments.reduce((p, pay) => p + Number(pay.amount), 0);
    return sum + Math.max(0, Number(inv.amount) - paid);
  }, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Welcome back, {customer.name}</h1>
        <p className="text-sm text-muted">Here is the latest on your roofing projects.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active Jobs" value={customer.jobs.length} icon={HardHat} />
        <StatCard label="Open Invoices" value={customer.invoices.length} icon={Receipt} />
        <StatCard label="Amount Owed" value={formatCurrency(totalOwed)} icon={Receipt} />
        <StatCard label="Photos" value={customer._count.photos} icon={ImageIcon} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Jobs</CardTitle>
          </CardHeader>
          <div className="space-y-3">
            {customer.jobs.map((job) => (
              <div key={job.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <p className="font-medium text-foreground">{job.title}</p>
                  <p className="text-xs text-muted">{formatDate(job.scheduledStart)}</p>
                </div>
                <Badge variant={job.status === 'in_progress' ? 'warning' : job.status === 'completed' ? 'success' : 'default'}>
                  {job.status.replace('_', ' ')}
                </Badge>
              </div>
            ))}
            {customer.jobs.length === 0 && <p className="text-sm text-muted">No jobs yet.</p>}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Invoices</CardTitle>
          </CardHeader>
          <div className="space-y-3">
            {customer.invoices.map((invoice) => {
              const paid = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0);
              const balance = Math.max(0, Number(invoice.amount) - paid);
              return (
                <div key={invoice.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <p className="font-medium text-foreground">{formatCurrency(Number(invoice.amount))}</p>
                    <p className="text-xs text-muted">Due {formatDate(invoice.dueDate)}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant={invoice.status === 'paid' ? 'success' : invoice.status === 'overdue' ? 'danger' : 'warning'}>
                      {invoice.status}
                    </Badge>
                    {balance > 0 && <p className="mt-1 text-xs text-danger">Balance {formatCurrency(balance)}</p>}
                  </div>
                </div>
              );
            })}
            {customer.invoices.length === 0 && <p className="text-sm text-muted">No invoices yet.</p>}
          </div>
        </Card>
      </div>

      {recentPhotos.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Photos</CardTitle>
          </CardHeader>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentPhotos.map((photo) => (
              <a key={photo.id} href={photo.url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-lg border border-border">
                <img src={photo.url} alt={photo.caption || 'Job photo'} className="h-40 w-full object-cover" />
                <div className="p-2 text-xs text-muted">{photo.job.title}</div>
              </a>
            ))}
          </div>
          <div className="mt-4 text-right">
            <Link href="/customer/photos" className="text-sm font-medium text-accent hover:underline">
              View all photos
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}

function StatCard({ label, value, icon: Icon }: { label: string; value: string | number; icon: React.ElementType }) {
  return (
    <Card className="flex items-center gap-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-sm text-muted">{label}</p>
        <p className="text-2xl font-bold text-foreground">{value}</p>
      </div>
    </Card>
  );
}

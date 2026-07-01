import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate } from '@/lib/format';
import { DollarSign, Users, FileText, HardHat, Receipt, AlertCircle } from 'lucide-react';

export default async function DashboardPage() {
  const user = await requireStaff();

  const [leadCount, estimateCount, jobCount, invoiceSum] = await Promise.all([
    prisma.lead.count({ where: { status: { in: ['new', 'qualified', 'proposal'] } } }),
    prisma.estimate.count({ where: { status: { in: ['draft', 'sent'] } } }),
    prisma.job.count({ where: { status: { in: ['pending', 'scheduled', 'in_progress'] } } }),
    prisma.invoice.aggregate({ where: { status: { in: ['sent', 'overdue'] } }, _sum: { amount: true } }),
  ]);

  const recentJobs = await prisma.job.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: { customer: true },
  });

  const overdueInvoices = await prisma.invoice.findMany({
    where: { status: 'sent', dueDate: { lt: new Date() } },
    take: 5,
    include: { customer: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Welcome back, {user.name}</h1>
        <p className="text-sm text-muted">Here is what is happening across your roofing business today.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Open Leads" value={leadCount} icon={Users} />
        <StatCard label="Pending Estimates" value={estimateCount} icon={FileText} />
        <StatCard label="Active Jobs" value={jobCount} icon={HardHat} />
        <StatCard label="Outstanding Invoices" value={formatCurrency(invoiceSum._sum.amount ?? 0)} icon={DollarSign} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Jobs</CardTitle>
          </CardHeader>
          <div className="space-y-3">
            {recentJobs.map((job) => (
              <div key={job.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <p className="font-medium text-foreground">{job.title}</p>
                  <p className="text-xs text-muted">{job.customer.name}</p>
                </div>
                <Badge variant={job.status === 'in_progress' ? 'warning' : 'default'}>{job.status.replace('_', ' ')}</Badge>
              </div>
            ))}
            {recentJobs.length === 0 && <p className="text-sm text-muted">No jobs yet.</p>}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Overdue Invoices</CardTitle>
          </CardHeader>
          <div className="space-y-3">
            {overdueInvoices.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <p className="font-medium text-foreground">{inv.customer.name}</p>
                  <p className="text-xs text-muted">Due {formatDate(inv.dueDate)}</p>
                </div>
                <span className="font-semibold text-danger">{formatCurrency(inv.amount)}</span>
              </div>
            ))}
            {overdueInvoices.length === 0 && (
              <div className="flex items-center gap-2 text-sm text-success">
                <AlertCircle className="h-4 w-4" />
                No overdue invoices.
              </div>
            )}
          </div>
        </Card>
      </div>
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

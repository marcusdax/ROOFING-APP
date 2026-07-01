import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ModalButton } from '@/components/ui/ModalButton';
import { DeleteButton } from '@/components/ui/DeleteButton';
import { CustomerForm } from '@/components/customers/CustomerForm';
import { updateCustomer, deleteCustomer } from '@/lib/actions/customer-portal';
import { formatCurrency, formatDate } from '@/lib/format';
import { ArrowLeft, Mail, Phone, MapPin } from 'lucide-react';

export default async function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { id } = await params;

  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      leads: { orderBy: { createdAt: 'desc' } },
      estimates: { orderBy: { createdAt: 'desc' } },
      jobs: { orderBy: { createdAt: 'desc' } },
      invoices: { orderBy: { createdAt: 'desc' } },
    },
  });

  if (!customer) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-muted">
        <Link href="/customers" className="inline-flex items-center hover:text-foreground">
          <ArrowLeft className="mr-1 h-4 w-4" /> Customers
        </Link>
        <span>/</span>
        <span className="text-foreground">{customer.name}</span>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{customer.name}</h1>
          <div className="mt-1 flex flex-wrap gap-3 text-sm text-muted">
            {customer.email && (
              <span className="inline-flex items-center gap-1">
                <Mail className="h-3.5 w-3.5" /> {customer.email}
              </span>
            )}
            {customer.phone && (
              <span className="inline-flex items-center gap-1">
                <Phone className="h-3.5 w-3.5" /> {customer.phone}
              </span>
            )}
            {[customer.address, customer.city, customer.state, customer.zip]
              .filter(Boolean)
              .join(', ') && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {[customer.address, customer.city, customer.state, customer.zip].filter(Boolean).join(', ')}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ModalButton
            title="Edit Customer"
            openButton={<Button variant="outline">Edit</Button>}
          >
            {(close) => <CustomerForm action={updateCustomer} initialData={customer} onSuccess={close} />}
          </ModalButton>
          <DeleteButton action={deleteCustomer} id={customer.id} />
        </div>
      </div>

      {customer.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <p className="text-sm text-foreground whitespace-pre-line">{customer.notes}</p>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Leads</CardTitle>
          </CardHeader>
          <div className="space-y-3">
            {customer.leads.map((lead) => (
              <div key={lead.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <p className="font-medium text-foreground">{lead.source || 'Unknown source'}</p>
                  <p className="text-xs text-muted">{formatDate(lead.createdAt)}</p>
                </div>
                <Badge variant={lead.status === 'won' ? 'success' : lead.status === 'lost' ? 'danger' : 'default'}>
                  {lead.status.replace('_', ' ')}
                </Badge>
              </div>
            ))}
            {customer.leads.length === 0 && <p className="text-sm text-muted">No leads.</p>}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Estimates</CardTitle>
          </CardHeader>
          <div className="space-y-3">
            {customer.estimates.map((estimate) => (
              <div key={estimate.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <Link href={`/estimates/${estimate.id}`} className="font-medium text-foreground hover:text-accent">
                    {estimate.title}
                  </Link>
                  <p className="text-xs text-muted">{formatDate(estimate.createdAt)}</p>
                </div>
                <span className="text-sm font-medium text-foreground">{formatCurrency(Number(estimate.totalAmount))}</span>
              </div>
            ))}
            {customer.estimates.length === 0 && <p className="text-sm text-muted">No estimates.</p>}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Jobs</CardTitle>
          </CardHeader>
          <div className="space-y-3">
            {customer.jobs.map((job) => (
              <div key={job.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <Link href={`/jobs/${job.id}`} className="font-medium text-foreground hover:text-accent">
                    {job.title}
                  </Link>
                  <p className="text-xs text-muted">{formatDate(job.scheduledStart)}</p>
                </div>
                <Badge variant={job.status === 'in_progress' ? 'warning' : job.status === 'completed' ? 'success' : 'default'}>
                  {job.status.replace('_', ' ')}
                </Badge>
              </div>
            ))}
            {customer.jobs.length === 0 && <p className="text-sm text-muted">No jobs.</p>}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Invoices</CardTitle>
          </CardHeader>
          <div className="space-y-3">
            {customer.invoices.map((invoice) => (
              <div key={invoice.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <p className="font-medium text-foreground">{formatCurrency(Number(invoice.amount))}</p>
                  <p className="text-xs text-muted">Due {formatDate(invoice.dueDate)}</p>
                </div>
                <Badge variant={invoice.status === 'paid' ? 'success' : invoice.status === 'overdue' ? 'danger' : 'warning'}>
                  {invoice.status}
                </Badge>
              </div>
            ))}
            {customer.invoices.length === 0 && <p className="text-sm text-muted">No invoices.</p>}
          </div>
        </Card>
      </div>
    </div>
  );
}

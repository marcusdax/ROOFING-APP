import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ModalButton } from '@/components/ui/ModalButton';
import { DeleteButton } from '@/components/ui/DeleteButton';
import { LeadForm } from '@/components/leads/LeadForm';
import { updateLead, deleteLead } from '@/lib/actions/customer-portal';
import { formatCurrency, formatDate } from '@/lib/format';
import { ArrowLeft } from 'lucide-react';

const statusBadge: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  new: 'info',
  qualified: 'default',
  proposal: 'warning',
  won: 'success',
  lost: 'danger',
};

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { id } = await params;

  const [lead, customers] = await Promise.all([
    prisma.lead.findUnique({ where: { id }, include: { customer: true } }),
    prisma.customer.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
  ]);

  if (!lead) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-muted">
        <Link href="/leads" className="inline-flex items-center hover:text-foreground">
          <ArrowLeft className="mr-1 h-4 w-4" /> Leads
        </Link>
        <span>/</span>
        <span className="text-foreground">Lead Details</span>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{lead.source || 'Lead'}</h1>
          <p className="text-sm text-muted">Created {formatDate(lead.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          <ModalButton title="Edit Lead" openButton={<Button variant="outline">Edit</Button>}>
            {(close) => <LeadForm action={updateLead} initialData={lead} customers={customers} onSuccess={close} />}
          </ModalButton>
          <DeleteButton action={deleteLead} id={lead.id} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Status</CardTitle>
          </CardHeader>
          <Badge variant={statusBadge[lead.status] || 'default'} className="text-sm">
            {lead.status.replace('_', ' ')}
          </Badge>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Estimated Value</CardTitle>
          </CardHeader>
          <p className="text-2xl font-bold text-foreground">
            {lead.estimatedValue ? formatCurrency(Number(lead.estimatedValue)) : '—'}
          </p>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Customer</CardTitle>
          </CardHeader>
          <p className="text-foreground">
            {lead.customer ? (
              <Link href={`/customers/${lead.customer.id}`} className="text-accent hover:underline">
                {lead.customer.name}
              </Link>
            ) : (
              '—'
            )}
          </p>
        </Card>
      </div>

      {lead.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <p className="text-sm text-foreground whitespace-pre-line">{lead.notes}</p>
        </Card>
      )}
    </div>
  );
}

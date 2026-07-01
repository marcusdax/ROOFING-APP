import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { ModalButton } from '@/components/ui/ModalButton';
import { LeadForm } from '@/components/leads/LeadForm';
import { createLead } from '@/lib/actions/customer-portal';
import { formatCurrency, formatDate } from '@/lib/format';
import { Search, Plus, ChevronRight } from 'lucide-react';

const statusBadge: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  new: 'info',
  qualified: 'default',
  proposal: 'warning',
  won: 'success',
  lost: 'danger',
};

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireStaff();
  const { q } = await searchParams;
  const query = q ? q.trim() : '';

  const [leads, customers] = await Promise.all([
    prisma.lead.findMany({
      where: query
        ? {
            OR: [
              { source: { contains: query, mode: 'insensitive' } },
              { notes: { contains: query, mode: 'insensitive' } },
              { customer: { name: { contains: query, mode: 'insensitive' } } },
            ],
          }
        : undefined,
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { customer: true },
    }),
    prisma.customer.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Leads</h1>
          <p className="text-sm text-muted">Track potential work from first contact to close.</p>
        </div>
        <ModalButton
          title="New Lead"
          openButton={
            <Button>
              <Plus className="mr-1.5 h-4 w-4" />
              New Lead
            </Button>
          }
        >
          {(close) => <LeadForm action={createLead} customers={customers} onSuccess={close} />}
        </ModalButton>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search</CardTitle>
        </CardHeader>
        <form method="get" className="flex gap-2">
          <Input name="q" placeholder="Search leads…" defaultValue={query} className="max-w-sm" />
          <Button type="submit" variant="outline">
            <Search className="mr-1.5 h-4 w-4" />
            Search
          </Button>
        </form>
      </Card>

      <Table>
        <Thead>
          <Tr>
            <Th>Source</Th>
            <Th>Status</Th>
            <Th>Estimated Value</Th>
            <Th>Customer</Th>
            <Th>Created</Th>
            <Th className="text-right">Actions</Th>
          </Tr>
        </Thead>
        <Tbody>
          {leads.map((lead) => (
            <Tr key={lead.id}>
              <Td>{lead.source || '—'}</Td>
              <Td>
                <Badge variant={statusBadge[lead.status] || 'default'}>{lead.status.replace('_', ' ')}</Badge>
              </Td>
              <Td className="text-muted">{lead.estimatedValue ? formatCurrency(Number(lead.estimatedValue)) : '—'}</Td>
              <Td className="text-muted">{lead.customer ? lead.customer.name : '—'}</Td>
              <Td className="text-muted">{formatDate(lead.createdAt)}</Td>
              <Td className="text-right">
                <Link
                  href={`/leads/${lead.id}`}
                  className="inline-flex items-center text-sm font-medium text-accent hover:underline"
                >
                  View <ChevronRight className="ml-0.5 h-4 w-4" />
                </Link>
              </Td>
            </Tr>
          ))}
          {leads.length === 0 && (
            <Tr>
              <Td colSpan={6} className="text-center text-muted">
                No leads found.
              </Td>
            </Tr>
          )}
        </Tbody>
      </Table>
    </div>
  );
}

import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { ModalButton } from '@/components/ui/ModalButton';
import { EstimateForm } from '@/components/estimates/EstimateForm';
import { createEstimate } from '@/lib/actions/customer-portal';
import { formatCurrency, formatDate } from '@/lib/format';
import { Search, Plus, ChevronRight } from 'lucide-react';

const statusBadge: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  draft: 'default',
  sent: 'info',
  approved: 'success',
  declined: 'danger',
};

export default async function EstimatesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireStaff();
  const { q } = await searchParams;
  const query = q ? q.trim() : '';

  const [estimates, customers] = await Promise.all([
    prisma.estimate.findMany({
      where: query
        ? {
            OR: [
              { title: { contains: query, mode: 'insensitive' } },
              { description: { contains: query, mode: 'insensitive' } },
              { customer: { name: { contains: query, mode: 'insensitive' } } },
            ],
          }
        : undefined,
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { customer: true, lineItems: true },
    }),
    prisma.customer.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Estimates</h1>
          <p className="text-sm text-muted">Create and manage project estimates.</p>
        </div>
        <ModalButton
          title="New Estimate"
          openButton={
            <Button>
              <Plus className="mr-1.5 h-4 w-4" />
              New Estimate
            </Button>
          }
        >
          {(close) => <EstimateForm action={createEstimate} customers={customers} onSuccess={close} />}
        </ModalButton>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search</CardTitle>
        </CardHeader>
        <form method="get" className="flex gap-2">
          <Input name="q" placeholder="Search estimates…" defaultValue={query} className="max-w-sm" />
          <Button type="submit" variant="outline">
            <Search className="mr-1.5 h-4 w-4" />
            Search
          </Button>
        </form>
      </Card>

      <Table>
        <Thead>
          <Tr>
            <Th>Title</Th>
            <Th>Customer</Th>
            <Th>Status</Th>
            <Th>Total</Th>
            <Th>Created</Th>
            <Th className="text-right">Actions</Th>
          </Tr>
        </Thead>
        <Tbody>
          {estimates.map((estimate) => (
            <Tr key={estimate.id}>
              <Td>
                <Link href={`/estimates/${estimate.id}`} className="font-medium text-foreground hover:text-accent">
                  {estimate.title}
                </Link>
              </Td>
              <Td className="text-muted">{estimate.customer.name}</Td>
              <Td>
                <Badge variant={statusBadge[estimate.status] || 'default'}>{estimate.status}</Badge>
              </Td>
              <Td className="text-foreground">{formatCurrency(Number(estimate.totalAmount))}</Td>
              <Td className="text-muted">{formatDate(estimate.createdAt)}</Td>
              <Td className="text-right">
                <Link
                  href={`/estimates/${estimate.id}`}
                  className="inline-flex items-center text-sm font-medium text-accent hover:underline"
                >
                  View <ChevronRight className="ml-0.5 h-4 w-4" />
                </Link>
              </Td>
            </Tr>
          ))}
          {estimates.length === 0 && (
            <Tr>
              <Td colSpan={6} className="text-center text-muted">
                No estimates found.
              </Td>
            </Tr>
          )}
        </Tbody>
      </Table>
    </div>
  );
}

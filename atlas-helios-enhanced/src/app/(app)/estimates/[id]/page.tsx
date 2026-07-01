import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { ModalButton } from '@/components/ui/ModalButton';
import { DeleteButton } from '@/components/ui/DeleteButton';
import { EstimateForm } from '@/components/estimates/EstimateForm';
import { updateEstimate, deleteEstimate } from '@/lib/actions/customer-portal';
import { formatCurrency, formatDate } from '@/lib/format';
import { ArrowLeft } from 'lucide-react';

const statusBadge: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  draft: 'default',
  sent: 'info',
  approved: 'success',
  declined: 'danger',
};

export default async function EstimateDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { id } = await params;

  const [estimate, customers] = await Promise.all([
    prisma.estimate.findUnique({
      where: { id },
      include: { customer: true, lineItems: { orderBy: { id: 'asc' } } },
    }),
    prisma.customer.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
  ]);

  if (!estimate) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-muted">
        <Link href="/estimates" className="inline-flex items-center hover:text-foreground">
          <ArrowLeft className="mr-1 h-4 w-4" /> Estimates
        </Link>
        <span>/</span>
        <span className="text-foreground">{estimate.title}</span>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{estimate.title}</h1>
          <p className="text-sm text-muted">{formatDate(estimate.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          <ModalButton title="Edit Estimate" openButton={<Button variant="outline">Edit</Button>}>
            {(close) => (
              <EstimateForm action={updateEstimate} initialData={estimate} customers={customers} onSuccess={close} />
            )}
          </ModalButton>
          <DeleteButton action={deleteEstimate} id={estimate.id} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Customer</CardTitle>
          </CardHeader>
          <Link href={`/customers/${estimate.customer.id}`} className="text-accent hover:underline">
            {estimate.customer.name}
          </Link>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Status</CardTitle>
          </CardHeader>
          <Badge variant={statusBadge[estimate.status] || 'default'}>{estimate.status}</Badge>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total</CardTitle>
          </CardHeader>
          <p className="text-2xl font-bold text-foreground">{formatCurrency(Number(estimate.totalAmount))}</p>
        </Card>
      </div>

      {estimate.description && (
        <Card>
          <CardHeader>
            <CardTitle>Description</CardTitle>
          </CardHeader>
          <p className="text-sm text-foreground whitespace-pre-line">{estimate.description}</p>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Line Items</CardTitle>
        </CardHeader>
        <Table>
          <Thead>
            <Tr>
              <Th>Description</Th>
              <Th className="text-right">Quantity</Th>
              <Th className="text-right">Unit Price</Th>
              <Th className="text-right">Total</Th>
            </Tr>
          </Thead>
          <Tbody>
            {estimate.lineItems.map((item) => (
              <Tr key={item.id}>
                <Td>{item.description}</Td>
                <Td className="text-right">{item.quantity}</Td>
                <Td className="text-right">{formatCurrency(Number(item.unitPrice))}</Td>
                <Td className="text-right">{formatCurrency(Number(item.total))}</Td>
              </Tr>
            ))}
            {estimate.lineItems.length === 0 && (
              <Tr>
                <Td colSpan={4} className="text-center text-muted">
                  No line items.
                </Td>
              </Tr>
            )}
          </Tbody>
        </Table>
      </Card>
    </div>
  );
}

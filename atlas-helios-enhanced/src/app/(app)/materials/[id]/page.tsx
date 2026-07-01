import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { formatCurrency, formatDate } from '@/lib/format';
import { EditMaterialOrderForm } from './EditMaterialOrderForm';

function statusVariant(status: string) {
  switch (status) {
    case 'delivered':
      return 'success';
    case 'ordered':
      return 'info';
    case 'cancelled':
      return 'danger';
    default:
      return 'warning';
  }
}

export default async function MaterialOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { id } = await params;

  const order = await prisma.materialOrder.findUnique({
    where: { id },
    include: { lineItems: true },
  });

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{order.supplier}</h1>
        <p className="text-sm text-muted">
          Order #{order.id.slice(0, 8)} · <Badge variant={statusVariant(order.status)}>{order.status}</Badge>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted">Total</CardTitle>
          </CardHeader>
          <p className="text-2xl font-bold text-foreground">{formatCurrency(order.total.toNumber())}</p>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted">Ordered</CardTitle>
          </CardHeader>
          <p className="text-2xl font-bold text-foreground">{formatDate(order.orderedAt)}</p>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted">Delivered</CardTitle>
          </CardHeader>
          <p className="text-2xl font-bold text-foreground">{formatDate(order.deliveredAt)}</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Line Items</CardTitle>
        </CardHeader>
        <Table>
          <Thead>
            <Tr>
              <Th>Material</Th>
              <Th>Quantity</Th>
              <Th>Unit Cost</Th>
              <Th className="text-right">Total</Th>
            </Tr>
          </Thead>
          <Tbody>
            {order.lineItems.map((item) => (
              <Tr key={item.id}>
                <Td>{item.materialName}</Td>
                <Td>{item.quantity}</Td>
                <Td>{formatCurrency(item.unitCost.toNumber())}</Td>
                <Td className="text-right">{formatCurrency(item.total.toNumber())}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Edit Order</CardTitle>
        </CardHeader>
        <EditMaterialOrderForm
          order={{
            id: order.id,
            supplier: order.supplier,
            status: order.status,
            total: order.total.toNumber(),
            orderedAt: order.orderedAt,
            deliveredAt: order.deliveredAt,
          }}
          initialItems={order.lineItems}
        />
      </Card>
    </div>
  );
}

import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { formatCurrency, formatDate } from '@/lib/format';
import { MaterialOrderForm } from './MaterialOrderForm';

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

export default async function MaterialsPage() {
  await requireStaff();

  const orders = await prisma.materialOrder.findMany({
    orderBy: { createdAt: 'desc' },
    include: { lineItems: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Material Orders</h1>
        <p className="text-sm text-muted">Track supplier orders and deliveries.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create Order</CardTitle>
        </CardHeader>
        <MaterialOrderForm />
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
        </CardHeader>
        {orders.length === 0 ? (
          <p className="text-sm text-muted">No material orders yet.</p>
        ) : (
          <Table>
            <Thead>
              <Tr>
                <Th>Supplier</Th>
                <Th>Status</Th>
                <Th>Items</Th>
                <Th>Total</Th>
                <Th>Ordered</Th>
                <Th>Delivered</Th>
              </Tr>
            </Thead>
            <Tbody>
              {orders.map((order) => (
                <Tr key={order.id}>
                  <Td>
                    <Link href={`/materials/${order.id}`} className="font-medium text-accent hover:underline">
                      {order.supplier}
                    </Link>
                  </Td>
                  <Td>
                    <Badge variant={statusVariant(order.status)}>{order.status}</Badge>
                  </Td>
                  <Td>{order.lineItems.length}</Td>
                  <Td>{formatCurrency(order.total.toNumber())}</Td>
                  <Td>{formatDate(order.orderedAt)}</Td>
                  <Td>{formatDate(order.deliveredAt)}</Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        )}
      </Card>
    </div>
  );
}

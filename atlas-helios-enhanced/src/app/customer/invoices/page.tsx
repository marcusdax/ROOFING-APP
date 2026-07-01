import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { UserRole } from '@prisma/client';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { formatCurrency, formatDate } from '@/lib/format';

export default async function CustomerInvoicesPage() {
  const session = await getSession();
  if (!session.user || session.user.role !== UserRole.customer) {
    redirect('/customer/login');
  }

  const customer = await prisma.customer.findUnique({
    where: { userId: session.user.id },
    include: {
      invoices: {
        orderBy: { createdAt: 'desc' },
        include: { payments: true, job: true },
      },
    },
  });

  const invoices = customer?.invoices ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">My Invoices</h1>
        <p className="text-sm text-muted">View invoices and payments.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Invoices</CardTitle>
        </CardHeader>
        <Table>
          <Thead>
            <Tr>
              <Th>Amount</Th>
              <Th>Status</Th>
              <Th>Due Date</Th>
              <Th>Job</Th>
              <Th>Paid</Th>
              <Th>Balance</Th>
            </Tr>
          </Thead>
          <Tbody>
            {invoices.map((invoice) => {
              const paid = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0);
              const balance = Math.max(0, Number(invoice.amount) - paid);
              return (
                <Tr key={invoice.id}>
                  <Td className="font-medium text-foreground">{formatCurrency(Number(invoice.amount))}</Td>
                  <Td>
                    <Badge variant={invoice.status === 'paid' ? 'success' : invoice.status === 'overdue' ? 'danger' : 'warning'}>
                      {invoice.status}
                    </Badge>
                  </Td>
                  <Td className="text-muted">{formatDate(invoice.dueDate)}</Td>
                  <Td className="text-muted">{invoice.job ? invoice.job.title : '—'}</Td>
                  <Td className="text-muted">{formatCurrency(paid)}</Td>
                  <Td className={balance > 0 ? 'text-danger' : 'text-success'}>{formatCurrency(balance)}</Td>
                </Tr>
              );
            })}
            {invoices.length === 0 && (
              <Tr>
                <Td colSpan={6} className="text-center text-muted">
                  No invoices found.
                </Td>
              </Tr>
            )}
          </Tbody>
        </Table>
      </Card>

      {invoices.some((inv) => inv.payments.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle>Payments</CardTitle>
          </CardHeader>
          <Table>
            <Thead>
              <Tr>
                <Th>Date</Th>
                <Th>Amount</Th>
                <Th>Method</Th>
              </Tr>
            </Thead>
            <Tbody>
              {invoices
                .flatMap((inv) =>
                  inv.payments.map((payment) => ({ ...payment, invoiceAmount: inv.amount }))
                )
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((payment) => (
                  <Tr key={payment.id}>
                    <Td className="text-muted">{formatDate(payment.createdAt)}</Td>
                    <Td className="font-medium text-foreground">{formatCurrency(Number(payment.amount))}</Td>
                    <Td className="text-muted uppercase">{payment.method}</Td>
                  </Tr>
                ))}
            </Tbody>
          </Table>
        </Card>
      )}
    </div>
  );
}

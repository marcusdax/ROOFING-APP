import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { ModalButton } from '@/components/ui/ModalButton';
import { CustomerForm } from '@/components/customers/CustomerForm';
import { createCustomer } from '@/lib/actions/customer-portal';
import { Search, Plus, ChevronRight } from 'lucide-react';

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireStaff();
  const { q } = await searchParams;
  const query = q ? q.trim() : '';

  const customers = await prisma.customer.findMany({
    where: query
      ? {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } },
            { phone: { contains: query, mode: 'insensitive' } },
          ],
        }
      : undefined,
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Customers</h1>
          <p className="text-sm text-muted">Manage your customer records.</p>
        </div>
        <ModalButton
          title="New Customer"
          openButton={
            <Button>
              <Plus className="mr-1.5 h-4 w-4" />
              New Customer
            </Button>
          }
        >
          {(close) => <CustomerForm action={createCustomer} onSuccess={close} />}
        </ModalButton>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search</CardTitle>
        </CardHeader>
        <form method="get" className="flex gap-2">
          <Input name="q" placeholder="Search customers…" defaultValue={query} className="max-w-sm" />
          <Button type="submit" variant="outline">
            <Search className="mr-1.5 h-4 w-4" />
            Search
          </Button>
        </form>
      </Card>

      <Table>
        <Thead>
          <Tr>
            <Th>Name</Th>
            <Th>Email</Th>
            <Th>Phone</Th>
            <Th>Location</Th>
            <Th className="text-right">Actions</Th>
          </Tr>
        </Thead>
        <Tbody>
          {customers.map((customer) => (
            <Tr key={customer.id}>
              <Td>
                <Link href={`/customers/${customer.id}`} className="font-medium text-foreground hover:text-accent">
                  {customer.name}
                </Link>
              </Td>
              <Td className="text-muted">{customer.email || '—'}</Td>
              <Td className="text-muted">{customer.phone || '—'}</Td>
              <Td className="text-muted">
                {[customer.city, customer.state].filter(Boolean).join(', ') || '—'}
              </Td>
              <Td className="text-right">
                <Link
                  href={`/customers/${customer.id}`}
                  className="inline-flex items-center text-sm font-medium text-accent hover:underline"
                >
                  View <ChevronRight className="ml-0.5 h-4 w-4" />
                </Link>
              </Td>
            </Tr>
          ))}
          {customers.length === 0 && (
            <Tr>
              <Td colSpan={5} className="text-center text-muted">
                No customers found.
              </Td>
            </Tr>
          )}
        </Tbody>
      </Table>
    </div>
  );
}

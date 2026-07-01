import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { ModalButton } from '@/components/ui/ModalButton';
import { JobForm } from '@/components/jobs/JobForm';
import { createJob } from '@/lib/actions/customer-portal';
import { formatDate } from '@/lib/format';
import { Search, Plus, ChevronRight } from 'lucide-react';

const statusBadge: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  pending: 'default',
  scheduled: 'info',
  in_progress: 'warning',
  completed: 'success',
  cancelled: 'danger',
};

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireStaff();
  const { q } = await searchParams;
  const query = q ? q.trim() : '';

  const [jobs, customers, estimates] = await Promise.all([
    prisma.job.findMany({
      where: query
        ? {
            OR: [
              { title: { contains: query, mode: 'insensitive' } },
              { address: { contains: query, mode: 'insensitive' } },
              { customer: { name: { contains: query, mode: 'insensitive' } } },
            ],
          }
        : undefined,
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { customer: true, estimate: true },
    }),
    prisma.customer.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
    prisma.estimate.findMany({
      where: { status: { in: ['approved', 'sent'] } },
      orderBy: { createdAt: 'desc' },
      select: { id: true, title: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Jobs</h1>
          <p className="text-sm text-muted">Track active and completed roofing jobs.</p>
        </div>
        <ModalButton
          title="New Job"
          openButton={
            <Button>
              <Plus className="mr-1.5 h-4 w-4" />
              New Job
            </Button>
          }
        >
          {(close) => <JobForm action={createJob} customers={customers} estimates={estimates} onSuccess={close} />}
        </ModalButton>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search</CardTitle>
        </CardHeader>
        <form method="get" className="flex gap-2">
          <Input name="q" placeholder="Search jobs…" defaultValue={query} className="max-w-sm" />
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
            <Th>Scheduled</Th>
            <Th>Estimate</Th>
            <Th className="text-right">Actions</Th>
          </Tr>
        </Thead>
        <Tbody>
          {jobs.map((job) => (
            <Tr key={job.id}>
              <Td>
                <Link href={`/jobs/${job.id}`} className="font-medium text-foreground hover:text-accent">
                  {job.title}
                </Link>
              </Td>
              <Td className="text-muted">{job.customer.name}</Td>
              <Td>
                <Badge variant={statusBadge[job.status] || 'default'}>{job.status.replace('_', ' ')}</Badge>
              </Td>
              <Td className="text-muted">{formatDate(job.scheduledStart)}</Td>
              <Td className="text-muted">{job.estimate ? job.estimate.title : '—'}</Td>
              <Td className="text-right">
                <Link
                  href={`/jobs/${job.id}`}
                  className="inline-flex items-center text-sm font-medium text-accent hover:underline"
                >
                  View <ChevronRight className="ml-0.5 h-4 w-4" />
                </Link>
              </Td>
            </Tr>
          ))}
          {jobs.length === 0 && (
            <Tr>
              <Td colSpan={6} className="text-center text-muted">
                No jobs found.
              </Td>
            </Tr>
          )}
        </Tbody>
      </Table>
    </div>
  );
}

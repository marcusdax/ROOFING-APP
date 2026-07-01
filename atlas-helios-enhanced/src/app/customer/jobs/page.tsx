import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { UserRole } from '@prisma/client';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { formatDate, formatDateTime } from '@/lib/format';

export default async function CustomerJobsPage() {
  const session = await getSession();
  if (!session.user || session.user.role !== UserRole.customer) {
    redirect('/customer/login');
  }

  const customer = await prisma.customer.findUnique({
    where: { userId: session.user.id },
    include: {
      jobs: { orderBy: { createdAt: 'desc' } },
    },
  });

  const jobs = customer?.jobs ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">My Jobs</h1>
        <p className="text-sm text-muted">Overview of your roofing projects.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Jobs</CardTitle>
        </CardHeader>
        <Table>
          <Thead>
            <Tr>
              <Th>Title</Th>
              <Th>Status</Th>
              <Th>Scheduled Start</Th>
              <Th>Address</Th>
            </Tr>
          </Thead>
          <Tbody>
            {jobs.map((job) => (
              <Tr key={job.id}>
                <Td className="font-medium text-foreground">{job.title}</Td>
                <Td>
                  <Badge variant={job.status === 'in_progress' ? 'warning' : job.status === 'completed' ? 'success' : 'default'}>
                    {job.status.replace('_', ' ')}
                  </Badge>
                </Td>
                <Td className="text-muted">{formatDateTime(job.scheduledStart)}</Td>
                <Td className="text-muted">{job.address || '—'}</Td>
              </Tr>
            ))}
            {jobs.length === 0 && (
              <Tr>
                <Td colSpan={4} className="text-center text-muted">
                  No jobs found.
                </Td>
              </Tr>
            )}
          </Tbody>
        </Table>
      </Card>
    </div>
  );
}

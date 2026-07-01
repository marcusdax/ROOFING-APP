import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { formatDate, formatDateTime } from '@/lib/format';
import { UserRole } from '@prisma/client';
import { Plus } from 'lucide-react';
import { assignCrew, removeCrewAssignment, createTimeEntry } from '@/lib/actions/customer-portal';

export default async function CrewPage() {
  await requireStaff();

  const [crew, jobs, assignments, timeEntries] = await Promise.all([
    prisma.user.findMany({
      where: { role: UserRole.crew, active: true },
      orderBy: { name: 'asc' },
    }),
    prisma.job.findMany({
      where: { status: { in: ['pending', 'scheduled', 'in_progress'] } },
      orderBy: { title: 'asc' },
      include: { customer: true },
    }),
    prisma.jobCrewAssignment.findMany({
      orderBy: { assignedAt: 'desc' },
      include: { user: true, job: { include: { customer: true } } },
      take: 50,
    }),
    prisma.timeEntry.findMany({
      orderBy: { clockIn: 'desc' },
      include: { user: true, job: true },
      take: 50,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Crew</h1>
          <p className="text-sm text-muted">Assign crew to jobs and track time.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/crew/assign">
            <Button variant="outline">
              <Plus className="mr-1.5 h-4 w-4" />
              Assign
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Crew</CardTitle>
          </CardHeader>
          <Table>
            <Thead>
              <Tr>
                <Th>Name</Th>
                <Th>Email</Th>
              </Tr>
            </Thead>
            <Tbody>
              {crew.map((user) => (
                <Tr key={user.id}>
                  <Td className="font-medium text-foreground">{user.name}</Td>
                  <Td className="text-muted">{user.email}</Td>
                </Tr>
              ))}
              {crew.length === 0 && (
                <Tr>
                  <Td colSpan={2} className="text-center text-muted">
                    No crew members found.
                  </Td>
                </Tr>
              )}
            </Tbody>
          </Table>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Assignments</CardTitle>
          </CardHeader>
          <div className="space-y-3">
            {assignments.map((assignment) => (
              <div key={assignment.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <Link href={`/jobs/${assignment.job.id}`} className="font-medium text-accent hover:underline">
                    {assignment.job.title}
                  </Link>
                  <p className="text-xs text-muted">{assignment.user.name}</p>
                </div>
                <form action={removeCrewAssignment}>
                  <input type="hidden" name="id" value={assignment.id} />
                  <Button type="submit" variant="danger" size="sm">
                    Remove
                  </Button>
                </form>
              </div>
            ))}
            {assignments.length === 0 && <p className="text-sm text-muted">No crew assignments.</p>}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Time Entries</CardTitle>
        </CardHeader>
        <div className="space-y-3">
          {timeEntries.map((entry) => (
            <div key={entry.id} className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <p className="font-medium text-foreground">{entry.user.name}</p>
                <p className="text-xs text-muted">
                  {formatDateTime(entry.clockIn)}
                  {entry.clockOut && ` — ${formatDateTime(entry.clockOut)}`}
                </p>
              </div>
            </div>
          ))}
          {timeEntries.length === 0 && <p className="text-sm text-muted">No time entries recorded.</p>}
        </div>
      </Card>
    </div>
  );
}

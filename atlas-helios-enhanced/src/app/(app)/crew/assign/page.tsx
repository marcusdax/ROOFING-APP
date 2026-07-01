import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { CrewAssignForm } from '../CrewAssignForm';
import { assignCrewToJob } from '@/lib/actions/crew-materials';

export default async function CrewAssignPage() {
  await requireStaff();

  const [crewUsers, jobs] = await Promise.all([
    prisma.user.findMany({
      where: { role: 'crew', active: true },
      orderBy: { name: 'asc' },
    }),
    prisma.job.findMany({
      where: { status: { in: ['pending', 'scheduled', 'in_progress'] } },
      orderBy: { title: 'asc' },
      select: { id: true, title: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Assign Crew</h1>
        <p className="text-sm text-muted">Assign a crew member to a job.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>New Assignment</CardTitle>
        </CardHeader>
        <CrewAssignForm action={assignCrewToJob} crew={crewUsers} jobs={jobs} onSuccess={() => {}} />
      </Card>
    </div>
  );
}

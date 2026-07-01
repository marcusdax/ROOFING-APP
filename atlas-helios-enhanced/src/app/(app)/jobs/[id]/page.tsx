import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ModalButton } from '@/components/ui/ModalButton';
import { DeleteButton } from '@/components/ui/DeleteButton';
import { JobForm } from '@/components/jobs/JobForm';
import { updateJob, deleteJob } from '@/lib/actions/customer-portal';
import { formatDate, formatDateTime } from '@/lib/format';
import { ArrowLeft, MapPin } from 'lucide-react';

const statusBadge: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  pending: 'default',
  scheduled: 'info',
  in_progress: 'warning',
  completed: 'success',
  cancelled: 'danger',
};

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { id } = await params;

  const [job, customers, estimates] = await Promise.all([
    prisma.job.findUnique({
      where: { id },
      include: {
        customer: true,
        estimate: true,
        crewAssignments: { include: { user: true } },
        appointments: { orderBy: { start: 'asc' } },
        photos: { orderBy: { uploadedAt: 'desc' }, take: 6 },
        documents: { orderBy: { uploadedAt: 'desc' }, take: 6 },
      },
    }),
    prisma.customer.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
    prisma.estimate.findMany({
      where: { status: { in: ['approved', 'sent'] } },
      orderBy: { createdAt: 'desc' },
      select: { id: true, title: true },
    }),
  ]);

  if (!job) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-muted">
        <Link href="/jobs" className="inline-flex items-center hover:text-foreground">
          <ArrowLeft className="mr-1 h-4 w-4" /> Jobs
        </Link>
        <span>/</span>
        <span className="text-foreground">{job.title}</span>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{job.title}</h1>
          <div className="mt-1 flex flex-wrap gap-3 text-sm text-muted">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> {job.address || 'No address'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ModalButton title="Edit Job" openButton={<Button variant="outline">Edit</Button>}>
            {(close) => <JobForm action={updateJob} initialData={job} customers={customers} estimates={estimates} onSuccess={close} />}
          </ModalButton>
          <DeleteButton action={deleteJob} id={job.id} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Status</CardTitle>
          </CardHeader>
          <Badge variant={statusBadge[job.status] || 'default'}>{job.status.replace('_', ' ')}</Badge>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Customer</CardTitle>
          </CardHeader>
          <Link href={`/customers/${job.customer.id}`} className="text-accent hover:underline">
            {job.customer.name}
          </Link>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Scheduled Start</CardTitle>
          </CardHeader>
          <p className="text-foreground">{formatDateTime(job.scheduledStart)}</p>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Scheduled End</CardTitle>
          </CardHeader>
          <p className="text-foreground">{formatDateTime(job.scheduledEnd)}</p>
        </Card>
      </div>

      {job.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <p className="text-sm text-foreground whitespace-pre-line">{job.notes}</p>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Crew</CardTitle>
          </CardHeader>
          <div className="space-y-2">
            {job.crewAssignments.map((assignment) => (
              <div key={assignment.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <span className="text-foreground">{assignment.user.name}</span>
                <span className="text-xs text-muted">{formatDate(assignment.assignedAt)}</span>
              </div>
            ))}
            {job.crewAssignments.length === 0 && <p className="text-sm text-muted">No crew assigned.</p>}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Appointments</CardTitle>
          </CardHeader>
          <div className="space-y-2">
            {job.appointments.map((appt) => (
              <div key={appt.id} className="rounded-lg border border-border p-3">
                <p className="font-medium text-foreground">{appt.title}</p>
                <p className="text-xs text-muted">
                  {formatDateTime(appt.start)} — {formatDateTime(appt.end)}
                </p>
              </div>
            ))}
            {job.appointments.length === 0 && <p className="text-sm text-muted">No appointments.</p>}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Photos</CardTitle>
          </CardHeader>
          <div className="grid gap-2 sm:grid-cols-3">
            {job.photos.map((photo) => (
              <a key={photo.id} href={photo.url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-lg border border-border">
                <img src={photo.url} alt={photo.caption || 'Job photo'} className="h-24 w-full object-cover" />
              </a>
            ))}
            {job.photos.length === 0 && <p className="text-sm text-muted">No photos.</p>}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Documents</CardTitle>
          </CardHeader>
          <div className="space-y-2">
            {job.documents.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <a href={doc.url} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                  {doc.name}
                </a>
                <span className="text-xs text-muted uppercase">{doc.entityType}</span>
              </div>
            ))}
            {job.documents.length === 0 && <p className="text-sm text-muted">No documents.</p>}
          </div>
        </Card>
      </div>
    </div>
  );
}

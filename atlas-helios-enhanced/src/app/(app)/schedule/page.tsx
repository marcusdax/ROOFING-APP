import Link from 'next/link';
import { startOfWeek, addDays, isSameDay } from 'date-fns';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ModalButton } from '@/components/ui/ModalButton';
import { DeleteButton } from '@/components/ui/DeleteButton';
import { AppointmentForm } from '@/components/schedule/AppointmentForm';
import { createAppointment, updateAppointment, deleteAppointment } from '@/lib/actions/customer-portal';
import { formatDate, formatDateTime } from '@/lib/format';
import { Plus } from 'lucide-react';

export default async function SchedulePage() {
  await requireStaff();

  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const [appointments, jobs, users] = await Promise.all([
    prisma.appointment.findMany({
      where: { start: { gte: weekStart, lte: addDays(weekStart, 7) } },
      orderBy: { start: 'asc' },
      include: { job: true, user: true },
    }),
    prisma.job.findMany({ orderBy: { title: 'asc' }, select: { id: true, title: true } }),
    prisma.user.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Schedule</h1>
          <p className="text-sm text-muted">Week of {formatDate(weekStart)}</p>
        </div>
        <ModalButton
          title="New Appointment"
          openButton={
            <Button>
              <Plus className="mr-1.5 h-4 w-4" />
              New Appointment
            </Button>
          }
        >
          {(close) => <AppointmentForm action={createAppointment} jobs={jobs} users={users} onSuccess={close} />}
        </ModalButton>
      </div>

      <div className="grid gap-4 lg:grid-cols-7">
        {weekDays.map((day) => {
          const dayAppointments = appointments.filter((appt) => isSameDay(new Date(appt.start), day));
          const isToday = isSameDay(day, today);
          return (
            <Card key={day.toISOString()} className={`flex flex-col ${isToday ? 'border-accent' : ''}`}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">
                  <span className={isToday ? 'text-accent' : 'text-muted'}>{formatDate(day)}</span>
                </CardTitle>
              </CardHeader>
              <div className="flex flex-1 flex-col gap-2">
                {dayAppointments.map((appt) => (
                  <div key={appt.id} className="rounded-lg border border-border bg-slate-50 p-2 text-xs">
                    <div className="flex items-start justify-between gap-1">
                      <span className="font-medium text-foreground">{appt.title}</span>
                      <div className="flex gap-1">
                        <ModalButton
                          title="Edit Appointment"
                          openButton={
                            <button type="button" className="text-muted hover:text-foreground">
                              Edit
                            </button>
                          }
                        >
                          {(close) => (
                            <AppointmentForm
                              action={updateAppointment}
                              initialData={appt}
                              jobs={jobs}
                              users={users}
                              onSuccess={close}
                            />
                          )}
                        </ModalButton>
                        <DeleteButton action={deleteAppointment} id={appt.id} label="×" />
                      </div>
                    </div>
                    <p className="text-muted">{formatDateTime(appt.start)}</p>
                    {appt.job && (
                      <Link href={`/jobs/${appt.job.id}`} className="text-accent hover:underline">
                        {appt.job.title}
                      </Link>
                    )}
                    {appt.user && <p className="text-muted">{appt.user.name}</p>}
                  </div>
                ))}
                {dayAppointments.length === 0 && <p className="flex-1 text-xs text-muted">No appointments</p>}
              </div>
            </Card>
          );
        })}
      </div>

      {appointments.length === 0 && (
        <Card>
          <p className="p-6 text-center text-sm text-muted">No appointments scheduled for this week.</p>
        </Card>
      )}
    </div>
  );
}

import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { UserRole } from '@prisma/client';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { formatDate } from '@/lib/format';

export default async function CustomerPhotosPage() {
  const session = await getSession();
  if (!session.user || session.user.role !== UserRole.customer) {
    redirect('/customer/login');
  }

  const customer = await prisma.customer.findUnique({
    where: { userId: session.user.id },
    include: {
      jobs: {
        include: {
          photos: { orderBy: { uploadedAt: 'desc' } },
        },
      },
    },
  });

  const photos = (customer?.jobs ?? []).flatMap((job) =>
    job.photos.map((photo) => ({ ...photo, job }))
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">My Photos</h1>
        <p className="text-sm text-muted">Photos from your roofing jobs.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo) => (
          <Card key={photo.id} className="overflow-hidden p-0">
            <a href={photo.url} target="_blank" rel="noreferrer" className="block">
              <img src={photo.url} alt={photo.caption || 'Job photo'} className="h-56 w-full object-cover" />
            </a>
            <div className="p-4">
              <p className="font-medium text-foreground">{photo.job.title}</p>
              {photo.caption && <p className="mt-1 text-sm text-muted">{photo.caption}</p>}
              <p className="mt-2 text-xs text-muted">{formatDate(photo.uploadedAt)}</p>
            </div>
          </Card>
        ))}
        {photos.length === 0 && (
          <Card className="col-span-full p-6 text-center text-sm text-muted">No photos found.</Card>
        )}
      </div>
    </div>
  );
}

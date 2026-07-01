import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ModalButton } from '@/components/ui/ModalButton';
import { DeleteButton } from '@/components/ui/DeleteButton';
import { PhotoForm } from '@/components/photos/PhotoForm';
import { createPhoto, deletePhoto } from '@/lib/actions/customer-portal';
import { formatDate } from '@/lib/format';
import { Search, Plus } from 'lucide-react';

export default async function PhotosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireStaff();
  const { q } = await searchParams;
  const query = q ? q.trim() : '';

  const [photos, jobs] = await Promise.all([
    prisma.photo.findMany({
      where: query
        ? {
            OR: [
              { caption: { contains: query, mode: 'insensitive' } },
              { job: { title: { contains: query, mode: 'insensitive' } } },
              { job: { customer: { name: { contains: query, mode: 'insensitive' } } } },
            ],
          }
        : undefined,
      orderBy: { uploadedAt: 'desc' },
      take: 100,
      include: { job: { include: { customer: true } } },
    }),
    prisma.job.findMany({ orderBy: { title: 'asc' }, select: { id: true, title: true } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Photos</h1>
          <p className="text-sm text-muted">Job photos across all projects.</p>
        </div>
        <ModalButton
          title="Add Photo"
          openButton={
            <Button>
              <Plus className="mr-1.5 h-4 w-4" />
              Add Photo
            </Button>
          }
        >
          {(close) => <PhotoForm action={createPhoto} jobs={jobs} onSuccess={close} />}
        </ModalButton>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search</CardTitle>
        </CardHeader>
        <form method="get" className="flex gap-2">
          <Input name="q" placeholder="Search photos…" defaultValue={query} className="max-w-sm" />
          <Button type="submit" variant="outline">
            <Search className="mr-1.5 h-4 w-4" />
            Search
          </Button>
        </form>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {photos.map((photo) => (
          <Card key={photo.id} className="overflow-hidden p-0">
            <a href={photo.url} target="_blank" rel="noreferrer" className="block">
              <img src={photo.url} alt={photo.caption || 'Job photo'} className="h-48 w-full object-cover" />
            </a>
            <div className="p-4">
              <p className="text-sm font-medium text-foreground">
                <Link href={`/jobs/${photo.job.id}`} className="hover:text-accent">
                  {photo.job.title}
                </Link>
              </p>
              <p className="text-xs text-muted">{photo.job.customer.name}</p>
              {photo.caption && <p className="mt-1 text-xs text-foreground">{photo.caption}</p>}
              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-muted">{formatDate(photo.uploadedAt)}</span>
                <DeleteButton action={deletePhoto} id={photo.id} label="Delete" />
              </div>
            </div>
          </Card>
        ))}
        {photos.length === 0 && <p className="col-span-full text-center text-sm text-muted">No photos found.</p>}
      </div>
    </div>
  );
}

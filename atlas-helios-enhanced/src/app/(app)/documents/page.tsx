import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { ModalButton } from '@/components/ui/ModalButton';
import { DeleteButton } from '@/components/ui/DeleteButton';
import { DocumentForm } from '@/components/documents/DocumentForm';
import { createDocument, deleteDocument } from '@/lib/actions/customer-portal';
import { formatDate } from '@/lib/format';
import { Search, Plus, ExternalLink } from 'lucide-react';

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireStaff();
  const { q } = await searchParams;
  const query = q ? q.trim() : '';

  const [documents, jobs] = await Promise.all([
    prisma.document.findMany({
      where: query
        ? {
            OR: [
              { name: { contains: query, mode: 'insensitive' } },
              { entityType: { contains: query, mode: 'insensitive' } },
              { job: { title: { contains: query, mode: 'insensitive' } } },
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
          <h1 className="text-2xl font-bold text-foreground">Documents</h1>
          <p className="text-sm text-muted">Files linked to estimates, jobs, and invoices.</p>
        </div>
        <ModalButton
          title="Add Document"
          openButton={
            <Button>
              <Plus className="mr-1.5 h-4 w-4" />
              Add Document
            </Button>
          }
        >
          {(close) => <DocumentForm action={createDocument} jobs={jobs} onSuccess={close} />}
        </ModalButton>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search</CardTitle>
        </CardHeader>
        <form method="get" className="flex gap-2">
          <Input name="q" placeholder="Search documents…" defaultValue={query} className="max-w-sm" />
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
            <Th>Entity</Th>
            <Th>Related Job</Th>
            <Th>Uploaded</Th>
            <Th className="text-right">Actions</Th>
          </Tr>
        </Thead>
        <Tbody>
          {documents.map((doc) => (
            <Tr key={doc.id}>
              <Td>
                <a href={doc.url} target="_blank" rel="noreferrer" className="inline-flex items-center font-medium text-foreground hover:text-accent">
                  {doc.name} <ExternalLink className="ml-1 h-3 w-3" />
                </a>
              </Td>
              <Td>
                <Badge variant="default" className="uppercase">
                  {doc.entityType}
                </Badge>
              </Td>
              <Td className="text-muted">
                {doc.job ? (
                  <Link href={`/jobs/${doc.job.id}`} className="hover:text-accent">
                    {doc.job.title}
                  </Link>
                ) : (
                  '—'
                )}
              </Td>
              <Td className="text-muted">{formatDate(doc.uploadedAt)}</Td>
              <Td className="text-right">
                <DeleteButton action={deleteDocument} id={doc.id} />
              </Td>
            </Tr>
          ))}
          {documents.length === 0 && (
            <Tr>
              <Td colSpan={5} className="text-center text-muted">
                No documents found.
              </Td>
            </Tr>
          )}
        </Tbody>
      </Table>
    </div>
  );
}

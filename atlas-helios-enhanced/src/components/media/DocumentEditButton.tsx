'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/Button';
import { DocumentForm } from './DocumentForm';
import { Pencil } from 'lucide-react';
import type { Job } from '@prisma/client';

const Modal = dynamic(() => import('@/components/ui/Modal').then((m) => m.Modal), { ssr: false });

interface DocumentEditButtonProps {
  jobs: Job[];
  document: {
    id: string;
    name: string;
    url: string;
    entityType: string;
    entityId: string;
    jobId: string | null;
  };
}

export function DocumentEditButton({ jobs, document }: DocumentEditButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(true)}>
        <Pencil className="mr-1 h-3.5 w-3.5" />
        Edit
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Edit Document">
        <DocumentForm jobs={jobs} document={document} onSuccess={() => setOpen(false)} />
      </Modal>
    </>
  );
}

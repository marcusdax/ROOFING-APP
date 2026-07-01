'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/Button';
import { DocumentForm } from './DocumentForm';
import { FolderOpen } from 'lucide-react';
import type { Job } from '@prisma/client';

const Modal = dynamic(() => import('@/components/ui/Modal').then((m) => m.Modal), { ssr: false });

interface DocumentModalButtonProps {
  jobs: Job[];
}

export function DocumentModalButton({ jobs }: DocumentModalButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <FolderOpen className="mr-2 h-4 w-4" />
        Add Document
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Add Document">
        <DocumentForm jobs={jobs} onSuccess={() => setOpen(false)} />
      </Modal>
    </>
  );
}

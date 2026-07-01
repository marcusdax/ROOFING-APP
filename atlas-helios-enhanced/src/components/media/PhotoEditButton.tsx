'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/Button';
import { PhotoForm } from './PhotoForm';
import { Pencil } from 'lucide-react';
import type { Job } from '@prisma/client';

const Modal = dynamic(() => import('@/components/ui/Modal').then((m) => m.Modal), { ssr: false });

interface PhotoEditButtonProps {
  jobs: Job[];
  photo: {
    id: string;
    url: string;
    caption: string | null;
    jobId: string;
  };
}

export function PhotoEditButton({ jobs, photo }: PhotoEditButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(true)}>
        <Pencil className="mr-1 h-3.5 w-3.5" />
        Edit
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Edit Photo">
        <PhotoForm jobs={jobs} photo={photo} onSuccess={() => setOpen(false)} />
      </Modal>
    </>
  );
}

'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/Button';
import { PhotoForm } from './PhotoForm';
import { Image as ImageIcon } from 'lucide-react';
import type { Job } from '@prisma/client';

const Modal = dynamic(() => import('@/components/ui/Modal').then((m) => m.Modal), { ssr: false });

interface PhotoModalButtonProps {
  jobs: Job[];
}

export function PhotoModalButton({ jobs }: PhotoModalButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <ImageIcon className="mr-2 h-4 w-4" />
        Add Photo
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Add Photo">
        <PhotoForm jobs={jobs} onSuccess={() => setOpen(false)} />
      </Modal>
    </>
  );
}

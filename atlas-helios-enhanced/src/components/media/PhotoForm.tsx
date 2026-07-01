'use client';

import { useActionState, useEffect } from 'react';
import { createPhoto, updatePhoto, ActionState } from '@/lib/actions/media-photos-documents';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { Job } from '@prisma/client';

interface PhotoFormProps {
  jobs: Job[];
  photo?: { id: string; url: string; caption: string | null; jobId: string };
  onSuccess?: () => void;
}

export function PhotoForm({ jobs, photo, onSuccess }: PhotoFormProps) {
  const action = photo ? updatePhoto : createPhoto;
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, undefined);

  useEffect(() => {
    if (state?.success) {
      onSuccess?.();
    }
  }, [state, onSuccess]);

  return (
    <form action={formAction} className="space-y-4">
      {photo && <input type="hidden" name="id" value={photo.id} />}
      <Input
        name="url"
        label="Photo URL"
        type="url"
        placeholder="https://example.com/photo.jpg"
        defaultValue={photo?.url ?? ''}
        required
      />
      <Input
        name="caption"
        label="Caption"
        placeholder="e.g. Pre-work roof condition"
        defaultValue={photo?.caption ?? ''}
      />
      <Select
        name="jobId"
        label="Job"
        options={[
          { value: '', label: 'Select a job' },
          ...jobs.map((job) => ({ value: job.id, label: job.title })),
        ]}
        defaultValue={photo?.jobId ?? ''}
        required
      />
      {state?.error && <p className="text-sm text-danger">{state.error}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="submit" disabled={pending}>
          {pending ? 'Saving…' : photo ? 'Update Photo' : 'Add Photo'}
        </Button>
      </div>
    </form>
  );
}

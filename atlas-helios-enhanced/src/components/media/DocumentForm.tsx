'use client';

import { useActionState, useEffect } from 'react';
import { createDocument, updateDocument, ActionState } from '@/lib/actions/media-photos-documents';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { Job } from '@prisma/client';

const entityOptions = [
  { value: '', label: 'Select entity type' },
  { value: 'estimate', label: 'Estimate' },
  { value: 'job', label: 'Job' },
  { value: 'invoice', label: 'Invoice' },
];

interface DocumentFormProps {
  jobs: Job[];
  document?: {
    id: string;
    name: string;
    url: string;
    entityType: string;
    entityId: string;
    jobId: string | null;
  };
  onSuccess?: () => void;
}

export function DocumentForm({ jobs, document, onSuccess }: DocumentFormProps) {
  const action = document ? updateDocument : createDocument;
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, undefined);

  useEffect(() => {
    if (state?.success) {
      onSuccess?.();
    }
  }, [state, onSuccess]);

  return (
    <form action={formAction} className="space-y-4">
      {document && <input type="hidden" name="id" value={document.id} />}
      <Input
        name="name"
        label="Document Name"
        placeholder="e.g. Signed Estimate.pdf"
        defaultValue={document?.name ?? ''}
        required
      />
      <Input
        name="url"
        label="Document URL"
        type="url"
        placeholder="https://example.com/doc.pdf"
        defaultValue={document?.url ?? ''}
        required
      />
      <Select
        name="entityType"
        label="Entity Type"
        options={entityOptions}
        defaultValue={document?.entityType ?? ''}
        required
      />
      <Input
        name="entityId"
        label="Entity ID"
        placeholder="ID of the estimate, job, or invoice"
        defaultValue={document?.entityId ?? ''}
        required
      />
      <Select
        name="jobId"
        label="Related Job (optional)"
        options={[{ value: '', label: 'None' }, ...jobs.map((job) => ({ value: job.id, label: job.title }))]}
        defaultValue={document?.jobId ?? ''}
      />
      {state?.error && <p className="text-sm text-danger">{state.error}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="submit" disabled={pending}>
          {pending ? 'Saving…' : document ? 'Update Document' : 'Add Document'}
        </Button>
      </div>
    </form>
  );
}

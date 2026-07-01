'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';

export async function assignCrewToJob(formData: FormData) {
  await requireStaff();
  const jobId = formData.get('jobId') as string;
  const userId = formData.get('userId') as string;
  if (!jobId || !userId) return;
  try {
    await prisma.jobCrewAssignment.create({ data: { jobId, userId } });
  } catch {
    return;
  }
  revalidatePath('/crew');
}

export async function removeCrewAssignment(formData: FormData) {
  await requireStaff();
  const id = formData.get('id') as string;
  if (!id) return;
  try {
    await prisma.jobCrewAssignment.delete({ where: { id } });
  } catch {
    return;
  }
  revalidatePath('/crew');
}
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';

export type ActionState = { error?: string; success?: boolean } | undefined;

export async function createPhoto(prevState: ActionState, formData: FormData): Promise<ActionState> {
  await requireStaff();

  const url = (formData.get('url') as string)?.trim();
  const caption = (formData.get('caption') as string)?.trim() || null;
  const jobId = (formData.get('jobId') as string)?.trim();

  if (!url || !jobId) {
    return { error: 'Photo URL and job are required.' };
  }

  await prisma.photo.create({
    data: { url, caption, jobId },
  });

  revalidatePath('/photos');
  return { success: true };
}

export async function updatePhoto(prevState: ActionState, formData: FormData): Promise<ActionState> {
  await requireStaff();

  const id = formData.get('id') as string;
  const url = (formData.get('url') as string)?.trim();
  const caption = (formData.get('caption') as string)?.trim() || null;
  const jobId = (formData.get('jobId') as string)?.trim();

  if (!id || !url || !jobId) {
    return { error: 'Photo URL and job are required.' };
  }

  await prisma.photo.update({
    where: { id },
    data: { url, caption, jobId },
  });

  revalidatePath('/photos');
  return { success: true };
}

export async function deletePhoto(formData: FormData): Promise<void> {
  await requireStaff();

  const id = formData.get('id') as string;
  if (!id) return;

  await prisma.photo.delete({ where: { id } });
  revalidatePath('/photos');
}

export async function createDocument(prevState: ActionState, formData: FormData): Promise<ActionState> {
  await requireStaff();

  const name = (formData.get('name') as string)?.trim();
  const url = (formData.get('url') as string)?.trim();
  const entityType = (formData.get('entityType') as string)?.trim();
  const entityId = (formData.get('entityId') as string)?.trim();
  const jobId = (formData.get('jobId') as string)?.trim() || null;

  if (!name || !url || !entityType || !entityId) {
    return { error: 'Name, URL, entity type, and entity ID are required.' };
  }

  await prisma.document.create({
    data: { name, url, entityType, entityId, jobId },
  });

  revalidatePath('/documents');
  return { success: true };
}

export async function updateDocument(prevState: ActionState, formData: FormData): Promise<ActionState> {
  await requireStaff();

  const id = formData.get('id') as string;
  const name = (formData.get('name') as string)?.trim();
  const url = (formData.get('url') as string)?.trim();
  const entityType = (formData.get('entityType') as string)?.trim();
  const entityId = (formData.get('entityId') as string)?.trim();
  const jobId = (formData.get('jobId') as string)?.trim() || null;

  if (!id || !name || !url || !entityType || !entityId) {
    return { error: 'Name, URL, entity type, and entity ID are required.' };
  }

  await prisma.document.update({
    where: { id },
    data: { name, url, entityType, entityId, jobId },
  });

  revalidatePath('/documents');
  return { success: true };
}

export async function deleteDocument(formData: FormData): Promise<void> {
  await requireStaff();

  const id = formData.get('id') as string;
  if (!id) return;

  await prisma.document.delete({ where: { id } });
  revalidatePath('/documents');
}

export async function redirectTo(path: string) {
  redirect(path);
}

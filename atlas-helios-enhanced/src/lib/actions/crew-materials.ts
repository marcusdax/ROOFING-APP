'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { MaterialOrderStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';

export type ActionState = { error?: string; success?: boolean };

function toDecimal(value: FormDataEntryValue | null): string {
  const str = typeof value === 'string' ? value : '';
  const cleaned = str.replace(/[^0-9.]/g, '');
  return cleaned || '0';
}

function toInt(value: FormDataEntryValue | null): number {
  const num = parseInt(typeof value === 'string' ? value : '0', 10);
  return Number.isNaN(num) ? 0 : num;
}

function parseLineItems(formData: FormData) {
  const items: { materialName: string; quantity: number; unitCost: string }[] = [];
  for (let i = 0; i < 50; i++) {
    const materialName = formData.get(`materialName_${i}`);
    if (!materialName) break;
    items.push({
      materialName: String(materialName).trim(),
      quantity: toInt(formData.get(`quantity_${i}`)),
      unitCost: toDecimal(formData.get(`unitCost_${i}`)),
    });
  }
  return items;
}

// Crew assignments
export async function assignCrewToJob(_prevState: unknown, formData: FormData): Promise<ActionState> {
  await requireStaff();
  const jobId = formData.get('jobId') as string;
  const userId = formData.get('userId') as string;

  if (!jobId || !userId) {
    return { error: 'Job and crew member are required.' };
  }

  try {
    await prisma.jobCrewAssignment.create({ data: { jobId, userId } });
    revalidatePath('/crew');
    revalidatePath(`/jobs/${jobId}`);
    return { success: true };
  } catch {
    return { error: 'Failed to assign crew. They may already be assigned to this job.' };
  }
}

export async function removeCrewAssignment(_prevState: unknown, formData: FormData): Promise<ActionState> {
  await requireStaff();
  const id = formData.get('id') as string;
  if (!id) return { error: 'Assignment ID is required.' };

  try {
    await prisma.jobCrewAssignment.delete({ where: { id } });
    revalidatePath('/crew');
    return { success: true };
  } catch {
    return { error: 'Failed to remove assignment.' };
  }
}

// Time entries
export async function createTimeEntry(_prevState: unknown, formData: FormData): Promise<ActionState> {
  await requireStaff();
  const userId = formData.get('userId') as string;
  const jobId = formData.get('jobId') as string || null;
  const clockIn = formData.get('clockIn') as string;
  const clockOut = formData.get('clockOut') as string || null;
  const notes = formData.get('notes') as string || null;

  if (!userId || !clockIn) {
    return { error: 'Crew member and clock-in time are required.' };
  }

  try {
    await prisma.timeEntry.create({
      data: {
        userId,
        jobId,
        clockIn: new Date(clockIn),
        clockOut: clockOut ? new Date(clockOut) : null,
        notes,
      },
    });
    revalidatePath('/crew');
    return { success: true };
  } catch {
    return { error: 'Failed to add time entry.' };
  }
}

// Material orders
export async function createMaterialOrder(_prevState: unknown, formData: FormData): Promise<ActionState> {
  await requireStaff();
  const supplier = formData.get('supplier') as string;
  const status = (formData.get('status') as MaterialOrderStatus) || 'pending';
  const orderedAt = formData.get('orderedAt') as string || null;
  const deliveredAt = formData.get('deliveredAt') as string || null;

  if (!supplier) {
    return { error: 'Supplier is required.' };
  }

  const lineItems = parseLineItems(formData).filter((item) => item.materialName && item.quantity > 0);
  if (lineItems.length === 0) {
    return { error: 'At least one line item is required.' };
  }

  const total = lineItems.reduce((sum, item) => sum + item.quantity * parseFloat(item.unitCost), 0);

  try {
    const order = await prisma.materialOrder.create({
      data: {
        supplier,
        status,
        total,
        orderedAt: orderedAt ? new Date(orderedAt) : null,
        deliveredAt: deliveredAt ? new Date(deliveredAt) : null,
        lineItems: {
          create: lineItems.map((item) => ({
            materialName: item.materialName,
            quantity: item.quantity,
            unitCost: item.unitCost,
            total: item.quantity * parseFloat(item.unitCost),
          })),
        },
      },
    });
    revalidatePath('/materials');
    redirect(`/materials/${order.id}`);
  } catch {
    return { error: 'Failed to create material order.' };
  }
}

export async function updateMaterialOrder(_prevState: unknown, formData: FormData): Promise<ActionState> {
  await requireStaff();
  const id = formData.get('id') as string;
  const supplier = formData.get('supplier') as string;
  const status = formData.get('status') as MaterialOrderStatus;
  const orderedAt = formData.get('orderedAt') as string || null;
  const deliveredAt = formData.get('deliveredAt') as string || null;

  if (!id || !supplier) {
    return { error: 'Supplier is required.' };
  }

  const lineItems = parseLineItems(formData).filter((item) => item.materialName && item.quantity > 0);
  if (lineItems.length === 0) {
    return { error: 'At least one line item is required.' };
  }

  const total = lineItems.reduce((sum, item) => sum + item.quantity * parseFloat(item.unitCost), 0);

  try {
    await prisma.$transaction([
      prisma.materialOrderLineItem.deleteMany({ where: { orderId: id } }),
      prisma.materialOrder.update({
        where: { id },
        data: {
          supplier,
          status,
          total,
          orderedAt: orderedAt ? new Date(orderedAt) : null,
          deliveredAt: deliveredAt ? new Date(deliveredAt) : null,
          lineItems: {
            create: lineItems.map((item) => ({
              materialName: item.materialName,
              quantity: item.quantity,
              unitCost: item.unitCost,
              total: item.quantity * parseFloat(item.unitCost),
            })),
          },
        },
      }),
    ]);
    revalidatePath('/materials');
    revalidatePath(`/materials/${id}`);
    return { success: true };
  } catch {
    return { error: 'Failed to update material order.' };
  }
}

export async function deleteMaterialOrder(_prevState: unknown, formData: FormData): Promise<ActionState> {
  await requireStaff();
  const id = formData.get('id') as string;
  if (!id) return { error: 'Order ID is required.' };

  try {
    await prisma.materialOrder.delete({ where: { id } });
    revalidatePath('/materials');
    redirect('/materials');
  } catch {
    return { error: 'Failed to delete material order.' };
  }
}

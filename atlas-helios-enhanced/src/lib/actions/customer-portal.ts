'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';
import {
  LeadStatus,
  EstimateStatus,
  JobStatus,
  MaterialOrderStatus,
} from '@prisma/client';

// =====================
// Customers
// =====================

export async function createCustomer(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const name = String(formData.get('name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim() || null;
  const phone = String(formData.get('phone') ?? '').trim() || null;
  const address = String(formData.get('address') ?? '').trim() || null;
  const city = String(formData.get('city') ?? '').trim() || null;
  const state = String(formData.get('state') ?? '').trim() || null;
  const zip = String(formData.get('zip') ?? '').trim() || null;
  const notes = String(formData.get('notes') ?? '').trim() || null;

  if (!name) return { error: 'Name is required' };

  try {
    await prisma.customer.create({ data: { name, email, phone, address, city, state, zip, notes } });
    revalidatePath('/customers');
    return { success: true };
  } catch (e) {
    return { error: 'Failed to create customer. Email may already be in use.' };
  }
}

export async function updateCustomer(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing customer id' };

  const name = String(formData.get('name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim() || null;
  const phone = String(formData.get('phone') ?? '').trim() || null;
  const address = String(formData.get('address') ?? '').trim() || null;
  const city = String(formData.get('city') ?? '').trim() || null;
  const stateVal = String(formData.get('state') ?? '').trim() || null;
  const zip = String(formData.get('zip') ?? '').trim() || null;
  const notes = String(formData.get('notes') ?? '').trim() || null;

  if (!name) return { error: 'Name is required' };

  try {
    await prisma.customer.update({
      where: { id },
      data: { name, email, phone, address, city, state: stateVal, zip, notes },
    });
    revalidatePath('/customers');
    revalidatePath(`/customers/${id}`);
    return { success: true };
  } catch (e) {
    return { error: 'Failed to update customer.' };
  }
}

export async function deleteCustomer(_state: { error?: string }, formData: FormData) {
  await requireStaff();
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing id' };
  try {
    await prisma.customer.delete({ where: { id } });
  } catch (e) {
    return { error: 'Failed to delete customer.' };
  }
  revalidatePath('/customers');
  redirect('/customers');
}

// =====================
// Leads
// =====================

export async function createLead(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const source = String(formData.get('source') ?? '').trim() || null;
  const status = String(formData.get('status') ?? 'new') as LeadStatus;
  const estimatedValue = Number(formData.get('estimatedValue') || 0) || null;
  const notes = String(formData.get('notes') ?? '').trim() || null;
  const customerId = String(formData.get('customerId') ?? '').trim() || null;

  try {
    await prisma.lead.create({
      data: {
        source,
        status,
        estimatedValue,
        notes,
        customerId,
      },
    });
    revalidatePath('/leads');
    return { success: true };
  } catch (e) {
    return { error: 'Failed to create lead.' };
  }
}

export async function updateLead(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing lead id' };

  const source = String(formData.get('source') ?? '').trim() || null;
  const status = String(formData.get('status') ?? 'new') as LeadStatus;
  const estimatedValue = Number(formData.get('estimatedValue') || 0) || null;
  const notes = String(formData.get('notes') ?? '').trim() || null;
  const customerId = String(formData.get('customerId') ?? '').trim() || null;

  try {
    await prisma.lead.update({
      where: { id },
      data: { source, status, estimatedValue, notes, customerId },
    });
    revalidatePath('/leads');
    revalidatePath(`/leads/${id}`);
    return { success: true };
  } catch (e) {
    return { error: 'Failed to update lead.' };
  }
}

export async function deleteLead(_state: { error?: string }, formData: FormData) {
  await requireStaff();
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing id' };
  try {
    await prisma.lead.delete({ where: { id } });
  } catch (e) {
    return { error: 'Failed to delete lead.' };
  }
  revalidatePath('/leads');
  redirect('/leads');
}

// =====================
// Estimates
// =====================

type LineItemInput = { description: string; quantity: number; unitPrice: number; total: number };

function parseLineItems(formData: FormData): LineItemInput[] {
  const raw = String(formData.get('lineItems') ?? '[]');
  try {
    const parsed = JSON.parse(raw) as Omit<LineItemInput, 'total'>[];
    return parsed
      .filter((item) => item.description.trim())
      .map((item) => ({
        description: item.description.trim(),
        quantity: Math.max(1, Number(item.quantity) || 1),
        unitPrice: Number(item.unitPrice) || 0,
        total: (Number(item.quantity) || 1) * (Number(item.unitPrice) || 0),
      }));
  } catch {
    return [];
  }
}

export async function createEstimate(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const title = String(formData.get('title') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim() || null;
  const status = String(formData.get('status') ?? 'draft') as EstimateStatus;
  const customerId = String(formData.get('customerId') ?? '').trim();
  const lineItems = parseLineItems(formData);

  if (!title) return { error: 'Title is required' };
  if (!customerId) return { error: 'Customer is required' };

  const totalAmount = lineItems.reduce((sum, item) => sum + item.total, 0);

  try {
    await prisma.estimate.create({
      data: {
        title,
        description,
        status,
        customerId,
        totalAmount,
        lineItems: {
          create: lineItems,
        },
      },
    });
    revalidatePath('/estimates');
    return { success: true };
  } catch (e) {
    return { error: 'Failed to create estimate.' };
  }
}

export async function updateEstimate(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing estimate id' };

  const title = String(formData.get('title') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim() || null;
  const status = String(formData.get('status') ?? 'draft') as EstimateStatus;
  const customerId = String(formData.get('customerId') ?? '').trim();
  const lineItems = parseLineItems(formData);

  if (!title) return { error: 'Title is required' };
  if (!customerId) return { error: 'Customer is required' };

  const totalAmount = lineItems.reduce((sum, item) => sum + item.total, 0);

  try {
    await prisma.$transaction([
      prisma.estimateLineItem.deleteMany({ where: { estimateId: id } }),
      prisma.estimate.update({
        where: { id },
        data: {
          title,
          description,
          status,
          customerId,
          totalAmount,
          lineItems: {
            create: lineItems,
          },
        },
      }),
    ]);
    revalidatePath('/estimates');
    revalidatePath(`/estimates/${id}`);
    return { success: true };
  } catch (e) {
    return { error: 'Failed to update estimate.' };
  }
}

export async function deleteEstimate(_state: { error?: string }, formData: FormData) {
  await requireStaff();
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing id' };
  try {
    await prisma.estimate.delete({ where: { id } });
  } catch (e) {
    return { error: 'Failed to delete estimate.' };
  }
  revalidatePath('/estimates');
  redirect('/estimates');
}

// =====================
// Jobs
// =====================

export async function createJob(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const title = String(formData.get('title') ?? '').trim();
  const status = String(formData.get('status') ?? 'pending') as JobStatus;
  const address = String(formData.get('address') ?? '').trim() || null;
  const scheduledStart = parseDateTime(formData.get('scheduledStart'));
  const scheduledEnd = parseDateTime(formData.get('scheduledEnd'));
  const notes = String(formData.get('notes') ?? '').trim() || null;
  const customerId = String(formData.get('customerId') ?? '').trim();
  const estimateId = String(formData.get('estimateId') ?? '').trim() || null;

  if (!title) return { error: 'Title is required' };
  if (!customerId) return { error: 'Customer is required' };

  try {
    await prisma.job.create({
      data: { title, status, address, scheduledStart, scheduledEnd, notes, customerId, estimateId },
    });
    revalidatePath('/jobs');
    return { success: true };
  } catch (e) {
    return { error: 'Failed to create job.' };
  }
}

export async function updateJob(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing job id' };

  const title = String(formData.get('title') ?? '').trim();
  const status = String(formData.get('status') ?? 'pending') as JobStatus;
  const address = String(formData.get('address') ?? '').trim() || null;
  const scheduledStart = parseDateTime(formData.get('scheduledStart'));
  const scheduledEnd = parseDateTime(formData.get('scheduledEnd'));
  const notes = String(formData.get('notes') ?? '').trim() || null;
  const customerId = String(formData.get('customerId') ?? '').trim();
  const estimateId = String(formData.get('estimateId') ?? '').trim() || null;

  if (!title) return { error: 'Title is required' };
  if (!customerId) return { error: 'Customer is required' };

  try {
    await prisma.job.update({
      where: { id },
      data: { title, status, address, scheduledStart, scheduledEnd, notes, customerId, estimateId },
    });
    revalidatePath('/jobs');
    revalidatePath(`/jobs/${id}`);
    return { success: true };
  } catch (e) {
    return { error: 'Failed to update job.' };
  }
}

export async function deleteJob(_state: { error?: string }, formData: FormData) {
  await requireStaff();
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing id' };
  try {
    await prisma.job.delete({ where: { id } });
  } catch (e) {
    return { error: 'Failed to delete job.' };
  }
  revalidatePath('/jobs');
  redirect('/jobs');
}

// =====================
// Schedule / Appointments
// =====================

export async function createAppointment(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const title = String(formData.get('title') ?? '').trim();
  const start = parseDateTime(formData.get('start'));
  const end = parseDateTime(formData.get('end'));
  const description = String(formData.get('description') ?? '').trim() || null;
  const jobId = String(formData.get('jobId') ?? '').trim() || null;
  const userId = String(formData.get('userId') ?? '').trim() || null;

  if (!title) return { error: 'Title is required' };
  if (!start) return { error: 'Start time is required' };
  if (!end) return { error: 'End time is required' };

  try {
    await prisma.appointment.create({
      data: { title, start, end, description, jobId, userId },
    });
    revalidatePath('/schedule');
    return { success: true };
  } catch (e) {
    return { error: 'Failed to create appointment.' };
  }
}

export async function updateAppointment(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing appointment id' };

  const title = String(formData.get('title') ?? '').trim();
  const start = parseDateTime(formData.get('start'));
  const end = parseDateTime(formData.get('end'));
  const description = String(formData.get('description') ?? '').trim() || null;
  const jobId = String(formData.get('jobId') ?? '').trim() || null;
  const userId = String(formData.get('userId') ?? '').trim() || null;

  if (!title) return { error: 'Title is required' };
  if (!start || !end) return { error: 'Start and end times are required' };

  try {
    await prisma.appointment.update({
      where: { id },
      data: { title, start, end, description, jobId, userId },
    });
    revalidatePath('/schedule');
    return { success: true };
  } catch (e) {
    return { error: 'Failed to update appointment.' };
  }
}

export async function deleteAppointment(_state: { error?: string }, formData: FormData) {
  await requireStaff();
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing id' };
  try {
    await prisma.appointment.delete({ where: { id } });
    revalidatePath('/schedule');
    return { success: true };
  } catch (e) {
    return { error: 'Failed to delete appointment.' };
  }
}

// =====================
// Crew
// =====================

export async function assignCrew(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const jobId = String(formData.get('jobId') ?? '').trim();
  const userId = String(formData.get('userId') ?? '').trim();
  if (!jobId || !userId) return { error: 'Job and crew member are required' };

  try {
    await prisma.jobCrewAssignment.create({
      data: { jobId, userId },
    });
    revalidatePath('/crew');
    return { success: true };
  } catch (e) {
    return { error: 'Crew member already assigned to this job.' };
  }
}

export async function removeCrewAssignment(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing assignment id' };
  try {
    await prisma.jobCrewAssignment.delete({ where: { id } });
    revalidatePath('/crew');
    return { success: true };
  } catch (e) {
    return { error: 'Failed to remove assignment.' };
  }
}

export async function createTimeEntry(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const userId = String(formData.get('userId') ?? '').trim();
  const jobId = String(formData.get('jobId') ?? '').trim() || null;
  const clockIn = parseDateTime(formData.get('clockIn'));
  const clockOut = parseDateTime(formData.get('clockOut'));
  const notes = String(formData.get('notes') ?? '').trim() || null;

  if (!userId || !clockIn) return { error: 'Crew member and clock-in time are required' };

  try {
    await prisma.timeEntry.create({
      data: { userId, jobId, clockIn, clockOut, notes },
    });
    revalidatePath('/crew');
    return { success: true };
  } catch (e) {
    return { error: 'Failed to record time entry.' };
  }
}

// =====================
// Material Orders
// =====================

type MaterialLineItemInput = { materialName: string; quantity: number; unitCost: number; total: number };

function parseMaterialLineItems(formData: FormData): MaterialLineItemInput[] {
  const raw = String(formData.get('lineItems') ?? '[]');
  try {
    const parsed = JSON.parse(raw) as Omit<MaterialLineItemInput, 'total'>[];
    return parsed
      .filter((item) => item.materialName.trim())
      .map((item) => ({
        materialName: item.materialName.trim(),
        quantity: Math.max(1, Number(item.quantity) || 1),
        unitCost: Number(item.unitCost) || 0,
        total: (Number(item.quantity) || 1) * (Number(item.unitCost) || 0),
      }));
  } catch {
    return [];
  }
}

export async function createMaterialOrder(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const supplier = String(formData.get('supplier') ?? '').trim();
  const status = String(formData.get('status') ?? 'pending') as MaterialOrderStatus;
  const orderedAt = parseDate(formData.get('orderedAt'));
  const deliveredAt = parseDate(formData.get('deliveredAt'));
  const lineItems = parseMaterialLineItems(formData);

  if (!supplier) return { error: 'Supplier is required' };

  const total = lineItems.reduce((sum, item) => sum + item.total, 0);

  try {
    await prisma.materialOrder.create({
      data: {
        supplier,
        status,
        orderedAt,
        deliveredAt,
        total,
        lineItems: { create: lineItems },
      },
    });
    revalidatePath('/materials');
    return { success: true };
  } catch (e) {
    return { error: 'Failed to create material order.' };
  }
}

export async function updateMaterialOrder(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing order id' };

  const supplier = String(formData.get('supplier') ?? '').trim();
  const status = String(formData.get('status') ?? 'pending') as MaterialOrderStatus;
  const orderedAt = parseDate(formData.get('orderedAt'));
  const deliveredAt = parseDate(formData.get('deliveredAt'));
  const lineItems = parseMaterialLineItems(formData);

  if (!supplier) return { error: 'Supplier is required' };

  const total = lineItems.reduce((sum, item) => sum + item.total, 0);

  try {
    await prisma.$transaction([
      prisma.materialOrderLineItem.deleteMany({ where: { orderId: id } }),
      prisma.materialOrder.update({
        where: { id },
        data: {
          supplier,
          status,
          orderedAt,
          deliveredAt,
          total,
          lineItems: { create: lineItems },
        },
      }),
    ]);
    revalidatePath('/materials');
    revalidatePath(`/materials/${id}`);
    return { success: true };
  } catch (e) {
    return { error: 'Failed to update material order.' };
  }
}

export async function deleteMaterialOrder(_state: { error?: string }, formData: FormData) {
  await requireStaff();
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing id' };
  try {
    await prisma.materialOrder.delete({ where: { id } });
  } catch (e) {
    return { error: 'Failed to delete material order.' };
  }
  revalidatePath('/materials');
  redirect('/materials');
}

// =====================
// Photos
// =====================

export async function createPhoto(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const jobId = String(formData.get('jobId') ?? '').trim();
  const url = String(formData.get('url') ?? '').trim();
  const caption = String(formData.get('caption') ?? '').trim() || null;

  if (!jobId) return { error: 'Job is required' };
  if (!url) return { error: 'Photo URL is required' };

  try {
    await prisma.photo.create({ data: { jobId, url, caption } });
    revalidatePath('/photos');
    return { success: true };
  } catch (e) {
    return { error: 'Failed to add photo.' };
  }
}

export async function deletePhoto(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing id' };
  try {
    await prisma.photo.delete({ where: { id } });
    revalidatePath('/photos');
    return { success: true };
  } catch (e) {
    return { error: 'Failed to delete photo.' };
  }
}

// =====================
// Documents
// =====================

export async function createDocument(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const name = String(formData.get('name') ?? '').trim();
  const url = String(formData.get('url') ?? '').trim();
  const entityType = String(formData.get('entityType') ?? '').trim();
  const entityId = String(formData.get('entityId') ?? '').trim();
  const jobId = String(formData.get('jobId') ?? '').trim() || null;

  if (!name) return { error: 'Name is required' };
  if (!url) return { error: 'URL is required' };
  if (!entityType || !entityId) return { error: 'Entity type and id are required' };

  try {
    await prisma.document.create({ data: { name, url, entityType, entityId, jobId } });
    revalidatePath('/documents');
    return { success: true };
  } catch (e) {
    return { error: 'Failed to add document.' };
  }
}

export async function deleteDocument(_state: { error?: string; success?: boolean }, formData: FormData) {
  await requireStaff();
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing id' };
  try {
    await prisma.document.delete({ where: { id } });
    revalidatePath('/documents');
    return { success: true };
  } catch (e) {
    return { error: 'Failed to delete document.' };
  }
}

// =====================
// Helpers
// =====================

function parseDateTime(value: FormDataEntryValue | null): Date | null {
  const str = String(value ?? '').trim();
  if (!str) return null;
  const date = new Date(str);
  return isNaN(date.getTime()) ? null : date;
}

function parseDate(value: FormDataEntryValue | null): Date | null {
  const str = String(value ?? '').trim();
  if (!str) return null;
  const date = new Date(str + 'T00:00:00');
  return isNaN(date.getTime()) ? null : date;
}

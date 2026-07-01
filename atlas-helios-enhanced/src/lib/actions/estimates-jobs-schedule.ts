'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { Decimal } from '@prisma/client/runtime/library';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';

// Helpers
function toDecimal(value: FormDataEntryValue | null): Decimal {
  const num = typeof value === 'string' ? parseFloat(value) : 0;
  return new Decimal(Number.isFinite(num) ? num : 0);
}

function formString(value: FormDataEntryValue | null): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;
}

function formOptionalString(value: FormDataEntryValue | null): string | undefined {
  return typeof value === 'string' ? value.trim() || undefined : undefined;
}

function parseLineItems(formData: FormData): { description: string; quantity: number; unitPrice: Decimal }[] {
  const items: { description: string; quantity: number; unitPrice: Decimal }[] = [];
  const keys = Array.from(formData.keys());
  const indices = new Set<number>();
  for (const key of keys) {
    const match = key.match(/^lineItems\[(\d+)\]\.description$/);
    if (match) indices.add(parseInt(match[1], 10));
  }
  for (const index of Array.from(indices).sort((a, b) => a - b)) {
    const description = formData.get(`lineItems[${index}].description`) as string;
    const quantity = parseInt((formData.get(`lineItems[${index}].quantity`) as string) || '1', 10);
    const unitPrice = toDecimal(formData.get(`lineItems[${index}].unitPrice`));
    if (description && description.trim()) {
      items.push({ description: description.trim(), quantity: Number.isFinite(quantity) ? quantity : 1, unitPrice });
    }
  }
  return items;
}

function computeTotal(items: { quantity: number; unitPrice: Decimal }[]): Decimal {
  return items.reduce((sum, item) => sum.add(item.unitPrice.mul(item.quantity)), new Decimal(0));
}

// Customers
export async function createCustomer(prevState: unknown, formData: FormData) {
  await requireStaff();
  const name = formString(formData.get('name'));
  if (!name) return { error: 'Customer name is required' };

  try {
    await prisma.customer.create({
      data: {
        name,
        email: formOptionalString(formData.get('email')),
        phone: formOptionalString(formData.get('phone')),
        address: formOptionalString(formData.get('address')),
        city: formOptionalString(formData.get('city')),
        state: formOptionalString(formData.get('state')),
        zip: formOptionalString(formData.get('zip')),
        notes: formOptionalString(formData.get('notes')),
      },
    });
  } catch {
    return { error: 'Failed to create customer' };
  }
  revalidatePath('/customers');
  redirect('/customers');
}

export async function updateCustomer(prevState: unknown, formData: FormData) {
  await requireStaff();
  const id = formString(formData.get('id'));
  const name = formString(formData.get('name'));
  if (!id || !name) return { error: 'Customer ID and name are required' };

  try {
    await prisma.customer.update({
      where: { id },
      data: {
        name,
        email: formOptionalString(formData.get('email')),
        phone: formOptionalString(formData.get('phone')),
        address: formOptionalString(formData.get('address')),
        city: formOptionalString(formData.get('city')),
        state: formOptionalString(formData.get('state')),
        zip: formOptionalString(formData.get('zip')),
        notes: formOptionalString(formData.get('notes')),
      },
    });
  } catch {
    return { error: 'Failed to update customer' };
  }
  revalidatePath('/customers');
  revalidatePath(`/customers/${id}`);
  redirect(`/customers/${id}`);
}

export async function deleteCustomer(formData: FormData) {
  await requireStaff();
  const id = formString(formData.get('id'));
  if (!id) return { error: 'Customer ID is required' };

  try {
    await prisma.customer.delete({ where: { id } });
  } catch {
    return { error: 'Failed to delete customer' };
  }
  revalidatePath('/customers');
  redirect('/customers');
}

// Leads
export async function createLead(prevState: unknown, formData: FormData) {
  await requireStaff();
  const status = (formData.get('status') as string) || 'new';
  const customerId = formOptionalString(formData.get('customerId'));

  try {
    await prisma.lead.create({
      data: {
        source: formOptionalString(formData.get('source')),
        status: status as any,
        estimatedValue: toDecimal(formData.get('estimatedValue')),
        notes: formOptionalString(formData.get('notes')),
        customerId,
      },
    });
  } catch {
    return { error: 'Failed to create lead' };
  }
  revalidatePath('/leads');
  redirect('/leads');
}

export async function updateLead(prevState: unknown, formData: FormData) {
  await requireStaff();
  const id = formString(formData.get('id'));
  if (!id) return { error: 'Lead ID is required' };
  const status = (formData.get('status') as string) || 'new';

  try {
    await prisma.lead.update({
      where: { id },
      data: {
        source: formOptionalString(formData.get('source')),
        status: status as any,
        estimatedValue: toDecimal(formData.get('estimatedValue')),
        notes: formOptionalString(formData.get('notes')),
        customerId: formOptionalString(formData.get('customerId')),
      },
    });
  } catch {
    return { error: 'Failed to update lead' };
  }
  revalidatePath('/leads');
  revalidatePath(`/leads/${id}`);
  redirect(`/leads/${id}`);
}

export async function deleteLead(formData: FormData) {
  await requireStaff();
  const id = formString(formData.get('id'));
  if (!id) return { error: 'Lead ID is required' };

  try {
    await prisma.lead.delete({ where: { id } });
  } catch {
    return { error: 'Failed to delete lead' };
  }
  revalidatePath('/leads');
  redirect('/leads');
}

// Estimates
export async function createEstimate(prevState: unknown, formData: FormData) {
  await requireStaff();
  const title = formString(formData.get('title'));
  const customerId = formString(formData.get('customerId'));
  if (!title || !customerId) return { error: 'Title and customer are required' };

  const lineItems = parseLineItems(formData);
  const totalAmount = computeTotal(lineItems);

  try {
    await prisma.estimate.create({
      data: {
        title,
        description: formOptionalString(formData.get('description')),
        status: (formData.get('status') as string) || 'draft',
        totalAmount,
        customerId,
        lineItems: {
          create: lineItems.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: item.unitPrice.mul(item.quantity),
          })),
        },
      },
    });
  } catch {
    return { error: 'Failed to create estimate' };
  }
  revalidatePath('/estimates');
  redirect('/estimates');
}

export async function updateEstimate(prevState: unknown, formData: FormData) {
  await requireStaff();
  const id = formString(formData.get('id'));
  const title = formString(formData.get('title'));
  const customerId = formString(formData.get('customerId'));
  if (!id || !title || !customerId) return { error: 'Estimate ID, title, and customer are required' };

  const lineItems = parseLineItems(formData);
  const totalAmount = computeTotal(lineItems);

  try {
    await prisma.$transaction([
      prisma.estimateLineItem.deleteMany({ where: { estimateId: id } }),
      prisma.estimate.update({
        where: { id },
        data: {
          title,
          description: formOptionalString(formData.get('description')),
          status: (formData.get('status') as string) || 'draft',
          totalAmount,
          customerId,
          lineItems: {
            create: lineItems.map((item) => ({
              description: item.description,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              total: item.unitPrice.mul(item.quantity),
            })),
          },
        },
      }),
    ]);
  } catch {
    return { error: 'Failed to update estimate' };
  }
  revalidatePath('/estimates');
  revalidatePath(`/estimates/${id}`);
  redirect(`/estimates/${id}`);
}

export async function deleteEstimate(formData: FormData) {
  await requireStaff();
  const id = formString(formData.get('id'));
  if (!id) return { error: 'Estimate ID is required' };

  try {
    await prisma.estimate.delete({ where: { id } });
  } catch {
    return { error: 'Failed to delete estimate' };
  }
  revalidatePath('/estimates');
  redirect('/estimates');
}

// Jobs
export async function createJob(prevState: unknown, formData: FormData) {
  await requireStaff();
  const title = formString(formData.get('title'));
  const customerId = formString(formData.get('customerId'));
  if (!title || !customerId) return { error: 'Title and customer are required' };

  const scheduledStart = formOptionalString(formData.get('scheduledStart'));
  const scheduledEnd = formOptionalString(formData.get('scheduledEnd'));

  try {
    await prisma.job.create({
      data: {
        title,
        status: (formData.get('status') as string) || 'pending',
        address: formOptionalString(formData.get('address')),
        scheduledStart: scheduledStart ? new Date(scheduledStart) : undefined,
        scheduledEnd: scheduledEnd ? new Date(scheduledEnd) : undefined,
        notes: formOptionalString(formData.get('notes')),
        customerId,
        estimateId: formOptionalString(formData.get('estimateId')),
      },
    });
  } catch {
    return { error: 'Failed to create job' };
  }
  revalidatePath('/jobs');
  redirect('/jobs');
}

export async function updateJob(prevState: unknown, formData: FormData) {
  await requireStaff();
  const id = formString(formData.get('id'));
  const title = formString(formData.get('title'));
  const customerId = formString(formData.get('customerId'));
  if (!id || !title || !customerId) return { error: 'Job ID, title, and customer are required' };

  const scheduledStart = formOptionalString(formData.get('scheduledStart'));
  const scheduledEnd = formOptionalString(formData.get('scheduledEnd'));

  try {
    await prisma.job.update({
      where: { id },
      data: {
        title,
        status: (formData.get('status') as string) || 'pending',
        address: formOptionalString(formData.get('address')),
        scheduledStart: scheduledStart ? new Date(scheduledStart) : null,
        scheduledEnd: scheduledEnd ? new Date(scheduledEnd) : null,
        notes: formOptionalString(formData.get('notes')),
        customerId,
        estimateId: formOptionalString(formData.get('estimateId')),
      },
    });
  } catch {
    return { error: 'Failed to update job' };
  }
  revalidatePath('/jobs');
  revalidatePath(`/jobs/${id}`);
  redirect(`/jobs/${id}`);
}

export async function deleteJob(formData: FormData) {
  await requireStaff();
  const id = formString(formData.get('id'));
  if (!id) return { error: 'Job ID is required' };

  try {
    await prisma.job.delete({ where: { id } });
  } catch {
    return { error: 'Failed to delete job' };
  }
  revalidatePath('/jobs');
  redirect('/jobs');
}

// Appointments
export async function createAppointment(prevState: unknown, formData: FormData) {
  await requireStaff();
  const title = formString(formData.get('title'));
  const start = formString(formData.get('start'));
  const end = formString(formData.get('end'));
  if (!title || !start || !end) return { error: 'Title, start, and end are required' };

  try {
    await prisma.appointment.create({
      data: {
        title,
        start: new Date(start),
        end: new Date(end),
        description: formOptionalString(formData.get('description')),
        jobId: formOptionalString(formData.get('jobId')),
        userId: formOptionalString(formData.get('userId')),
      },
    });
  } catch {
    return { error: 'Failed to create appointment' };
  }
  revalidatePath('/schedule');
  redirect('/schedule');
}

export async function updateAppointment(prevState: unknown, formData: FormData) {
  await requireStaff();
  const id = formString(formData.get('id'));
  const title = formString(formData.get('title'));
  const start = formString(formData.get('start'));
  const end = formString(formData.get('end'));
  if (!id || !title || !start || !end) return { error: 'Appointment ID, title, start, and end are required' };

  try {
    await prisma.appointment.update({
      where: { id },
      data: {
        title,
        start: new Date(start),
        end: new Date(end),
        description: formOptionalString(formData.get('description')),
        jobId: formOptionalString(formData.get('jobId')),
        userId: formOptionalString(formData.get('userId')),
      },
    });
  } catch {
    return { error: 'Failed to update appointment' };
  }
  revalidatePath('/schedule');
  revalidatePath(`/schedule/${id}`);
  redirect('/schedule');
}

export async function deleteAppointment(formData: FormData) {
  await requireStaff();
  const id = formString(formData.get('id'));
  if (!id) return { error: 'Appointment ID is required' };

  try {
    await prisma.appointment.delete({ where: { id } });
  } catch {
    return { error: 'Failed to delete appointment' };
  }
  revalidatePath('/schedule');
  redirect('/schedule');
}

// Crew assignments
export async function assignCrewToJob(prevState: unknown, formData: FormData) {
  await requireStaff();
  const jobId = formString(formData.get('jobId'));
  const userId = formString(formData.get('userId'));
  if (!jobId || !userId) return { error: 'Job and crew member are required' };

  try {
    await prisma.jobCrewAssignment.create({
      data: { jobId, userId },
    });
  } catch {
    return { error: 'Failed to assign crew member' };
  }
  revalidatePath('/crew');
  revalidatePath(`/jobs/${jobId}`);
  redirect('/crew');
}

export async function removeCrewAssignment(formData: FormData) {
  await requireStaff();
  const id = formString(formData.get('id'));
  if (!id) return { error: 'Assignment ID is required' };

  try {
    await prisma.jobCrewAssignment.delete({ where: { id } });
  } catch {
    return { error: 'Failed to remove crew assignment' };
  }
  revalidatePath('/crew');
  redirect('/crew');
}

// Material orders
export async function createMaterialOrder(prevState: unknown, formData: FormData) {
  await requireStaff();
  const supplier = formString(formData.get('supplier'));
  if (!supplier) return { error: 'Supplier is required' };

  const lineItems = parseLineItems(formData).map((item) => ({
    materialName: item.description,
    quantity: item.quantity,
    unitCost: item.unitPrice,
    total: item.unitPrice.mul(item.quantity),
  }));
  const total = computeTotal(parseLineItems(formData));

  try {
    await prisma.materialOrder.create({
      data: {
        supplier,
        status: (formData.get('status') as string) || 'pending',
        total,
        orderedAt: formOptionalString(formData.get('orderedAt')) ? new Date(formOptionalString(formData.get('orderedAt'))!) : null,
        deliveredAt: formOptionalString(formData.get('deliveredAt')) ? new Date(formOptionalString(formData.get('deliveredAt'))!) : null,
        lineItems: { create: lineItems },
      },
    });
  } catch {
    return { error: 'Failed to create material order' };
  }
  revalidatePath('/materials');
  redirect('/materials');
}

export async function updateMaterialOrder(prevState: unknown, formData: FormData) {
  await requireStaff();
  const id = formString(formData.get('id'));
  const supplier = formString(formData.get('supplier'));
  if (!id || !supplier) return { error: 'Order ID and supplier are required' };

  const lineItems = parseLineItems(formData).map((item) => ({
    materialName: item.description,
    quantity: item.quantity,
    unitCost: item.unitPrice,
    total: item.unitPrice.mul(item.quantity),
  }));
  const total = computeTotal(parseLineItems(formData));

  try {
    await prisma.$transaction([
      prisma.materialOrderLineItem.deleteMany({ where: { orderId: id } }),
      prisma.materialOrder.update({
        where: { id },
        data: {
          supplier,
          status: (formData.get('status') as string) || 'pending',
          total,
          orderedAt: formOptionalString(formData.get('orderedAt')) ? new Date(formOptionalString(formData.get('orderedAt'))!) : null,
          deliveredAt: formOptionalString(formData.get('deliveredAt')) ? new Date(formOptionalString(formData.get('deliveredAt'))!) : null,
          lineItems: { create: lineItems },
        },
      }),
    ]);
  } catch {
    return { error: 'Failed to update material order' };
  }
  revalidatePath('/materials');
  revalidatePath(`/materials/${id}`);
  redirect(`/materials/${id}`);
}

export async function deleteMaterialOrder(formData: FormData) {
  await requireStaff();
  const id = formString(formData.get('id'));
  if (!id) return { error: 'Order ID is required' };

  try {
    await prisma.materialOrder.delete({ where: { id } });
  } catch {
    return { error: 'Failed to delete material order' };
  }
  revalidatePath('/materials');
  redirect('/materials');
}

// Photos
export async function createPhoto(prevState: unknown, formData: FormData) {
  await requireStaff();
  const url = formString(formData.get('url'));
  const jobId = formString(formData.get('jobId'));
  if (!url || !jobId) return { error: 'Photo URL and job are required' };

  try {
    await prisma.photo.create({
      data: {
        url,
        caption: formOptionalString(formData.get('caption')),
        jobId,
      },
    });
  } catch {
    return { error: 'Failed to add photo' };
  }
  revalidatePath('/photos');
  revalidatePath(`/jobs/${jobId}`);
  redirect('/photos');
}

export async function deletePhoto(formData: FormData) {
  await requireStaff();
  const id = formString(formData.get('id'));
  if (!id) return { error: 'Photo ID is required' };

  try {
    await prisma.photo.delete({ where: { id } });
  } catch {
    return { error: 'Failed to delete photo' };
  }
  revalidatePath('/photos');
  redirect('/photos');
}

// Documents
export async function createDocument(prevState: unknown, formData: FormData) {
  await requireStaff();
  const name = formString(formData.get('name'));
  const url = formString(formData.get('url'));
  const entityType = formString(formData.get('entityType'));
  const entityId = formString(formData.get('entityId'));
  if (!name || !url || !entityType || !entityId) return { error: 'Name, URL, entity type, and entity ID are required' };

  try {
    await prisma.document.create({
      data: {
        name,
        url,
        entityType,
        entityId,
        jobId: formOptionalString(formData.get('jobId')),
      },
    });
  } catch {
    return { error: 'Failed to add document' };
  }
  revalidatePath('/documents');
  redirect('/documents');
}

export async function deleteDocument(formData: FormData) {
  await requireStaff();
  const id = formString(formData.get('id'));
  if (!id) return { error: 'Document ID is required' };

  try {
    await prisma.document.delete({ where: { id } });
  } catch {
    return { error: 'Failed to delete document' };
  }
  revalidatePath('/documents');
  redirect('/documents');
}

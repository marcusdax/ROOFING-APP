'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireStaff } from '@/lib/auth';
import { LeadStatus, EstimateStatus, JobStatus, UserRole, MaterialOrderStatus, InvoiceStatus } from '@prisma/client';

function toDecimal(value: FormDataEntryValue | null): string | undefined {
  const str = typeof value === 'string' ? value.trim() : '';
  if (!str) return undefined;
  return str;
}

function toInt(value: FormDataEntryValue | null): number | undefined {
  const str = typeof value === 'string' ? value.trim() : '';
  if (!str) return undefined;
  const n = parseInt(str, 10);
  return Number.isNaN(n) ? undefined : n;
}

function optionalString(value: FormDataEntryValue | null): string | undefined {
  const str = typeof value === 'string' ? value.trim() : '';
  return str || undefined;
}

// -------------------- Customers --------------------

export type CustomerFormState = { error?: string; success?: boolean };

export async function createCustomer(prevState: unknown, formData: FormData): Promise<CustomerFormState> {
  await requireStaff();
  try {
    await prisma.customer.create({
      data: {
        name: formData.get('name') as string,
        email: optionalString(formData.get('email')),
        phone: optionalString(formData.get('phone')),
        address: optionalString(formData.get('address')),
        city: optionalString(formData.get('city')),
        state: optionalString(formData.get('state')),
        zip: optionalString(formData.get('zip')),
        notes: optionalString(formData.get('notes')),
      },
    });
    revalidatePath('/customers');
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to create customer' };
  }
}

export async function updateCustomer(prevState: unknown, formData: FormData): Promise<CustomerFormState> {
  await requireStaff();
  const id = formData.get('id') as string;
  try {
    await prisma.customer.update({
      where: { id },
      data: {
        name: formData.get('name') as string,
        email: optionalString(formData.get('email')),
        phone: optionalString(formData.get('phone')),
        address: optionalString(formData.get('address')),
        city: optionalString(formData.get('city')),
        state: optionalString(formData.get('state')),
        zip: optionalString(formData.get('zip')),
        notes: optionalString(formData.get('notes')),
      },
    });
    revalidatePath('/customers');
    revalidatePath(`/customers/${id}`);
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to update customer' };
  }
}

export async function deleteCustomer(formData: FormData) {
  await requireStaff();
  const id = formData.get('id') as string;
  await prisma.customer.delete({ where: { id } });
  revalidatePath('/customers');
  redirect('/customers');
}

// -------------------- Leads --------------------

export type LeadFormState = { error?: string; success?: boolean };

export async function createLead(prevState: unknown, formData: FormData): Promise<LeadFormState> {
  await requireStaff();
  try {
    await prisma.lead.create({
      data: {
        source: optionalString(formData.get('source')),
        status: (formData.get('status') as LeadStatus) || 'new',
        estimatedValue: toDecimal(formData.get('estimatedValue')),
        notes: optionalString(formData.get('notes')),
        customerId: optionalString(formData.get('customerId')),
      },
    });
    revalidatePath('/leads');
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to create lead' };
  }
}

export async function updateLead(prevState: unknown, formData: FormData): Promise<LeadFormState> {
  await requireStaff();
  const id = formData.get('id') as string;
  try {
    await prisma.lead.update({
      where: { id },
      data: {
        source: optionalString(formData.get('source')),
        status: (formData.get('status') as LeadStatus) || 'new',
        estimatedValue: toDecimal(formData.get('estimatedValue')),
        notes: optionalString(formData.get('notes')),
        customerId: optionalString(formData.get('customerId')),
      },
    });
    revalidatePath('/leads');
    revalidatePath(`/leads/${id}`);
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to update lead' };
  }
}

export async function deleteLead(formData: FormData) {
  await requireStaff();
  const id = formData.get('id') as string;
  await prisma.lead.delete({ where: { id } });
  revalidatePath('/leads');
  redirect('/leads');
}

// -------------------- Estimates --------------------

export type EstimateFormState = { error?: string; success?: boolean };

function parseEstimateLineItems(formData: FormData): { description: string; quantity: number; unitPrice: string }[] {
  const entries = Array.from(formData.entries());
  const map = new Map<string, Partial<{ description: string; quantity: string; unitPrice: string }>>();
  for (const [key, value] of entries) {
    const match = key.match(/^lineItems\[(\d+)\]\.(description|quantity|unitPrice)$/);
    if (match) {
      const [, index, field] = match;
      const item = map.get(index) || {};
      item[field as 'description' | 'quantity' | 'unitPrice'] = value as string;
      map.set(index, item);
    }
  }
  return Array.from(map.values())
    .filter((item) => item.description?.trim())
    .map((item) => ({
      description: item.description!.trim(),
      quantity: parseInt(item.quantity || '1', 10) || 1,
      unitPrice: item.unitPrice?.trim() || '0',
    }));
}

function calculateLineItemTotal(quantity: number, unitPrice: string): string {
  return (quantity * parseFloat(unitPrice || '0')).toFixed(2);
}

export async function createEstimate(prevState: unknown, formData: FormData): Promise<EstimateFormState> {
  await requireStaff();
  try {
    const customerId = formData.get('customerId') as string;
    const lineItems = parseEstimateLineItems(formData);
    const total = lineItems.reduce((sum, li) => sum + parseFloat(calculateLineItemTotal(li.quantity, li.unitPrice)), 0);
    await prisma.estimate.create({
      data: {
        title: formData.get('title') as string,
        description: optionalString(formData.get('description')),
        status: (formData.get('status') as EstimateStatus) || 'draft',
        customerId,
        totalAmount: total.toFixed(2),
        lineItems: {
          create: lineItems.map((li) => ({
            description: li.description,
            quantity: li.quantity,
            unitPrice: li.unitPrice,
            total: calculateLineItemTotal(li.quantity, li.unitPrice),
          })),
        },
      },
    });
    revalidatePath('/estimates');
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to create estimate' };
  }
}

export async function updateEstimate(prevState: unknown, formData: FormData): Promise<EstimateFormState> {
  await requireStaff();
  const id = formData.get('id') as string;
  try {
    const customerId = formData.get('customerId') as string;
    const lineItems = parseEstimateLineItems(formData);
    const total = lineItems.reduce((sum, li) => sum + parseFloat(calculateLineItemTotal(li.quantity, li.unitPrice)), 0);
    await prisma.$transaction([
      prisma.estimateLineItem.deleteMany({ where: { estimateId: id } }),
      prisma.estimate.update({
        where: { id },
        data: {
          title: formData.get('title') as string,
          description: optionalString(formData.get('description')),
          status: (formData.get('status') as EstimateStatus) || 'draft',
          customerId,
          totalAmount: total.toFixed(2),
          lineItems: {
            create: lineItems.map((li) => ({
              description: li.description,
              quantity: li.quantity,
              unitPrice: li.unitPrice,
              total: calculateLineItemTotal(li.quantity, li.unitPrice),
            })),
          },
        },
      }),
    ]);
    revalidatePath('/estimates');
    revalidatePath(`/estimates/${id}`);
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to update estimate' };
  }
}

export async function deleteEstimate(formData: FormData) {
  await requireStaff();
  const id = formData.get('id') as string;
  await prisma.estimate.delete({ where: { id } });
  revalidatePath('/estimates');
  redirect('/estimates');
}

// -------------------- Jobs --------------------

export type JobFormState = { error?: string; success?: boolean };

export async function createJob(prevState: unknown, formData: FormData): Promise<JobFormState> {
  await requireStaff();
  try {
    await prisma.job.create({
      data: {
        title: formData.get('title') as string,
        status: (formData.get('status') as JobStatus) || 'pending',
        address: optionalString(formData.get('address')),
        scheduledStart: optionalString(formData.get('scheduledStart')) ? new Date(formData.get('scheduledStart') as string) : undefined,
        scheduledEnd: optionalString(formData.get('scheduledEnd')) ? new Date(formData.get('scheduledEnd') as string) : undefined,
        notes: optionalString(formData.get('notes')),
        customerId: formData.get('customerId') as string,
        estimateId: optionalString(formData.get('estimateId')),
      },
    });
    revalidatePath('/jobs');
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to create job' };
  }
}

export async function updateJob(prevState: unknown, formData: FormData): Promise<JobFormState> {
  await requireStaff();
  const id = formData.get('id') as string;
  try {
    await prisma.job.update({
      where: { id },
      data: {
        title: formData.get('title') as string,
        status: (formData.get('status') as JobStatus) || 'pending',
        address: optionalString(formData.get('address')),
        scheduledStart: optionalString(formData.get('scheduledStart')) ? new Date(formData.get('scheduledStart') as string) : null,
        scheduledEnd: optionalString(formData.get('scheduledEnd')) ? new Date(formData.get('scheduledEnd') as string) : null,
        notes: optionalString(formData.get('notes')),
        customerId: formData.get('customerId') as string,
        estimateId: optionalString(formData.get('estimateId')),
      },
    });
    revalidatePath('/jobs');
    revalidatePath(`/jobs/${id}`);
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to update job' };
  }
}

export async function deleteJob(formData: FormData) {
  await requireStaff();
  const id = formData.get('id') as string;
  await prisma.job.delete({ where: { id } });
  revalidatePath('/jobs');
  redirect('/jobs');
}

// -------------------- Schedule --------------------

export type AppointmentFormState = { error?: string; success?: boolean };

export async function createAppointment(prevState: unknown, formData: FormData): Promise<AppointmentFormState> {
  await requireStaff();
  try {
    await prisma.appointment.create({
      data: {
        title: formData.get('title') as string,
        start: new Date(formData.get('start') as string),
        end: new Date(formData.get('end') as string),
        description: optionalString(formData.get('description')),
        jobId: optionalString(formData.get('jobId')),
        userId: optionalString(formData.get('userId')),
      },
    });
    revalidatePath('/schedule');
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to create appointment' };
  }
}

export async function updateAppointment(prevState: unknown, formData: FormData): Promise<AppointmentFormState> {
  await requireStaff();
  const id = formData.get('id') as string;
  try {
    await prisma.appointment.update({
      where: { id },
      data: {
        title: formData.get('title') as string,
        start: new Date(formData.get('start') as string),
        end: new Date(formData.get('end') as string),
        description: optionalString(formData.get('description')),
        jobId: optionalString(formData.get('jobId')),
        userId: optionalString(formData.get('userId')),
      },
    });
    revalidatePath('/schedule');
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to update appointment' };
  }
}

export async function deleteAppointment(formData: FormData) {
  await requireStaff();
  const id = formData.get('id') as string;
  await prisma.appointment.delete({ where: { id } });
  revalidatePath('/schedule');
  redirect('/schedule');
}

// -------------------- Crew --------------------

export async function assignCrewToJob(formData: FormData) {
  await requireStaff();
  const jobId = formData.get('jobId') as string;
  const userId = formData.get('userId') as string;
  await prisma.jobCrewAssignment.create({
    data: { jobId, userId },
  });
  revalidatePath('/crew');
  revalidatePath(`/jobs/${jobId}`);
}

export async function removeCrewAssignment(formData: FormData) {
  await requireStaff();
  const id = formData.get('id') as string;
  await prisma.jobCrewAssignment.delete({ where: { id } });
  revalidatePath('/crew');
}

// -------------------- Materials --------------------

export type MaterialOrderFormState = { error?: string; success?: boolean };

function parseMaterialLineItems(formData: FormData): { materialName: string; quantity: number; unitCost: string }[] {
  const entries = Array.from(formData.entries());
  const map = new Map<string, Partial<{ materialName: string; quantity: string; unitCost: string }>>();
  for (const [key, value] of entries) {
    const match = key.match(/^lineItems\[(\d+)\]\.(materialName|quantity|unitCost)$/);
    if (match) {
      const [, index, field] = match;
      const item = map.get(index) || {};
      item[field as 'materialName' | 'quantity' | 'unitCost'] = value as string;
      map.set(index, item);
    }
  }
  return Array.from(map.values())
    .filter((item) => item.materialName?.trim())
    .map((item) => ({
      materialName: item.materialName!.trim(),
      quantity: parseInt(item.quantity || '1', 10) || 1,
      unitCost: item.unitCost?.trim() || '0',
    }));
}

function calculateMaterialLineTotal(quantity: number, unitCost: string): string {
  return (quantity * parseFloat(unitCost || '0')).toFixed(2);
}

export async function createMaterialOrder(prevState: unknown, formData: FormData): Promise<MaterialOrderFormState> {
  await requireStaff();
  try {
    const supplier = formData.get('supplier') as string;
    const lineItems = parseMaterialLineItems(formData);
    const total = lineItems.reduce((sum, li) => sum + parseFloat(calculateMaterialLineTotal(li.quantity, li.unitCost)), 0);
    await prisma.materialOrder.create({
      data: {
        supplier,
        status: (formData.get('status') as MaterialOrderStatus) || 'pending',
        orderedAt: optionalString(formData.get('orderedAt')) ? new Date(formData.get('orderedAt') as string) : null,
        deliveredAt: optionalString(formData.get('deliveredAt')) ? new Date(formData.get('deliveredAt') as string) : null,
        total: total.toFixed(2),
        lineItems: {
          create: lineItems.map((li) => ({
            materialName: li.materialName,
            quantity: li.quantity,
            unitCost: li.unitCost,
            total: calculateMaterialLineTotal(li.quantity, li.unitCost),
          })),
        },
      },
    });
    revalidatePath('/materials');
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to create material order' };
  }
}

export async function updateMaterialOrder(prevState: unknown, formData: FormData): Promise<MaterialOrderFormState> {
  await requireStaff();
  const id = formData.get('id') as string;
  try {
    const supplier = formData.get('supplier') as string;
    const lineItems = parseMaterialLineItems(formData);
    const total = lineItems.reduce((sum, li) => sum + parseFloat(calculateMaterialLineTotal(li.quantity, li.unitCost)), 0);
    await prisma.$transaction([
      prisma.materialOrderLineItem.deleteMany({ where: { orderId: id } }),
      prisma.materialOrder.update({
        where: { id },
        data: {
          supplier,
          status: (formData.get('status') as MaterialOrderStatus) || 'pending',
          orderedAt: optionalString(formData.get('orderedAt')) ? new Date(formData.get('orderedAt') as string) : null,
          deliveredAt: optionalString(formData.get('deliveredAt')) ? new Date(formData.get('deliveredAt') as string) : null,
          total: total.toFixed(2),
          lineItems: {
            create: lineItems.map((li) => ({
              materialName: li.materialName,
              quantity: li.quantity,
              unitCost: li.unitCost,
              total: calculateMaterialLineTotal(li.quantity, li.unitCost),
            })),
          },
        },
      }),
    ]);
    revalidatePath('/materials');
    revalidatePath(`/materials/${id}`);
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to update material order' };
  }
}

export async function deleteMaterialOrder(formData: FormData) {
  await requireStaff();
  const id = formData.get('id') as string;
  await prisma.materialOrder.delete({ where: { id } });
  revalidatePath('/materials');
  redirect('/materials');
}

// -------------------- Photos --------------------

export type PhotoFormState = { error?: string; success?: boolean };

export async function createPhoto(prevState: unknown, formData: FormData): Promise<PhotoFormState> {
  await requireStaff();
  try {
    await prisma.photo.create({
      data: {
        url: formData.get('url') as string,
        caption: optionalString(formData.get('caption')),
        jobId: formData.get('jobId') as string,
      },
    });
    revalidatePath('/photos');
    revalidatePath(`/jobs/${formData.get('jobId')}`);
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to add photo' };
  }
}

export async function deletePhoto(formData: FormData) {
  await requireStaff();
  const id = formData.get('id') as string;
  await prisma.photo.delete({ where: { id } });
  revalidatePath('/photos');
}

// -------------------- Documents --------------------

export type DocumentFormState = { error?: string; success?: boolean };

export async function createDocument(prevState: unknown, formData: FormData): Promise<DocumentFormState> {
  await requireStaff();
  try {
    await prisma.document.create({
      data: {
        name: formData.get('name') as string,
        url: formData.get('url') as string,
        entityType: formData.get('entityType') as string,
        entityId: formData.get('entityId') as string,
        jobId: optionalString(formData.get('jobId')),
      },
    });
    revalidatePath('/documents');
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to add document' };
  }
}

export async function deleteDocument(formData: FormData) {
  await requireStaff();
  const id = formData.get('id') as string;
  await prisma.document.delete({ where: { id } });
  revalidatePath('/documents');
}

// -------------------- Misc --------------------

export async function updateInvoiceStatus(formData: FormData) {
  await requireStaff();
  const id = formData.get('id') as string;
  const status = formData.get('status') as InvoiceStatus;
  const paidAt = status === 'paid' ? new Date() : null;
  await prisma.invoice.update({
    where: { id },
    data: { status, paidAt },
  });
  revalidatePath('/invoices');
}

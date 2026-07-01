'use server';

import { prisma } from '@/lib/prisma';
import { requireCustomer } from '@/lib/auth';

export async function getCustomerPortalData() {
  const user = await requireCustomer();
  const customer = await prisma.customer.findUnique({
    where: { userId: user.id },
    include: {
      jobs: { orderBy: { createdAt: 'desc' }, take: 5 },
      invoices: {
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { payments: true },
      },
    },
  });
  if (!customer) {
    throw new Error('Customer record not found');
  }
  return customer;
}

export async function getCustomerJobs() {
  const user = await requireCustomer();
  const customer = await prisma.customer.findUnique({
    where: { userId: user.id },
    include: { jobs: { orderBy: { createdAt: 'desc' }, include: { crewAssignments: { include: { user: true } }, photos: true } } },
  });
  if (!customer) {
    throw new Error('Customer record not found');
  }
  return customer.jobs;
}

export async function getCustomerInvoices() {
  const user = await requireCustomer();
  const customer = await prisma.customer.findUnique({
    where: { userId: user.id },
    include: {
      invoices: {
        orderBy: { createdAt: 'desc' },
        include: { payments: true, job: true },
      },
    },
  });
  if (!customer) {
    throw new Error('Customer record not found');
  }
  return customer.invoices;
}

export async function getCustomerPhotos() {
  const user = await requireCustomer();
  const customer = await prisma.customer.findUnique({
    where: { userId: user.id },
    include: {
      jobs: {
        include: {
          photos: { orderBy: { uploadedAt: 'desc' } },
        },
      },
    },
  });
  if (!customer) {
    throw new Error('Customer record not found');
  }
  return customer.jobs.flatMap((job) =>
    job.photos.map((photo) => ({ ...photo, job }))
  );
}

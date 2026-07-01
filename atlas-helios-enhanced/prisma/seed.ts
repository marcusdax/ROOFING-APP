import { PrismaClient, UserRole, LeadStatus, EstimateStatus, JobStatus, InvoiceStatus, MaterialOrderStatus, PaymentMethod } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('password', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@atlas.local' },
    update: {},
    create: { email: 'admin@atlas.local', name: 'Admin User', role: UserRole.admin, password: passwordHash },
  });

  const office = await prisma.user.upsert({
    where: { email: 'office@atlas.local' },
    update: {},
    create: { email: 'office@atlas.local', name: 'Office Manager', role: UserRole.office, password: passwordHash },
  });

  const estimator = await prisma.user.upsert({
    where: { email: 'estimator@atlas.local' },
    update: {},
    create: { email: 'estimator@atlas.local', name: 'Estimator', role: UserRole.estimator, password: passwordHash },
  });

  const crew = await prisma.user.upsert({
    where: { email: 'crew@atlas.local' },
    update: {},
    create: { email: 'crew@atlas.local', name: 'Crew Lead', role: UserRole.crew, password: passwordHash },
  });

  const customerUser = await prisma.user.upsert({
    where: { email: 'homeowner@demo.com' },
    update: {},
    create: { email: 'homeowner@demo.com', name: 'Demo Homeowner', role: UserRole.customer, password: passwordHash },
  });

  const customer = await prisma.customer.upsert({
    where: { email: 'homeowner@demo.com' },
    update: {},
    create: {
      name: 'Demo Homeowner',
      email: 'homeowner@demo.com',
      phone: '555-0100',
      address: '123 Shingle Lane',
      city: 'Rooftown',
      state: 'TX',
      zip: '75001',
      userId: customerUser.id,
    },
  });

  const lead = await prisma.lead.create({
    data: {
      source: 'Website',
      status: LeadStatus.qualified,
      estimatedValue: 15000,
      notes: 'Needs full roof replacement after hail storm.',
      customerId: customer.id,
    },
  });

  const estimate = await prisma.estimate.create({
    data: {
      title: 'Hail Damage Roof Replacement',
      description: 'Complete tear-off and replacement with architectural shingles.',
      status: EstimateStatus.sent,
      totalAmount: 14500,
      customerId: customer.id,
      lineItems: {
        create: [
          { description: 'Tear-off and disposal', quantity: 1, unitPrice: 2500, total: 2500 },
          { description: 'Architectural shingles', quantity: 30, unitPrice: 350, total: 10500 },
          { description: 'Synthetic underlayment', quantity: 1, unitPrice: 1500, total: 1500 },
        ],
      },
    },
  });

  const job = await prisma.job.create({
    data: {
      title: 'Hail Damage Roof Replacement',
      status: JobStatus.scheduled,
      address: '123 Shingle Lane, Rooftown, TX 75001',
      scheduledStart: new Date(Date.now() + 86400000 * 3),
      scheduledEnd: new Date(Date.now() + 86400000 * 5),
      notes: 'Customer prefers morning start.',
      customerId: customer.id,
      estimateId: estimate.id,
      crewAssignments: {
        create: [{ userId: crew.id }],
      },
    },
  });

  await prisma.appointment.create({
    data: {
      title: 'Roof replacement - Day 1',
      start: new Date(Date.now() + 86400000 * 3),
      end: new Date(Date.now() + 86400000 * 3 + 28800000),
      description: 'Tear-off and prep',
      jobId: job.id,
      userId: crew.id,
    },
  });

  const invoice = await prisma.invoice.create({
    data: {
      amount: 14500,
      status: InvoiceStatus.sent,
      dueDate: new Date(Date.now() + 86400000 * 14),
      customerId: customer.id,
      jobId: job.id,
    },
  });

  await prisma.payment.create({
    data: {
      amount: 2500,
      method: PaymentMethod.check,
      invoiceId: invoice.id,
    },
  });

  await prisma.materialOrder.create({
    data: {
      supplier: 'Atlas Roofing Supply',
      status: MaterialOrderStatus.ordered,
      total: 8200,
      orderedAt: new Date(),
      lineItems: {
        create: [
          { materialName: 'Architectural shingles (bundles)', quantity: 90, unitCost: 75, total: 6750 },
          { materialName: 'Synthetic underlayment rolls', quantity: 10, unitCost: 95, total: 950 },
          { materialName: 'Drip edge flashing', quantity: 20, unitCost: 25, total: 500 },
        ],
      },
    },
  });

  await prisma.photo.create({
    data: {
      url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80',
      caption: 'Pre-work roof condition',
      jobId: job.id,
    },
  });

  await prisma.document.create({
    data: {
      name: 'Signed Estimate.pdf',
      url: '#',
      entityType: 'estimate',
      entityId: estimate.id,
      jobId: job.id,
    },
  });

  console.log({ admin, office, estimator, crew, customerUser, customer, lead, estimate, job, invoice });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

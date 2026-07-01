import { cookies } from 'next/headers';
import { getIronSession, IronSession } from 'iron-session';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { UserRole } from '@prisma/client';
import { prisma } from './prisma';

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
};

export type AppSession = IronSession<{ user?: SessionUser }>;

const sessionOptions = {
  cookieName: 'atlas-helios-session',
  password: process.env.SESSION_SECRET!,
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax' as const,
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
};

export async function getSession(): Promise<AppSession> {
  return getIronSession(await cookies(), sessionOptions);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function login(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  if (!user || !user.active) {
    return { ok: false, error: 'Invalid email or password' };
  }
  const valid = await verifyPassword(password, user.password);
  if (!valid) {
    return { ok: false, error: 'Invalid email or password' };
  }
  const session = await getSession();
  session.user = { id: user.id, email: user.email, name: user.name, role: user.role };
  await session.save();
  return { ok: true };
}

export async function logout(): Promise<void> {
  const session = await getSession();
  session.destroy();
}

export async function requireAuth(): Promise<SessionUser> {
  const session = await getSession();
  if (!session.user) {
    redirect('/login');
  }
  return session.user;
}

export async function requireRole(...roles: UserRole[]): Promise<SessionUser> {
  const user = await requireAuth();
  if (!roles.includes(user.role)) {
    redirect('/login');
  }
  return user;
}

export async function requireCustomer(): Promise<SessionUser> {
  return requireRole(UserRole.customer);
}

export async function requireStaff(): Promise<SessionUser> {
  return requireRole(UserRole.admin, UserRole.office, UserRole.estimator, UserRole.crew);
}

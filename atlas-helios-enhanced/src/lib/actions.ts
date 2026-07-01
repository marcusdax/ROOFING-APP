'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { login as authLogin, logout as authLogout } from './auth';

export async function login(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const result = await authLogin(email, password);
  if (!result.ok) {
    return { error: result.error };
  }
  redirect('/');
}

export async function logout() {
  await authLogout();
  redirect('/login');
}

export async function customerLogin(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const result = await authLogin(email, password);
  if (!result.ok) {
    return { error: result.error };
  }
  redirect('/customer/dashboard');
}

// Generic revalidation helper
export async function refresh(path: string) {
  revalidatePath(path);
}

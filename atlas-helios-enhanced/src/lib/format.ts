import { format } from 'date-fns';

export function formatCurrency(value: number | string | null | undefined): string {
  const num = typeof value === 'string' ? parseFloat(value) : value ?? 0;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);
}

export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return '—';
  return format(new Date(value), 'MMM d, yyyy');
}

export function formatDateTime(value: Date | string | null | undefined): string {
  if (!value) return '—';
  return format(new Date(value), 'MMM d, yyyy h:mm a');
}

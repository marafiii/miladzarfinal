export function formatPrice(amount: number, currency = 'IRR'): string {
  if (currency === 'IRR') {
    return `${amount.toLocaleString('fa-IR')} تومان`;
  }
  return amount.toLocaleString('fa-IR');
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fa-IR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('fa-IR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const VIP_LABELS: Record<string, string> = {
  BRONZE: 'برنز',
  SILVER: 'نقره‌ای',
  GOLD: 'طلایی',
  PLATINUM: 'پلاتینیوم',
};

export const KYC_LABELS: Record<string, string> = {
  NOT_SUBMITTED: 'ارسال نشده',
  PENDING: 'در انتظار بررسی',
  VERIFIED: 'تأیید شده',
  REJECTED: 'رد شده',
};

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: 'در انتظار پرداخت',
  PROCESSING: 'در حال پردازش',
  SHIPPED: 'ارسال شده',
  DELIVERED: 'تحویل شده',
  CANCELLED: 'لغو شده',
};

export const ORDER_STATUS_COLORS: Record<
  string,
  'default' | 'warning' | 'info' | 'success' | 'danger'
> = {
  PENDING: 'warning',
  PROCESSING: 'info',
  SHIPPED: 'info',
  DELIVERED: 'success',
  CANCELLED: 'danger',
};

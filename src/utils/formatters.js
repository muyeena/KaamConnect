export function formatCurrency(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatWageRange(minWage, maxWage) {
  const min = Number(minWage) || 0;
  const max = Number(maxWage) || 0;
  if (min > 0 && max > min) {
    return `${formatCurrency(min)} – ${formatCurrency(max)} / day`;
  }
  if (min > 0) return `${formatCurrency(min)} / day`;
  if (max > 0) return `Up to ${formatCurrency(max)} / day`;
  return 'Wage negotiable';
}

export function normalizePhone(raw = '') {
  const digits = String(raw).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export function phoneToAuthEmail(phone) {
  const clean = normalizePhone(phone);
  return `w_${clean}@auth.kaamconnect.local`;
}

export function isSyntheticAuthEmail(email = '') {
  return String(email).endsWith('@auth.kaamconnect.local');
}

export function getInitials(name = 'KC') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'KC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function toTimestampMs(value) {
  if (!value) return 0;
  if (typeof value === 'number') return value;
  if (value instanceof Date) return value.getTime();
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (typeof value.seconds === 'number') return value.seconds * 1000;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function formatDate(value) {
  const ms = toTimestampMs(value);
  if (!ms) return 'Recently';
  return new Date(ms).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatRelativeDate(value) {
  const ms = toTimestampMs(value);
  if (!ms) return 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  const days = Math.floor(diffSec / 86400);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return formatDate(ms);
}

export function isJobExpired(job) {
  if (!job?.expiresAt) return false;
  const expMs = toTimestampMs(job.expiresAt);
  if (!expMs) return false;
  // Treat YYYY-MM-DD expiry as end of that day
  const endOfDay = expMs + (String(job.expiresAt).length === 10 ? 86399000 : 0);
  return Date.now() > endOfDay;
}

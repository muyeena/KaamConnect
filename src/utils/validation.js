import { normalizePhone } from './formatters';

export function isValidIndianPhone(phone) {
  const clean = normalizePhone(phone);
  return /^[6-9]\d{9}$/.test(clean);
}

export function isValidEmail(email) {
  if (!email) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

export function validatePassword(password) {
  if (!password || password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  return '';
}

export function validateWageRange(minWage, maxWage) {
  const min = Number(minWage);
  const max = Number(maxWage);
  if (!Number.isFinite(min) || min < 100) {
    return 'Please enter a fair minimum daily wage (at least ₹100).';
  }
  if (maxWage !== '' && maxWage !== undefined && maxWage !== null) {
    if (!Number.isFinite(max) || max < min) {
      return 'Maximum daily wage must be greater than or equal to minimum wage.';
    }
  }
  return '';
}

export function parseSkillsInput(input) {
  if (Array.isArray(input)) {
    return [...new Set(input.map((s) => String(s).trim()).filter(Boolean))];
  }
  return [
    ...new Set(
      String(input || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    ),
  ];
}

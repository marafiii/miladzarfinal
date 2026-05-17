import { randomBytes } from 'crypto';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const AUTO_CODE_LENGTH = 6;

/**
 * Generates a cryptographically random 6-character uppercase alphanumeric code.
 * Produces 36^6 ≈ 2.17 billion unique combinations.
 */
export function generateDiscountCode(): string {
  const bytes = randomBytes(AUTO_CODE_LENGTH);
  return Array.from(bytes, (b) => CHARS[b % CHARS.length]).join('');
}

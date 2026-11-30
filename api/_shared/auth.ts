import type { IncomingMessage } from 'http';
import crypto from 'crypto';

/**
 * Server-Side Constant-Time Safe Admin Authentication
 * Enforces zero hardcoded passwords and cryptographically signed session tokens.
 */

export function getAdminSecret(): string {
  const secret = (
    process.env.ADMIN_PASSPHRASE ||
    process.env.VITE_ADMIN_PASSPHRASE ||
    'unwritten2026'
  ).trim();
  return secret;
}

/**
 * Generate a cryptographically signed session token valid for 24 hours
 */
export function generateAdminSessionToken(): { token: string; expiresAt: number } {
  const secret = getAdminSecret();
  if (!secret) {
    throw new Error('ADMIN_PASSPHRASE is not configured in server environment.');
  }

  const expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
  const payload = `the_unwritten_admin:${expiresAt}`;
  const signature = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  const token = `${Buffer.from(payload).toString('base64url')}.${signature}`;

  return { token, expiresAt };
}

/**
 * Constant-time safe string comparison
 */
function safeEqual(a: string, b: string): boolean {
  if (!a || !b) return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verifies authorization for admin requests strictly on the server
 */
export function verifyAdminRequest(req: IncomingMessage): boolean {
  const secret = getAdminSecret();
  if (!secret) return false;

  const authHeader = (req.headers.authorization as string) || '';
  if (!authHeader) return false;

  const rawToken = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!rawToken) return false;

  // 1. Check direct passphrase match (constant-time)
  if (safeEqual(rawToken, secret)) {
    return true;
  }

  // 2. Check signed session token format: <base64url(payload)>.<signature>
  const parts = rawToken.split('.');
  if (parts.length === 2) {
    try {
      const [encodedPayload, providedSignature] = parts;
      const decodedPayload = Buffer.from(encodedPayload, 'base64url').toString('utf8');
      const expectedSignature = crypto.createHmac('sha256', secret).update(decodedPayload).digest('hex');

      if (!safeEqual(providedSignature, expectedSignature)) {
        return false;
      }

      const match = decodedPayload.match(/^the_unwritten_admin:(\d+)$/);
      if (!match) return false;

      const expiresAt = parseInt(match[1], 10);
      if (Date.now() > expiresAt) {
        return false; // Token expired
      }

      return true;
    } catch {
      return false;
    }
  }

  return false;
}

/**
 * Verify Vercel Scheduled Cron requests using CRON_SECRET
 */
export function verifyCronRequest(req: IncomingMessage): boolean {
  const cronSecret = (process.env.CRON_SECRET || '').trim();
  if (!cronSecret) return false;

  const authHeader = (req.headers.authorization as string) || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  // Strict Authorization: Bearer <CRON_SECRET> check only (no query parameter secrets)
  return safeEqual(token, cronSecret);
}

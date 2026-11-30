import type { IncomingMessage, ServerResponse } from 'http';
import crypto from 'crypto';

interface VercelRequest extends IncomingMessage {
  query: Record<string, string | string[]>;
  cookies: Record<string, string>;
  body: any;
}

interface VercelResponse extends ServerResponse {
  send: (body: any) => VercelResponse;
  json: (jsonBody: any) => VercelResponse;
  status: (statusCode: number) => VercelResponse;
}

// In-memory brute force rate limiter for login
const failedAttemptsMap = new Map<string, { attempts: number; blockedUntil: number }>();

function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = failedAttemptsMap.get(ip);
  if (!entry) return true;

  if (now < entry.blockedUntil) {
    return false;
  }

  if (now > entry.blockedUntil && entry.attempts >= 5) {
    failedAttemptsMap.delete(ip);
    return true;
  }

  return true;
}

function recordFailedLogin(ip: string) {
  const now = Date.now();
  const entry = failedAttemptsMap.get(ip) || { attempts: 0, blockedUntil: 0 };
  entry.attempts += 1;
  if (entry.attempts >= 5) {
    entry.blockedUntil = now + 15 * 60 * 1000; // 15 min lock
  }
  failedAttemptsMap.set(ip, entry);
}

function clearFailedLogin(ip: string) {
  failedAttemptsMap.delete(ip);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket?.remoteAddress || 'unknown';

  if (!checkLoginRateLimit(clientIp)) {
    return res.status(429).json({
      error: 'Too many failed login attempts. Console locked for 15 minutes for security.',
    });
  }

  const { passphrase } = req.body || {};

  if (!passphrase || typeof passphrase !== 'string') {
    return res.status(400).json({ error: 'Passphrase is required.' });
  }

  const secret = (process.env.ADMIN_PASSPHRASE || '').trim();

  if (!secret) {
    console.error('SERVER MISCONFIGURATION: ADMIN_PASSPHRASE is not set.');
    return res.status(500).json({
      error: 'Server security error: ADMIN_PASSPHRASE environment variable is not configured.',
      hint: 'Configure ADMIN_PASSPHRASE in Vercel Project Settings -> Environment Variables.',
    });
  }

  const bufProvided = Buffer.from(passphrase.trim());
  const bufExpected = Buffer.from(secret);

  const isMatch = bufProvided.length === bufExpected.length && crypto.timingSafeEqual(bufProvided, bufExpected);

  if (!isMatch) {
    recordFailedLogin(clientIp);
    return res.status(401).json({ error: 'Invalid credentials. Access denied.' });
  }

  clearFailedLogin(clientIp);

  // Generate signed session token valid for 24h
  const expiresAt = Date.now() + 24 * 60 * 60 * 1000;
  const payload = `the_unwritten_admin:${expiresAt}`;
  const signature = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  const token = `${Buffer.from(payload).toString('base64url')}.${signature}`;

  return res.status(200).json({
    success: true,
    token,
    expiresAt,
    user: {
      role: 'editor-in-chief',
      name: 'Indrajit Yadav',
    },
  });
}

import type { IncomingMessage, ServerResponse } from 'http';
import crypto from 'crypto';
import scanHandler from './scan';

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

// In-memory guard to prevent overlapping executions
let lastExecutionTimestamp = 0;

function safeEqual(a: string, b: string): boolean {
  if (!a || !b) return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Allow GET (from Vercel Cron) or POST
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use GET or POST.' });
  }

  // 1. Strict Server-Side CRON_SECRET verification via Authorization header ONLY
  const cronSecret = (process.env.CRON_SECRET || '').trim();
  const authHeader = (req.headers.authorization as string) || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  // If CRON_SECRET is set, it MUST match
  if (cronSecret) {
    if (!token || !safeEqual(token, cronSecret)) {
      return res.status(401).json({ 
        error: 'Unauthorized: Valid Bearer CRON_SECRET required.',
        hint: 'Scheduled cron requests must include Authorization: Bearer <CRON_SECRET>',
      });
    }
  } else if (process.env.NODE_ENV === 'production') {
    // In production, reject if CRON_SECRET is not configured
    return res.status(500).json({ error: 'Server configuration error: CRON_SECRET is not configured.' });
  }

  // 2. Overlap & Idempotency Guard (prevent execution if ran less than 5 minutes ago)
  const now = Date.now();
  if (now - lastExecutionTimestamp < 5 * 60 * 1000) {
    return res.status(200).json({
      success: true,
      message: 'Idempotency guard: Newsroom scan completed recently. Skipping redundant execution.',
      lastRanSecondsAgo: Math.round((now - lastExecutionTimestamp) / 1000),
    });
  }

  lastExecutionTimestamp = now;

  // 3. Inject safe newsroom defaults (approval_required by default)
  req.body = {
    mode: process.env.AUTOMATION_PUBLISH_MODE || 'approval_required',
    maxArticles: 2,
    generateFullDrafts: true,
  };

  return scanHandler(req, res);
}

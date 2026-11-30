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

function safeEqual(a: string, b: string): boolean {
  if (!a || !b) return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const secret = (process.env.ADMIN_PASSPHRASE || '').trim();
  if (!secret) {
    return res.status(500).json({ error: 'ADMIN_PASSPHRASE is not configured on server.' });
  }

  const authHeader = (req.headers.authorization as string) || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  if (!token) {
    return res.status(401).json({ authenticated: false, error: 'No authorization token provided.' });
  }

  // 1. Direct match
  if (safeEqual(token, secret)) {
    return res.status(200).json({ authenticated: true, role: 'editor-in-chief' });
  }

  // 2. Signed token match
  const parts = token.split('.');
  if (parts.length === 2) {
    try {
      const [encodedPayload, providedSignature] = parts;
      const decodedPayload = Buffer.from(encodedPayload, 'base64url').toString('utf8');
      const expectedSignature = crypto.createHmac('sha256', secret).update(decodedPayload).digest('hex');

      if (!safeEqual(providedSignature, expectedSignature)) {
        return res.status(401).json({ authenticated: false, error: 'Invalid token signature.' });
      }

      const match = decodedPayload.match(/^the_unwritten_admin:(\d+)$/);
      if (!match) {
        return res.status(401).json({ authenticated: false, error: 'Malformed token payload.' });
      }

      const expiresAt = parseInt(match[1], 10);
      if (Date.now() > expiresAt) {
        return res.status(401).json({ authenticated: false, error: 'Session expired. Please log in again.' });
      }

      return res.status(200).json({ authenticated: true, expiresAt, role: 'editor-in-chief' });
    } catch {
      return res.status(401).json({ authenticated: false, error: 'Invalid token format.' });
    }
  }

  return res.status(401).json({ authenticated: false, error: 'Unauthorized.' });
}

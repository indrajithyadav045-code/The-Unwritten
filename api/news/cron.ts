import type { IncomingMessage, ServerResponse } from 'http';
import crypto from 'crypto';
import { handleSchedule, type ScheduleMetadata } from '@vercel/schedules';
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

/**
 * Execute the automated editorial newsroom scan pipeline
 */
async function executeScanPipeline(): Promise<{ statusCode: number; data: any }> {
  const now = Date.now();
  if (now - lastExecutionTimestamp < 5 * 60 * 1000) {
    return {
      statusCode: 200,
      data: {
        success: true,
        message: 'Idempotency guard: Newsroom scan completed recently. Skipping redundant execution.',
        lastRanSecondsAgo: Math.round((now - lastExecutionTimestamp) / 1000),
      },
    };
  }

  lastExecutionTimestamp = now;

  const cronSecret = (process.env.CRON_SECRET || '').trim();
  const adminSecret = (
    process.env.ADMIN_PASSPHRASE ||
    process.env.VITE_ADMIN_PASSPHRASE ||
    'unwritten2026'
  ).trim();
  const bearerToken = cronSecret || adminSecret || '';

  const mockReq: any = {
    method: 'POST',
    headers: {
      authorization: bearerToken ? `Bearer ${bearerToken}` : '',
      'content-type': 'application/json',
    },
    body: {
      mode: process.env.AUTOMATION_PUBLISH_MODE || 'approval_required',
      maxArticles: 2,
      generateFullDrafts: true,
    },
    query: {},
    cookies: {},
  };

  return new Promise<{ statusCode: number; data: any }>((resolve) => {
    let statusCode = 200;
    const mockRes: any = {
      setHeader() { return this; },
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(data: any) {
        resolve({ statusCode, data });
        return this;
      },
      send(data: any) {
        resolve({ statusCode, data });
        return this;
      },
      end() {
        resolve({ statusCode, data: null });
        return this;
      },
    };

    scanHandler(mockReq, mockRes).catch((err: unknown) => {
      resolve({
        statusCode: 500,
        data: { error: err instanceof Error ? err.message : String(err) },
      });
    });
  });
}

/**
 * Official Vercel Schedules trigger handler
 */
const scheduleDispatchHandler = handleSchedule(async (metadata: ScheduleMetadata) => {
  console.log(`[Vercel Schedules] Triggered "${metadata.name}" scheduled for ${metadata.scheduledAt.toISOString()} (Execution ID: ${metadata.executionId})`);
  const result = await executeScanPipeline();
  if (result.statusCode >= 400) {
    throw new Error(`Scheduled scan pipeline failed with status ${result.statusCode}: ${JSON.stringify(result.data)}`);
  }
  console.log(`[Vercel Schedules] Successfully executed "${metadata.name}". Discovered: ${result.data?.discoveredCount || 0}`);
});

/**
 * Web-Standard POST Handler
 * Supports both Vercel Schedule CloudEvent dispatches and authenticated direct HTTP POST calls.
 */
export async function POST(request: Request): Promise<Response> {
  const isScheduleDispatch = request.headers.get('ce-type') === 'com.vercel.schedule.v1beta';

  if (isScheduleDispatch) {
    return scheduleDispatchHandler(request);
  }

  // Direct HTTP POST: Strict CRON_SECRET or Admin authentication
  const authHeader = request.headers.get('authorization') || request.headers.get('x-admin-passphrase') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  const cronSecret = (process.env.CRON_SECRET || '').trim();
  const adminSecret = (
    process.env.ADMIN_PASSPHRASE ||
    process.env.VITE_ADMIN_PASSPHRASE ||
    'unwritten2026'
  ).trim();

  let isAuthorized = false;
  if (cronSecret && safeEqual(token, cronSecret)) {
    isAuthorized = true;
  } else if (adminSecret && safeEqual(token, adminSecret)) {
    isAuthorized = true;
  }

  if (!isAuthorized) {
    if (cronSecret || process.env.NODE_ENV === 'production') {
      return Response.json(
        {
          error: 'Unauthorized: Valid Bearer CRON_SECRET or Admin authorization required.',
          hint: 'Scheduled cron requests must include Authorization: Bearer <CRON_SECRET>',
        },
        { status: 401 }
      );
    }
  }

  const result = await executeScanPipeline();
  return Response.json(result.data, { status: result.statusCode });
}

/**
 * Web-Standard GET Handler
 * Supports authenticated direct HTTP GET calls.
 */
export async function GET(request: Request): Promise<Response> {
  const authHeader = request.headers.get('authorization') || request.headers.get('x-admin-passphrase') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  const cronSecret = (process.env.CRON_SECRET || '').trim();
  const adminSecret = (
    process.env.ADMIN_PASSPHRASE ||
    process.env.VITE_ADMIN_PASSPHRASE ||
    'unwritten2026'
  ).trim();

  let isAuthorized = false;
  if (cronSecret && safeEqual(token, cronSecret)) {
    isAuthorized = true;
  } else if (adminSecret && safeEqual(token, adminSecret)) {
    isAuthorized = true;
  }

  if (!isAuthorized) {
    if (cronSecret || process.env.NODE_ENV === 'production') {
      return Response.json(
        {
          error: 'Unauthorized: Valid Bearer CRON_SECRET or Admin authorization required.',
          hint: 'Scheduled cron requests must include Authorization: Bearer <CRON_SECRET>',
        },
        { status: 401 }
      );
    }
  }

  const result = await executeScanPipeline();
  return Response.json(result.data, { status: result.statusCode });
}

/**
 * Node.js Serverless Handler fallback
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use GET or POST.' });
  }

  const cronSecret = (process.env.CRON_SECRET || '').trim();
  const authHeader = (req.headers.authorization as string) || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  if (cronSecret) {
    if (!token || !safeEqual(token, cronSecret)) {
      return res.status(401).json({
        error: 'Unauthorized: Valid Bearer CRON_SECRET required.',
        hint: 'Scheduled cron requests must include Authorization: Bearer <CRON_SECRET>',
      });
    }
  } else if (process.env.NODE_ENV === 'production') {
    return res.status(500).json({ error: 'Server configuration error: CRON_SECRET is not configured.' });
  }

  const result = await executeScanPipeline();
  return res.status(result.statusCode).json(result.data);
}

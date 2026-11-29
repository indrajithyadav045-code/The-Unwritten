import type { VercelRequest, VercelResponse } from '../_shared/types';
import scanHandler from './scan';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Allow GET for Vercel Cron executions
  if (req.method === 'GET' || req.method === 'POST') {
    // Inject automated defaults for scheduled runs
    req.body = {
      mode: process.env.AUTOMATION_PUBLISH_MODE || 'approval_required',
      maxArticles: 2,
      generateFullDrafts: true,
    };
    return scanHandler(req, res);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

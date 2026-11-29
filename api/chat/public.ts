import type { VercelRequest, VercelResponse } from '../_shared/types';
import { callGroqChat, checkRateLimit, SYSTEM_PROMPTS, GROQ_CONFIG } from '../_shared/groq';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS Headers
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

  try {
    const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket?.remoteAddress || 'anonymous-client';

    // Rate limiting: 25 requests per minute
    if (!checkRateLimit(clientIp, 25, 60000)) {
      return res.status(429).json({
        error: 'Too many queries. Please pause for a moment to allow thoughtful contemplation.',
      });
    }

    const { message, history = [], articlesContext = '' } = req.body || {};

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Message content is required.' });
    }

    // Input length limit for public endpoint
    const cleanMessage = message.trim().slice(0, 1500);

    // Format conversation history
    const safeHistory = Array.isArray(history)
      ? history.slice(-6).map((msg: { role: string; content: string }) => ({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: String(msg.content || '').slice(0, 1000),
        }))
      : [];

    const systemMessage = {
      role: 'system' as const,
      content: SYSTEM_PROMPTS.publicAssistant(articlesContext || 'No current articles passed.'),
    };

    const messages = [
      systemMessage,
      ...safeHistory,
      { role: 'user' as const, content: cleanMessage },
    ];

    const assistantReply = await callGroqChat({
      model: GROQ_CONFIG.defaultPublicModel,
      messages,
      temperature: 0.65,
      maxTokens: 1000,
    });

    return res.status(200).json({
      reply: assistantReply,
      timestamp: new Date().toISOString(),
    });
  } catch (error: unknown) {
    console.error('Public Chatbot Handler Error:', error);
    const errMessage = error instanceof Error ? error.message : 'Internal editorial synthesis error';
    return res.status(500).json({
      error: 'The editorial companion is temporarily resting. Please try again shortly.',
      details: process.env.NODE_ENV === 'development' ? errMessage : undefined,
    });
  }
}

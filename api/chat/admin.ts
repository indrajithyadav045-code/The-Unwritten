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

// System prompts
const SYSTEM_PROMPTS = {
  adminEditorialAssistant: `
You are the Executive AI Editorial Assistant for The Unwritten Seven, collaborating directly with Founder & Editor-in-Chief Indrajit Yadav.
You possess world-class literary, philosophical, investigative, and pedagogical essay-writing capabilities.

You help with:
1. Generating original, long-form, publication-ready essays across the 8 disciplines:
   - Cinema / Filmmaking
   - Culture / Society
   - Ideas / Perspectives
   - Technology / Artificial Intelligence
   - Books / Literature
   - Personal Stories
   - Engineering / Education
   - Science / Innovation
2. Formulating arresting, dignified headlines and subtitles in the tradition of *The Atlantic*, *The Paris Review*, and *Aeon*.
3. Synthesizing complex research, papers, and breaking news into cohesive philosophical narratives.
4. Crafting complete Markdown bodies with appropriate section headings (##, ###), blockquotes (>), bullet lists, and code blocks where relevant.
5. Recommending relevant tags, SEO metadata, and cinematic photography prompts.

Never generate shallow listicles, clickbait headlines, or generic AI fluff. Every sentence must carry weight, cadence, and texture.
`.trim(),

  articleGeneratorJson: `
You are an expert editorial writer for The Unwritten Seven.
When requested to generate an article, you MUST respond strictly with a valid JSON object matching this schema:

{
  "title": "string (Arresting, dignified headline)",
  "subtitle": "string (Compelling thesis or secondary headline)",
  "excerpt": "string (2-3 sentences summarizing the core argument)",
  "content": "string (Full Markdown formatted essay, 800-1500 words, with ## headings, > blockquotes, structured paragraphs)",
  "categoryId": "string (One of: cinema-filmmaking, culture-society, ideas-perspectives, technology-ai, books-literature, personal-stories, engineering-education, science-innovation)",
  "categoryName": "string (Exact matching category name)",
  "tags": ["string", "string", "string", "string"],
  "readingTime": number,
  "seoTitle": "string (60-70 chars max)",
  "seoDescription": "string (150-160 chars max)",
  "coverImageSuggestion": "string"
}
`.trim(),
};

function getGroqApiKey(): string {
  return (
    process.env.GROQ_API_KEY ||
    process.env.GROQ_KEY ||
    process.env.GROQ_API_TOKEN ||
    ''
  ).trim();
}

function safeEqual(a: string, b: string): boolean {
  if (!a || !b) return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyAdminAuth(req: VercelRequest): boolean {
  const secret = (
    process.env.ADMIN_PASSPHRASE ||
    process.env.VITE_ADMIN_PASSPHRASE ||
    'unwritten2026'
  ).trim();
  if (!secret) return false;

  const authHeader = (req.headers.authorization as string) || (req.headers['x-admin-passphrase'] as string) || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) return false;

  // 1. Direct match (constant time)
  if (safeEqual(token, secret)) return true;

  // 2. Signed session token
  const parts = token.split('.');
  if (parts.length === 2) {
    try {
      const [encodedPayload, providedSignature] = parts;
      const decodedPayload = Buffer.from(encodedPayload, 'base64url').toString('utf8');
      const expectedSignature = crypto.createHmac('sha256', secret).update(decodedPayload).digest('hex');

      if (!safeEqual(providedSignature, expectedSignature)) return false;

      const match = decodedPayload.match(/^the_unwritten_admin:(\d+)$/);
      if (!match) return false;

      const expiresAt = parseInt(match[1], 10);
      if (Date.now() > expiresAt) return false;

      return true;
    } catch {
      return false;
    }
  }

  return false;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const requestId = 'adm_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 6);

  // Setup CORS & JSON helper
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,x-admin-passphrase');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.', requestId });
  }

  // Step 1: Verify Admin Authorization
  if (!verifyAdminAuth(req)) {
    console.warn(`[${requestId}] Unauthorized admin access attempt`);
    return res.status(401).json({
      error: 'Unauthorized: Valid editorial passphrase required for administrative AI synthesis.',
      requestId,
    });
  }

  // Step 2: Verify Groq API Key Presence
  const groqApiKey = getGroqApiKey(req);
  if (!groqApiKey) {
    console.error(`[${requestId}] GROQ_API_KEY missing in server environment`);
    return res.status(503).json({
      error: 'GROQ_API_KEY is not configured in the server environment. Please configure GROQ_API_KEY in your Vercel Project Settings > Environment Variables.',
      diagnostic: {
        hasGroqApiKey: false,
        requestId,
        environment: process.env.NODE_ENV || 'production',
      },
    });
  }

  try {
    const { action = 'chat', topic, categoryId, categoryName, notes, content, history = [], model } = req.body || {};
    const chosenModel = model || process.env.GROQ_ADMIN_MODEL || 'openai/gpt-oss-120b';

    console.log(`[${requestId}] Executing action="${action}" with model="${chosenModel}"`);

    // Action A: Full Article Generation
    if (action === 'generate_article') {
      if (!topic || typeof topic !== 'string' || !topic.trim()) {
        return res.status(400).json({ error: 'Article topic or thesis is required for generation.', requestId });
      }

      const promptMessages = [
        { role: 'system', content: `${SYSTEM_PROMPTS.adminEditorialAssistant}\n\n${SYSTEM_PROMPTS.articleGeneratorJson}` },
        {
          role: 'user',
          content: `
Generate an original, long-form, publication-ready essay for The Unwritten Seven.

Topic / Research Angle: ${topic.trim()}
Target Category: ${categoryName || categoryId || 'Ideas / Perspectives'} (${categoryId || 'ideas-perspectives'})
${notes ? `Editorial Notes / Source Material:\n${notes}` : ''}

Remember to output ONLY valid JSON matching the specified schema.
The content field must contain a fully realized, deep essay in Markdown format (800-1500 words) with section headings (##), contemplative quotes (>), bullet lists where helpful, and literary cadence.
`.trim(),
        },
      ];

      const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${groqApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: chosenModel,
          messages: promptMessages,
          temperature: 0.72,
          max_tokens: 3500,
          response_format: { type: 'json_object' },
        }),
      });

      if (!groqRes.ok) {
        const upstreamErr = await groqRes.text().catch(() => '');
        console.error(`[${requestId}] Groq upstream error ${groqRes.status}:`, upstreamErr);
        return res.status(groqRes.status >= 500 ? 502 : groqRes.status).json({
          error: `Upstream Groq API error (${groqRes.status}). Please check model or token quota.`,
          upstreamStatus: groqRes.status,
          requestId,
        });
      }

      const groqData = await groqRes.json();
      const rawJson = groqData.choices?.[0]?.message?.content || '{}';

      try {
        const parsed = JSON.parse(rawJson);
        return res.status(200).json({
          success: true,
          article: parsed,
          generatedAt: new Date().toISOString(),
          model: chosenModel,
          diagnostic: { hasGroqApiKey: true, requestId },
        });
      } catch (parseErr) {
        console.error(`[${requestId}] Failed to parse Groq JSON output:`, rawJson);
        return res.status(502).json({
          error: 'Model output could not be parsed as valid editorial JSON. Please retry.',
          raw: rawJson.slice(0, 300),
          requestId,
        });
      }
    }

    // Action B: Rewrite / Polish Draft
    if (action === 'rewrite_draft') {
      if (!content || typeof content !== 'string') {
        return res.status(400).json({ error: 'Content is required for editorial rewriting.', requestId });
      }

      const promptMessages = [
        { role: 'system', content: SYSTEM_PROMPTS.adminEditorialAssistant },
        {
          role: 'user',
          content: `
Please review, refine, and elevate the following draft for The Unwritten Seven according to our editorial standards of precision, aesthetic restraint, and cadence.

Editorial Directive: ${notes || 'Enhance clarity, literary cadence, remove clichés, deepen philosophical inquiry.'}

Draft Content:
${content}
`.trim(),
        },
      ];

      const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${groqApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: chosenModel,
          messages: promptMessages,
          temperature: 0.6,
          max_tokens: 3000,
        }),
      });

      if (!groqRes.ok) {
        const upstreamErr = await groqRes.text().catch(() => '');
        console.error(`[${requestId}] Groq rewrite error ${groqRes.status}:`, upstreamErr);
        return res.status(groqRes.status >= 500 ? 502 : groqRes.status).json({
          error: `Upstream Groq API error (${groqRes.status}) during rewrite.`,
          requestId,
        });
      }

      const groqData = await groqRes.json();
      const rewritten = groqData.choices?.[0]?.message?.content || '';

      return res.status(200).json({
        success: true,
        rewritten,
        generatedAt: new Date().toISOString(),
        diagnostic: { hasGroqApiKey: true, requestId },
      });
    }

    // Action C: Topic Pitches
    if (action === 'suggest_topics') {
      const promptMessages = [
        { role: 'system', content: SYSTEM_PROMPTS.adminEditorialAssistant },
        {
          role: 'user',
          content: `
Suggest 5 arresting, timely, and philosophically rigorous essay proposals for the category: ${categoryName || categoryId}.
For each proposal, provide:
1. Working Headline
2. One-sentence core thesis
3. Key philosophical or empirical dilemma explored

Format with clean Markdown.
`.trim(),
        },
      ];

      const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${groqApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: chosenModel,
          messages: promptMessages,
          temperature: 0.8,
          max_tokens: 1500,
        }),
      });

      if (!groqRes.ok) {
        const upstreamErr = await groqRes.text().catch(() => '');
        console.error(`[${requestId}] Groq suggest topics error ${groqRes.status}:`, upstreamErr);
        return res.status(groqRes.status >= 500 ? 502 : groqRes.status).json({
          error: `Upstream Groq API error (${groqRes.status}) during topic proposal.`,
          requestId,
        });
      }

      const groqData = await groqRes.json();
      const suggestions = groqData.choices?.[0]?.message?.content || '';

      return res.status(200).json({
        success: true,
        suggestions,
        generatedAt: new Date().toISOString(),
        diagnostic: { hasGroqApiKey: true, requestId },
      });
    }

    // Action D: Interactive Admin Chat (Default)
    const { message } = req.body || {};
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Message is required for chat.', requestId });
    }

    // Deduplicate history and sanitize
    const cleanHistory = Array.isArray(history)
      ? history
          .filter((msg: any) => msg && typeof msg.content === 'string' && msg.content.trim())
          .slice(-8)
          .map((msg: any) => ({
            role: msg.role === 'user' ? 'user' : 'assistant',
            content: String(msg.content).slice(0, 2000),
          }))
      : [];

    // Avoid trailing duplicate user message if history already ends with the message
    if (cleanHistory.length > 0 && cleanHistory[cleanHistory.length - 1].content === message.trim()) {
      cleanHistory.pop();
    }

    const promptMessages = [
      { role: 'system', content: SYSTEM_PROMPTS.adminEditorialAssistant },
      ...cleanHistory,
      { role: 'user', content: message.trim() },
    ];

    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: chosenModel,
        messages: promptMessages,
        temperature: 0.7,
        max_tokens: 2500,
      }),
    });

    if (!groqRes.ok) {
      const upstreamErr = await groqRes.text().catch(() => '');
      console.error(`[${requestId}] Groq chat error ${groqRes.status}:`, upstreamErr);
      return res.status(groqRes.status >= 500 ? 502 : groqRes.status).json({
        error: `Upstream Groq API error (${groqRes.status}). Please check model selection or quota.`,
        upstreamStatus: groqRes.status,
        requestId,
      });
    }

    const groqData = await groqRes.json();
    const reply = groqData.choices?.[0]?.message?.content || '';

    console.log(`[${requestId}] Successfully received Groq reply (${reply.length} chars)`);

    return res.status(200).json({
      success: true,
      reply,
      timestamp: new Date().toISOString(),
      model: chosenModel,
      diagnostic: {
        hasGroqApiKey: true,
        requestId,
      },
    });
  } catch (error: unknown) {
    console.error(`[${requestId}] Admin Handler Unhandled Exception:`, error);
    const errMessage = error instanceof Error ? error.message : 'Editorial generation failure';
    return res.status(500).json({
      error: `Editorial server error: ${errMessage}`,
      requestId,
    });
  }
}

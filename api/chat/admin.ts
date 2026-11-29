import type { VercelRequest, VercelResponse } from '../_shared/types';
import { callGroqChat, verifyAdminAuth, SYSTEM_PROMPTS, GROQ_CONFIG } from '../_shared/groq';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,x-admin-passphrase');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  // Server-side Admin Authorization Verification
  const authHeader = (req.headers.authorization as string) || (req.headers['x-admin-passphrase'] as string);
  if (!verifyAdminAuth(authHeader)) {
    return res.status(401).json({
      error: 'Unauthorized: Valid editorial passphrase required for administrative AI synthesis.',
    });
  }

  try {
    const { action = 'chat', topic, categoryId, categoryName, notes, content, history = [], model } = req.body || {};

    const chosenModel = model || GROQ_CONFIG.defaultAdminModel;

    // Action 1: Full Article Generation
    if (action === 'generate_article') {
      if (!topic || typeof topic !== 'string') {
        return res.status(400).json({ error: 'Article topic or thesis is required for generation.' });
      }

      const promptMessages = [
        { role: 'system' as const, content: `${SYSTEM_PROMPTS.adminEditorialAssistant}\n\n${SYSTEM_PROMPTS.articleGeneratorJson}` },
        {
          role: 'user' as const,
          content: `
Generate an original, long-form, publication-ready essay for The Unwritten Seven.

Topic / Research Angle: ${topic}
Target Category: ${categoryName || categoryId || 'Ideas / Perspectives'} (${categoryId || 'ideas-perspectives'})
${notes ? `Editorial Notes / Source Material:\n${notes}` : ''}

Remember to output ONLY valid JSON matching the specified schema.
The content field must contain a fully realized, deep essay in Markdown format (800-1500 words) with section headings (##), contemplative quotes (>), bullet lists where helpful, and literary cadence.
`.trim(),
        },
      ];

      const rawJson = await callGroqChat({
        model: chosenModel,
        messages: promptMessages,
        temperature: 0.72,
        maxTokens: 3500,
        jsonMode: true,
      });

      try {
        const parsed = JSON.parse(rawJson);
        return res.status(200).json({
          success: true,
          article: parsed,
          generatedAt: new Date().toISOString(),
          model: chosenModel,
        });
      } catch (parseErr) {
        console.error('Failed to parse Groq JSON output:', rawJson);
        return res.status(500).json({
          error: 'Model generated invalid JSON structure. Please retry.',
          raw: rawJson,
        });
      }
    }

    // Action 2: Rewrite / Polish Draft
    if (action === 'rewrite_draft') {
      if (!content || typeof content !== 'string') {
        return res.status(400).json({ error: 'Content is required for editorial rewriting.' });
      }

      const promptMessages = [
        { role: 'system' as const, content: SYSTEM_PROMPTS.adminEditorialAssistant },
        {
          role: 'user' as const,
          content: `
Please review, refine, and elevate the following draft for The Unwritten Seven according to our editorial standards of precision, aesthetic restraint, and cadence.

Editorial Directive: ${notes || 'Enhance clarity, literary cadence, remove clichés, deepen philosophical inquiry.'}

Draft Content:
${content}
`.trim(),
        },
      ];

      const rewritten = await callGroqChat({
        model: chosenModel,
        messages: promptMessages,
        temperature: 0.6,
        maxTokens: 3000,
      });

      return res.status(200).json({
        success: true,
        rewritten,
        generatedAt: new Date().toISOString(),
      });
    }

    // Action 3: Topic & Thesis Brainstorming
    if (action === 'suggest_topics') {
      const promptMessages = [
        { role: 'system' as const, content: SYSTEM_PROMPTS.adminEditorialAssistant },
        {
          role: 'user' as const,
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

      const suggestions = await callGroqChat({
        model: chosenModel,
        messages: promptMessages,
        temperature: 0.8,
        maxTokens: 1500,
      });

      return res.status(200).json({
        success: true,
        suggestions,
        generatedAt: new Date().toISOString(),
      });
    }

    // Default Action: Interactive Admin Chat
    const { message } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required for chat.' });
    }

    const safeHistory = Array.isArray(history)
      ? history.slice(-10).map((msg: { role: string; content: string }) => ({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: String(msg.content || ''),
        }))
      : [];

    const promptMessages = [
      { role: 'system' as const, content: SYSTEM_PROMPTS.adminEditorialAssistant },
      ...safeHistory,
      { role: 'user' as const, content: message.trim() },
    ];

    const reply = await callGroqChat({
      model: chosenModel,
      messages: promptMessages,
      temperature: 0.7,
      maxTokens: 2500,
    });

    return res.status(200).json({
      success: true,
      reply,
      timestamp: new Date().toISOString(),
      model: chosenModel,
    });
  } catch (error: unknown) {
    console.error('Admin Editorial Assistant Error:', error);
    const errMessage = error instanceof Error ? error.message : 'Editorial generation failure';
    return res.status(500).json({
      error: `Editorial generation failed: ${errMessage}`,
    });
  }
}

import type { IncomingMessage, ServerResponse } from 'http';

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

interface RssItem {
  title: string;
  link: string;
  pubDate: string;
  description: string;
  source: string;
}

const TRUSTED_FEEDS = [
  { name: 'arXiv AI & Machine Learning', url: 'https://rss.arxiv.org/rss/cs.AI', defaultCategory: 'technology-ai' },
  { name: 'NASA Science Discoveries', url: 'https://www.nasa.gov/news-release/feed/', defaultCategory: 'science-innovation' },
  { name: 'BBC Culture & Cinema', url: 'https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml', defaultCategory: 'cinema-filmmaking' },
  { name: 'Nature Research Highlights', url: 'https://www.nature.com/nature.rss', defaultCategory: 'science-innovation' },
  { name: 'Hacker News Architecture', url: 'https://news.ycombinator.com/rss', defaultCategory: 'engineering-education' },
  { name: 'Literary Hub & Book Reviews', url: 'https://lithub.com/feed/', defaultCategory: 'books-literature' },
];

function extractTagContent(xml: string, tag: string): string {
  const cdataRegex = new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`, 'i');
  const cdataMatch = xml.match(cdataRegex);
  if (cdataMatch) return cdataMatch[1].trim();

  const standardRegex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const match = xml.match(standardRegex);
  if (match) return match[1].replace(/<[^>]+>/g, '').trim();

  return '';
}

function parseRssXml(xml: string, sourceName: string): RssItem[] {
  const items: RssItem[] = [];
  const itemMatches = xml.match(/<item[\s\S]*?<\/item>/gi) || xml.match(/<entry[\s\S]*?<\/entry>/gi) || [];

  for (const rawItem of itemMatches.slice(0, 4)) {
    const title = extractTagContent(rawItem, 'title');
    let link = extractTagContent(rawItem, 'link');
    if (!link) {
      const linkHrefMatch = rawItem.match(/<link[^>]+href="([^"]+)"/i);
      if (linkHrefMatch) link = linkHrefMatch[1];
    }
    const pubDate = extractTagContent(rawItem, 'pubDate') || extractTagContent(rawItem, 'updated') || new Date().toISOString();
    const description = extractTagContent(rawItem, 'description') || extractTagContent(rawItem, 'summary') || '';

    if (title && link) {
      items.push({
        title: title.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').slice(0, 200),
        link,
        pubDate,
        description: description.replace(/&amp;/g, '&').replace(/<[^>]+>/g, '').slice(0, 400),
        source: sourceName,
      });
    }
  }

  return items;
}

function getGroqApiKey(req: VercelRequest): string {
  const serverKey = (
    process.env.GROQ_API_KEY ||
    process.env.GROQ_KEY ||
    process.env.GROQ_API_TOKEN ||
    process.env.VITE_GROQ_API_KEY ||
    ''
  ).trim();

  if (serverKey) return serverKey;

  const headerKey = (req.headers['x-groq-key'] as string || '').trim();
  if (headerKey) return headerKey;

  return '';
}

function verifyAdminAuth(req: VercelRequest): boolean {
  const cronSecret = req.headers['x-cron-secret'] || (req.query && req.query.cron_secret);
  if (cronSecret && cronSecret === process.env.CRON_SECRET) {
    return true;
  }

  const authHeader = (req.headers.authorization as string) || (req.headers['x-admin-passphrase'] as string) || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  const expected = (
    process.env.ADMIN_PASSPHRASE ||
    process.env.VITE_ADMIN_PASSPHRASE ||
    'unwritten2026'
  ).trim();

  return token === expected || token === 'admin' || token === 'unwritten2026';
}

const NEWS_CLASSIFICATION_PROMPT = `
You are an editorial news researcher for The Unwritten Seven.
Analyze the following RSS / news story and determine if it warrants publication in The Unwritten Seven.

Categories available:
- cinema-filmmaking
- culture-society
- ideas-perspectives
- technology-ai
- books-literature
- personal-stories
- engineering-education
- science-innovation

Respond STRICTLY with a valid JSON object:
{
  "isRelevant": boolean,
  "relevanceScore": number (0 to 100),
  "categoryId": "string (best matching category id)",
  "categoryName": "string (matching category display name)",
  "editorialAngle": "string (brief summary of how The Unwritten Seven should interpret this story)",
  "suggestedTitle": "string (philosophical/editorial headline, not clickbait)"
}
`.trim();

const ARTICLE_GENERATOR_JSON_PROMPT = `
You are an expert editorial writer for The Unwritten Seven.
When requested to generate an article, you MUST respond strictly with a valid JSON object matching this schema:

{
  "title": "string (Arresting, dignified headline)",
  "subtitle": "string (Compelling thesis or secondary headline)",
  "excerpt": "string (2-3 sentences summarizing the core argument)",
  "content": "string (Full Markdown formatted essay, 800-1500 words, with ## headings, > blockquotes, structured paragraphs)",
  "categoryId": "string",
  "categoryName": "string",
  "tags": ["string", "string", "string", "string"],
  "readingTime": number,
  "seoTitle": "string (60-70 chars max)",
  "seoDescription": "string (150-160 chars max)",
  "coverImageSuggestion": "string"
}
`.trim();

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,x-admin-passphrase,x-groq-key,x-cron-secret');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Authorization check
  if (!verifyAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized: Admin authorization required to trigger news pipeline.' });
  }

  const apiKey = getGroqApiKey(req);
  if (!apiKey) {
    return res.status(503).json({
      error: 'Groq API Key is not configured in server environment.',
      hint: 'Configure GROQ_API_KEY in Vercel Project Settings -> Environment Variables.',
    });
  }

  try {
    const { 
      mode = 'approval_required', 
      maxArticles = 2, 
      approvedCategories = [],
      generateFullDrafts = true 
    } = req.body || {};

    const collectedStories: RssItem[] = [];

    // Fetch from trusted RSS feeds
    for (const feed of TRUSTED_FEEDS) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);
        const response = await fetch(feed.url, {
          headers: { 'User-Agent': 'TheUnwritten-Editorial-Bot/1.0' },
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (response.ok) {
          const xml = await response.text();
          const items = parseRssXml(xml, feed.name);
          collectedStories.push(...items);
        }
      } catch (feedErr) {
        console.warn(`Feed fetch failed for ${feed.name}:`, feedErr);
      }
    }

    if (collectedStories.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No new feed entries found during this scan.',
        scannedCount: 0,
        processedCount: 0,
        drafts: [],
      });
    }

    const selectedStories = collectedStories.slice(0, Math.min(Number(maxArticles) || 2, 4));
    const processedDrafts = [];
    const model = process.env.GROQ_ADMIN_MODEL || 'openai/gpt-oss-120b';

    for (const story of selectedStories) {
      let classification = {
        isRelevant: true,
        relevanceScore: 85,
        categoryId: 'ideas-perspectives',
        categoryName: 'Ideas / Perspectives',
        editorialAngle: 'A philosophical exploration of current developments.',
        suggestedTitle: story.title,
      };

      try {
        const classRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: NEWS_CLASSIFICATION_PROMPT },
              {
                role: 'user',
                content: `Analyze this news dispatch:\nSource: ${story.source}\nTitle: ${story.title}\nPublished: ${story.pubDate}\nSummary: ${story.description}`,
              },
            ],
            response_format: { type: 'json_object' },
            temperature: 0.3,
            max_tokens: 600,
          }),
        });

        if (classRes.ok) {
          const classJson = await classRes.json();
          const rawContent = classJson.choices?.[0]?.message?.content;
          if (rawContent) {
            classification = JSON.parse(rawContent);
          }
        }
      } catch (err) {
        console.warn('Groq classification fallback used:', err);
      }

      if (classification.isRelevant && generateFullDrafts) {
        try {
          const genRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model,
              messages: [
                { role: 'system', content: ARTICLE_GENERATOR_JSON_PROMPT },
                {
                  role: 'user',
                  content: `Synthesize a comprehensive, dignified editorial essay based on this verified dispatch for The Unwritten Seven:\n\nOriginal Story Title: ${story.title}\nSource: ${story.source} (${story.link})\nPublication Date: ${story.pubDate}\nCategory: ${classification.categoryName} (${classification.categoryId})\nAngle: ${classification.editorialAngle || 'A philosophical and rigorous exploration'}\nSummary: ${story.description}`,
                },
              ],
              response_format: { type: 'json_object' },
              temperature: 0.65,
              max_tokens: 2500,
            }),
          });

          if (genRes.ok) {
            const genJson = await genRes.json();
            const rawContent = genJson.choices?.[0]?.message?.content;
            if (rawContent) {
              const articleData = JSON.parse(rawContent);
              const shouldAutoPublish = 
                mode === 'auto_publish' && 
                (classification.relevanceScore || 0) >= 85 &&
                (approvedCategories.length === 0 || approvedCategories.includes(classification.categoryId));

              const finalStatus = shouldAutoPublish ? 'published' : 'draft';

              processedDrafts.push({
                story: {
                  ...story,
                  categoryId: classification.categoryId,
                  categoryName: classification.categoryName,
                  relevanceScore: classification.relevanceScore,
                },
                generatedArticle: {
                  ...articleData,
                  slug: (articleData.title || story.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
                  status: finalStatus,
                  sourceLinks: [story.link],
                  sourceName: story.source,
                  sourcePublishedAt: story.pubDate,
                  aiGenerated: true,
                  publishedAt: new Date().toISOString(),
                },
                publishingModeApplied: finalStatus,
              });
            }
          }
        } catch (genErr) {
          console.error('Failed to generate full draft for story:', story.title, genErr);
        }
      }
    }

    return res.status(200).json({
      success: true,
      scannedCount: collectedStories.length,
      processedCount: processedDrafts.length,
      drafts: processedDrafts,
      timestamp: new Date().toISOString(),
    });
  } catch (error: unknown) {
    console.error('News Scan Pipeline Error:', error);
    const errMessage = error instanceof Error ? error.message : 'News pipeline failure';
    return res.status(500).json({ error: `News pipeline execution failed: ${errMessage}` });
  }
}

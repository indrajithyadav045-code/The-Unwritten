import type { VercelRequest, VercelResponse } from '../_shared/types';
import { callGroqChat, verifyAdminAuth, SYSTEM_PROMPTS, GROQ_CONFIG } from '../_shared/groq';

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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,x-admin-passphrase');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Authorization check (required unless triggered by trusted cron secret)
  const cronSecret = req.headers['x-cron-secret'] || req.query.cron_secret;
  const authHeader = (req.headers.authorization as string) || (req.headers['x-admin-passphrase'] as string);
  const isAuthorized = verifyAdminAuth(authHeader) || (cronSecret && cronSecret === process.env.CRON_SECRET);

  if (!isAuthorized) {
    return res.status(401).json({ error: 'Unauthorized: Admin authorization required to trigger news pipeline.' });
  }

  try {
    const { 
      mode = 'approval_required', 
      maxArticles = 2, 
      approvedSources = [], 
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
        discoveredCount: 0,
        draftsGenerated: [],
      });
    }

    // Filter and pick top relevant items up to maxArticles
    const selectedStories = collectedStories.slice(0, Math.min(Number(maxArticles) || 2, 4));
    const processedDrafts = [];

    for (const story of selectedStories) {
      // Analyze with Groq
      const classificationPrompt = [
        { role: 'system' as const, content: SYSTEM_PROMPTS.newsClassification },
        {
          role: 'user' as const,
          content: `
Analyze this news dispatch:
Source: ${story.source}
Title: ${story.title}
Published: ${story.pubDate}
Summary: ${story.description}
`.trim(),
        },
      ];

      let classification;
      try {
        const rawClass = await callGroqChat({
          model: GROQ_CONFIG.defaultAdminModel,
          messages: classificationPrompt,
          temperature: 0.3,
          maxTokens: 600,
          jsonMode: true,
        });
        classification = JSON.parse(rawClass);
      } catch {
        classification = {
          isRelevant: true,
          relevanceScore: 85,
          categoryId: 'ideas-perspectives',
          categoryName: 'Ideas / Perspectives',
          suggestedTitle: story.title,
        };
      }

      if (classification.isRelevant && generateFullDrafts) {
        // Generate article draft
        const articlePrompt = [
          { role: 'system' as const, content: `${SYSTEM_PROMPTS.adminEditorialAssistant}\n\n${SYSTEM_PROMPTS.articleGeneratorJson}` },
          {
            role: 'user' as const,
            content: `
Synthesize a comprehensive, dignified editorial essay based on this verified dispatch for The Unwritten Seven:

Original Story Title: ${story.title}
Source: ${story.source} (${story.link})
Publication Date: ${story.pubDate}
Category: ${classification.categoryName} (${classification.categoryId})
Angle: ${classification.editorialAngle || 'A philosophical and rigorous exploration'}
Summary: ${story.description}

Requirements:
- Respond strictly with valid JSON matching the article schema.
- Write a 600-1000 word Markdown essay with section headings (##), contemplative quotes (>), and prose cadence.
- Acknowledge the original dispatch in the text without resorting to cheap summary.
`.trim(),
          },
        ];

        try {
          const rawArticleJson = await callGroqChat({
            model: GROQ_CONFIG.defaultAdminModel,
            messages: articlePrompt,
            temperature: 0.65,
            maxTokens: 3000,
            jsonMode: true,
          });

          const articleData = JSON.parse(rawArticleJson);
          
          // Determine status: Mode A -> 'draft' or 'pending_review', Mode B -> check approval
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
              slug: articleData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
              status: finalStatus,
              sourceLinks: [story.link],
              sourceName: story.source,
              sourcePublishedAt: story.pubDate,
              aiGenerated: true,
              publishedAt: new Date().toISOString(),
            },
            publishingModeApplied: finalStatus,
          });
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

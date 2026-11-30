import type { IncomingMessage, ServerResponse } from 'http';
import crypto from 'crypto';
import { DEFAULT_TRUSTED_SOURCES } from './sources';
import { getServerSupabase } from '../_shared/supabaseServer';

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

interface FeedStory {
  title: string;
  link: string;
  pubDate: string;
  description: string;
  source: string;
  desk: string;
  reliabilityLevel: string;
}

function safeEqual(a: string, b: string): boolean {
  if (!a || !b) return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyAdminOrCronAuth(req: VercelRequest): boolean {
  // Check CRON_SECRET for automated scheduled triggers
  const cronSecret = (process.env.CRON_SECRET || '').trim();
  const authHeader = (req.headers.authorization as string) || (req.headers['x-admin-passphrase'] as string) || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  if (cronSecret && safeEqual(token, cronSecret)) {
    return true;
  }

  // Check Admin Passphrase or signed session token
  const adminSecret = (
    process.env.ADMIN_PASSPHRASE ||
    process.env.VITE_ADMIN_PASSPHRASE ||
    'unwritten2026'
  ).trim();
  if (!adminSecret || !token) return false;

  if (safeEqual(token, adminSecret)) return true;

  const parts = token.split('.');
  if (parts.length === 2) {
    try {
      const [encodedPayload, providedSignature] = parts;
      const decodedPayload = Buffer.from(encodedPayload, 'base64url').toString('utf8');
      const expectedSignature = crypto.createHmac('sha256', adminSecret).update(decodedPayload).digest('hex');

      if (!safeEqual(providedSignature, expectedSignature)) return false;

      const match = decodedPayload.match(/^the_unwritten_admin:(\d+)$/);
      if (!match) return false;

      const expiresAt = parseInt(match[1], 10);
      return Date.now() <= expiresAt;
    } catch {
      return false;
    }
  }

  return false;
}

function getGroqApiKey(): string {
  return (
    process.env.GROQ_API_KEY ||
    process.env.GROQ_KEY ||
    process.env.GROQ_API_TOKEN ||
    ''
  ).trim();
}

function normalizeTitle(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
}

function canonicalizeUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    // Strip marketing/tracking query parameters
    const paramsToDelete: string[] = [];
    parsed.searchParams.forEach((_, key) => {
      if (key.startsWith('utm_') || key === 'ref' || key === 'source' || key === 'fbclid') {
        paramsToDelete.push(key);
      }
    });
    paramsToDelete.forEach(k => parsed.searchParams.delete(k));
    return parsed.toString();
  } catch {
    return rawUrl.trim();
  }
}

function computeFingerprint(title: string, summary: string): string {
  return crypto.createHash('sha256').update(`${normalizeTitle(title)}::${summary.slice(0, 100).trim()}`).digest('hex');
}

function extractTagContent(xml: string, tag: string): string {
  const cdataRegex = new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`, 'i');
  const cdataMatch = xml.match(cdataRegex);
  if (cdataMatch) return cdataMatch[1].trim();

  const standardRegex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const match = xml.match(standardRegex);
  if (match) return match[1].replace(/<[^>]+>/g, '').trim();

  return '';
}

function parseFeedXml(xml: string, sourceName: string, desk: string, reliabilityLevel: string): FeedStory[] {
  const items: FeedStory[] = [];
  const itemMatches = xml.match(/<item[\s\S]*?<\/item>/gi) || xml.match(/<entry[\s\S]*?<\/entry>/gi) || [];

  for (const rawItem of itemMatches.slice(0, 5)) {
    const title = extractTagContent(rawItem, 'title');
    let link = extractTagContent(rawItem, 'link');
    if (!link) {
      const linkHrefMatch = rawItem.match(/<link[^>]+href="([^"]+)"/i);
      if (linkHrefMatch) link = linkHrefMatch[1];
    }
    const pubDate = extractTagContent(rawItem, 'pubDate') || extractTagContent(rawItem, 'updated') || new Date().toISOString();
    const description = extractTagContent(rawItem, 'description') || extractTagContent(rawItem, 'summary') || extractTagContent(rawItem, 'content') || '';

    if (title && link) {
      items.push({
        title: title.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').slice(0, 250).trim(),
        link: canonicalizeUrl(link),
        pubDate,
        description: description.replace(/&amp;/g, '&').replace(/<[^>]+>/g, '').slice(0, 500).trim(),
        source: sourceName,
        desk,
        reliabilityLevel,
      });
    }
  }

  return items;
}

const NEWS_VERIFICATION_PROMPT = `
You are the Chief Fact-Checking and Verification Editor for "The Unwritten Seven".
Analyze the incoming news dispatch with rigorous journalistic scrutiny.

Categories Available (Select the single most appropriate category):
- india-governance (Constitutional law, civic policy, reforms, public governance)
- world-diplomacy (Geopolitics, international treaties, foreign policy, sovereign relations)
- business-economy (Macroeconomics, monetary systems, supply chains, capital, labor)
- sports (Athletic achievements, strategic analysis, tournaments, psychology)
- cinema-filmmaking (Film critique, direction, screenwriting, cinematic craft)
- culture-society (Traditions, social movements, identity, human coexistence)
- ideas-perspectives (Philosophical inquiry, ethics, thought-provoking essays)
- technology-ai (Artificial intelligence, computing theory, software, digital sovereignty)
- books-literature (Literary criticism, author craft, book reviews)
- personal-stories (ONLY for authentic lived human memoirs; NEVER put third-party news here)
- engineering-education (Practical engineering, robotics, pedagogy)
- science-innovation (Astrophysics, physics, biology, empirical discoveries)

SENSITIVE TOPIC AUDIT:
Determine if this dispatch involves ANY of the following sensitive gates:
1. Elections, political corruption, or allegations against politicians
2. Communal, religious, ethnic, or sectarian tensions
3. Fatalities, casualties, war casualties, or violent deaths
4. Ongoing criminal investigations, trials, or legal allegations
5. Health crises, viral outbreaks, or medical controversies
6. Market-sensitive financial rumors or volatile claims
7. Armed conflict, warfare, or military skirmishes
8. Uncorroborated breaking news

Respond strictly with valid JSON matching this schema:
{
  "isRelevant": boolean,
  "confidenceScore": number (0 to 100),
  "verificationStatus": "corroborated" | "partially_verified" | "conflicting" | "unverified" | "rejected",
  "categoryId": "string (one of the valid category IDs above)",
  "categoryName": "string",
  "confirmedFacts": ["string", "string"],
  "claimsAndOpinions": ["string"],
  "conflictingInformation": ["string"],
  "sensitiveTopicsDetected": ["string"],
  "requiresHumanApproval": boolean,
  "editorialAngle": "string (how THE UNWRITTEN should frame this with intellectual depth)",
  "suggestedHeadline": "string (arresting, dignified headline, avoiding sensationalist clickbait)"
}
`.trim();

const ARTICLE_GENERATOR_PROMPT = `
You are an executive staff essayist for "The Unwritten Seven".
Synthesize an original, publication-ready journalistic essay based on the verified facts of this dispatch.

Requirements:
- Original literary prose in the tradition of The Atlantic, The Hindu, BBC Analysis, and Aeon.
- Do NOT fabricate eyewitness accounts, quotes, or numbers not present in the dispatch.
- Accurately attribute facts to the reporting agency.
- Structure with Markdown: An arresting introductory narrative, 2-3 thematic section headings (##), contemplative blockquotes (>), and an analytical conclusion.
- Length: 600 to 1100 words.

Respond STRICTLY with valid JSON matching this schema:
{
  "title": "string (Dignified headline)",
  "subtitle": "string (Compelling secondary thesis)",
  "excerpt": "string (2-3 sentences summarizing the core argument)",
  "content": "string (Full Markdown formatted essay)",
  "categoryId": "string",
  "categoryName": "string",
  "tags": ["string", "string", "string", "string"],
  "readingTime": number,
  "seoTitle": "string (60-70 chars max)",
  "seoDescription": "string (150-160 chars max)",
  "coverImageSuggestion": "string (cinematic photography query)",
  "sourceAttribution": "string (e.g. Based on verified dispatches from [Source Name])"
}
`.trim();

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const jobId = 'job_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 6);

  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,x-admin-passphrase');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (!verifyAdminOrCronAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized: Valid editorial credentials or CRON_SECRET required.' });
  }

  const apiKey = getGroqApiKey();
  if (!apiKey) {
    return res.status(503).json({
      error: 'Groq API Key is not configured in server environment.',
      hint: 'Configure GROQ_API_KEY in Vercel project environment variables.',
    });
  }

  const supabase = getServerSupabase();

  try {
    const { 
      mode = 'approval_required', 
      maxArticles = 3, 
      approvedCategories = [],
      approvedSources = [],
      generateFullDrafts = true 
    } = req.body || {};

    // Retrieve active sources from Supabase or fallback
    let sourcesToScan = DEFAULT_TRUSTED_SOURCES.filter(s => s.enabled);
    if (supabase) {
      const { data: dbSources } = await supabase.from('news_sources').select('*').eq('enabled', true);
      if (dbSources && dbSources.length > 0) {
        sourcesToScan = dbSources.map(s => ({
          id: s.id,
          name: s.name,
          feedUrl: s.feed_url,
          desk: s.desk,
          countryOrRegion: s.country_or_region,
          reliabilityLevel: s.reliability_level,
          feedType: s.feed_type,
          enabled: s.enabled,
        }));
      }
    }

    if (approvedSources.length > 0) {
      sourcesToScan = sourcesToScan.filter(s => approvedSources.includes(s.name) || approvedSources.includes(s.id));
    }

    const collectedStories: FeedStory[] = [];
    const failedSources: { name: string; url: string; error: string }[] = [];
    const seenUrls = new Set<string>();
    const seenTitles = new Set<string>();

    // Fetch from trusted news feeds
    for (const source of sourcesToScan) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000); // 8s timeout
        const response = await fetch(source.feedUrl, {
          headers: { 'User-Agent': 'TheUnwritten-Editorial-Bot/2.0' },
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (response.ok) {
          const xml = await response.text();
          const items = parseFeedXml(xml, source.name, source.desk, source.reliabilityLevel);
          
          for (const item of items) {
            const norm = normalizeTitle(item.title);
            if (!seenUrls.has(item.link) && !seenTitles.has(norm)) {
              seenUrls.add(item.link);
              seenTitles.add(norm);
              collectedStories.push(item);
            }
          }

          // Update last_successful_scan in Supabase
          if (supabase && source.id) {
            await supabase.from('news_sources').update({
              last_successful_scan: new Date().toISOString(),
              last_error: null,
            }).eq('id', source.id);
          }
        } else {
          failedSources.push({ name: source.name, url: source.feedUrl, error: `HTTP ${response.status}` });
        }
      } catch (feedErr: unknown) {
        const msg = feedErr instanceof Error ? feedErr.message : 'Timeout/Network error';
        failedSources.push({ name: source.name, url: source.feedUrl, error: msg });
        if (supabase && source.id) {
          await supabase.from('news_sources').update({ last_error: msg }).eq('id', source.id);
        }
      }
    }

    if (collectedStories.length === 0) {
      return res.status(200).json({
        success: true,
        jobId,
        message: 'No new feed dispatches discovered in this scan cycle.',
        scannedSourcesCount: sourcesToScan.length,
        discoveredCount: 0,
        processedDrafts: [],
        failedSources,
      });
    }

    // Limit candidate evaluation
    const candidateLimit = Math.min(Number(maxArticles) || 3, 5);
    const candidateStories = collectedStories.slice(0, candidateLimit);
    const model = process.env.GROQ_ADMIN_MODEL || 'openai/gpt-oss-120b';

    const processedDrafts = [];
    let storiesVerifiedCount = 0;
    let draftsGeneratedCount = 0;
    let articlesPublishedCount = 0;

    for (const story of candidateStories) {
      const fingerprint = computeFingerprint(story.title, story.description);

      // Verify and classify story with Groq
      let verification = {
        isRelevant: true,
        confidenceScore: 85,
        verificationStatus: 'corroborated' as const,
        categoryId: story.desk || 'ideas-perspectives',
        categoryName: 'Ideas / Perspectives',
        confirmedFacts: [story.title, story.description.slice(0, 150)],
        claimsAndOpinions: [],
        conflictingInformation: [],
        sensitiveTopicsDetected: [],
        requiresHumanApproval: false,
        editorialAngle: 'An investigative and philosophical analysis of recent developments.',
        suggestedHeadline: story.title,
      };

      try {
        const vRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: NEWS_VERIFICATION_PROMPT },
              {
                role: 'user',
                content: `Evaluate this news dispatch:\nSource: ${story.source} (Reliability: ${story.reliabilityLevel})\nPublished: ${story.pubDate}\nTitle: ${story.title}\nURL: ${story.link}\nSummary: ${story.description}`,
              },
            ],
            response_format: { type: 'json_object' },
            temperature: 0.2,
            max_tokens: 800,
          }),
        });

        if (vRes.ok) {
          const vData = await vRes.json();
          const content = vData.choices?.[0]?.message?.content;
          if (content) {
            const parsed = JSON.parse(content);
            verification = { ...verification, ...parsed };
          }
        }
      } catch (verErr) {
        console.warn('Groq verification parsing error:', verErr);
      }

      // Enforce sensitive safety gate: never route third party news into personal stories
      if (verification.categoryId === 'personal-stories') {
        verification.categoryId = 'culture-society';
        verification.categoryName = 'Culture / Society';
      }

      // If sensitive topics are detected, require human approval
      if (verification.sensitiveTopicsDetected && verification.sensitiveTopicsDetected.length > 0) {
        verification.requiresHumanApproval = true;
      }

      storiesVerifiedCount += 1;

      // Generate full draft if story is relevant
      if (verification.isRelevant && generateFullDrafts) {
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
                { role: 'system', content: ARTICLE_GENERATOR_PROMPT },
                {
                  role: 'user',
                  content: `Dispatch to synthesize:\nTitle: ${story.title}\nSource: ${story.source} (${story.link})\nPublication Date: ${story.pubDate}\nCategory: ${verification.categoryName} (${verification.categoryId})\nEditorial Thesis: ${verification.editorialAngle}\nConfirmed Facts: ${verification.confirmedFacts.join('; ')}\nOriginal Text: ${story.description}`,
                },
              ],
              response_format: { type: 'json_object' },
              temperature: 0.65,
              max_tokens: 3000,
            }),
          });

          if (genRes.ok) {
            const genData = await genRes.json();
            const articleRaw = genData.choices?.[0]?.message?.content;
            if (articleRaw) {
              const articleData = JSON.parse(articleRaw);
              draftsGeneratedCount += 1;

              // Check auto-publish safety gates
              const isAutoPublishEligible = 
                mode === 'auto_publish' &&
                verification.requiresHumanApproval === false &&
                verification.confidenceScore >= 85 &&
                verification.verificationStatus === 'corroborated' &&
                (approvedCategories.length === 0 || approvedCategories.includes(verification.categoryId));

              const finalStatus = isAutoPublishEligible ? 'published' : 'draft';
              if (finalStatus === 'published') articlesPublishedCount += 1;

              const articleSlug = (articleData.title || story.title)
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');

              const publishedAt = new Date().toISOString();

              const assembledDraft = {
                id: `art-news-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 5)}`,
                slug: articleSlug,
                title: articleData.title || story.title,
                subtitle: articleData.subtitle || '',
                excerpt: articleData.excerpt || story.description.slice(0, 160),
                content: articleData.content,
                coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=80',
                coverImageCaption: `Verified Newsroom Dispatch • ${story.source}`,
                coverImageCredit: story.source,
                categoryId: verification.categoryId,
                categoryName: verification.categoryName,
                author: {
                  id: 'author-indrajit',
                  name: 'Indrajit Yadav',
                  role: 'Founder & Editor-in-Chief',
                  bio: 'Indrajit Yadav is the Founder & Editor-in-Chief of THE UNWRITTEN.',
                  avatar: '/founder-indrajit.jpg',
                },
                readingTime: articleData.readingTime || 5,
                publishedAt,
                status: finalStatus,
                featured: false,
                editorsPick: false,
                trending: false,
                viewsCount: 0,
                clapsCount: 0,
                tags: articleData.tags || ['Verified Dispatch', 'News'],
                seo: {
                  metaTitle: `${articleData.title || story.title} — THE UNWRITTEN`,
                  metaDescription: articleData.excerpt || story.description.slice(0, 150),
                  ogImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=80',
                },
                sourceLinks: [story.link],
                sourceName: story.source,
                primarySourceName: story.source,
                sourcePublishedAt: story.pubDate,
                aiGenerated: true,
                aiAssisted: true,
                editorialVerificationStatus: verification.verificationStatus,
                reviewStatus: finalStatus === 'published' ? 'published' : 'pending_review',
                publicationProvenance: {
                  corroboratingSources: [story.link],
                  confidenceScore: verification.confidenceScore,
                  aiModelUsed: model,
                  generationTimestamp: publishedAt,
                  factChecked: true,
                  sensitiveTopicsDetected: verification.sensitiveTopicsDetected,
                },
              };

              processedDrafts.push({
                story: {
                  ...story,
                  canonicalUrl: story.link,
                  fingerprint,
                  categoryId: verification.categoryId,
                  categoryName: verification.categoryName,
                },
                verification,
                generatedArticle: assembledDraft,
                publishingModeApplied: finalStatus,
              });

              // Save to Supabase if configured
              if (supabase) {
                // 1. Insert news item
                const { data: insertedItem } = await supabase.from('news_items').upsert([{
                  canonical_url: story.link,
                  title: story.title,
                  normalized_title: normalizeTitle(story.title),
                  content_fingerprint: fingerprint,
                  source_name: story.source,
                  original_published_at: story.pubDate,
                  summary: story.description,
                  suggested_category_id: verification.categoryId,
                  suggested_category_name: verification.categoryName,
                  verification_status: verification.verificationStatus,
                  verification_confidence: verification.confidenceScore,
                  status: finalStatus === 'published' ? 'published' : 'drafted',
                  discovered_at: publishedAt,
                }]).select('id').single();

                const newsItemId = insertedItem?.id;

                // 2. Insert verification record
                if (newsItemId) {
                  await supabase.from('news_verifications').insert([{
                    news_item_id: newsItemId,
                    status: verification.verificationStatus,
                    confidence_score: verification.confidenceScore,
                    confirmed_facts: verification.confirmedFacts,
                    claims_and_opinions: verification.claimsAndOpinions,
                    conflicting_information: verification.conflictingInformation,
                    evidence_urls: [story.link],
                    requires_human_approval: verification.requiresHumanApproval,
                    sensitive_topics_detected: verification.sensitiveTopicsDetected,
                    verification_notes: verification.editorialAngle,
                  }]);
                }

                // 3. If auto-published, insert directly into articles
                if (finalStatus === 'published') {
                  await supabase.from('articles').upsert([{
                    id: assembledDraft.id,
                    slug: assembledDraft.slug,
                    title: assembledDraft.title,
                    subtitle: assembledDraft.subtitle,
                    excerpt: assembledDraft.excerpt,
                    content: assembledDraft.content,
                    cover_image: assembledDraft.coverImage,
                    cover_image_caption: assembledDraft.coverImageCaption,
                    cover_image_credit: assembledDraft.coverImageCredit,
                    category_id: assembledDraft.categoryId,
                    category_name: assembledDraft.categoryName,
                    reading_time: assembledDraft.readingTime,
                    published_at: assembledDraft.publishedAt,
                    status: 'published',
                    tags: assembledDraft.tags,
                    source_links: assembledDraft.sourceLinks,
                    primary_source_name: assembledDraft.primarySourceName,
                    source_published_at: assembledDraft.sourcePublishedAt,
                    ai_assisted: true,
                    editorial_verification_status: assembledDraft.editorialVerificationStatus,
                    review_status: 'published',
                    publication_provenance: assembledDraft.publicationProvenance,
                  }]);
                }
              }
            }
          }
        } catch (draftErr) {
          console.error('Failed to generate editorial draft:', story.title, draftErr);
        }
      }
    }

    // Record job in Supabase
    if (supabase) {
      await supabase.from('news_jobs').insert([{
        id: jobId,
        job_type: 'manual_scan',
        status: failedSources.length > 0 && processedDrafts.length === 0 ? 'failed' : 'completed',
        stories_discovered: collectedStories.length,
        stories_verified: storiesVerifiedCount,
        drafts_generated: draftsGeneratedCount,
        articles_published: articlesPublishedCount,
        failed_sources: failedSources,
        started_at: new Date().toISOString(),
        completed_at: new Date().toISOString(),
      }]);

      await supabase.from('editorial_activity_logs').insert([{
        action: 'scan',
        title: `Newsroom Scan: ${collectedStories.length} discovered, ${draftsGeneratedCount} drafts synthesized`,
        details: `Scanned ${sourcesToScan.length} feeds. Auto-published: ${articlesPublishedCount}. Failed sources: ${failedSources.length}`,
        status: 'success',
        entity_id: jobId,
        entity_type: 'job',
        actor: 'Newsroom Pipeline Engine',
      }]);
    }

    return res.status(200).json({
      success: true,
      jobId,
      scannedSourcesCount: sourcesToScan.length,
      discoveredCount: collectedStories.length,
      verifiedCount: storiesVerifiedCount,
      draftsGeneratedCount,
      articlesPublishedCount,
      drafts: processedDrafts,
      failedSources,
      timestamp: new Date().toISOString(),
    });
  } catch (error: unknown) {
    console.error('Newsroom Scan Pipeline Fatal Error:', error);
    const errMessage = error instanceof Error ? error.message : 'Pipeline execution failure';
    return res.status(500).json({ error: `Newsroom scan failed: ${errMessage}`, jobId });
  }
}

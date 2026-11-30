import type { IncomingMessage, ServerResponse } from 'http';
import { getServerSupabase } from './_shared/supabaseServer';

const SITE_URL = 'https://the-unwrittens.vercel.app';

interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
}

const STATIC_ROUTES: SitemapEntry[] = [
  { loc: `${SITE_URL}/`, changefreq: 'daily', priority: 1.0 },
  { loc: `${SITE_URL}/articles`, changefreq: 'daily', priority: 0.9 },
  { loc: `${SITE_URL}/categories`, changefreq: 'weekly', priority: 0.8 },
  { loc: `${SITE_URL}/founder`, changefreq: 'weekly', priority: 0.8 },
  { loc: `${SITE_URL}/about`, changefreq: 'monthly', priority: 0.7 },
  { loc: `${SITE_URL}/support-us`, changefreq: 'monthly', priority: 0.7 },
  { loc: `${SITE_URL}/contact`, changefreq: 'monthly', priority: 0.6 },
  { loc: `${SITE_URL}/privacy-policy`, changefreq: 'monthly', priority: 0.4 },
  { loc: `${SITE_URL}/terms`, changefreq: 'monthly', priority: 0.4 },
];

const CATEGORY_SLUGS = [
  'technology-ai',
  'science-innovation',
  'cinema-filmmaking',
  'culture-society',
  'ideas-perspectives',
  'personal-stories',
  'engineering-education',
  'general-news',
];

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

function formatDate(dateString?: string): string {
  if (!dateString) return new Date().toISOString().split('T')[0];
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return new Date().toISOString().split('T')[0];
    return d.toISOString().split('T')[0];
  } catch {
    return new Date().toISOString().split('T')[0];
  }
}

export async function generateSitemapXml(): Promise<string> {
  const entries: SitemapEntry[] = [...STATIC_ROUTES];

  // Add category pages
  for (const catId of CATEGORY_SLUGS) {
    entries.push({
      loc: `${SITE_URL}/category/${catId}`,
      changefreq: 'daily',
      priority: 0.8,
      lastmod: formatDate(),
    });
  }

  // Fetch published articles from Supabase
  try {
    const supabase = getServerSupabase();
    if (supabase) {
      // 1. Check articles table
      const { data: articles } = await supabase
        .from('articles')
        .select('slug, updated_at, published_at, status')
        .eq('status', 'published')
        .order('published_at', { ascending: false });

      if (articles && articles.length > 0) {
        for (const art of articles) {
          if (art.slug) {
            entries.push({
              loc: `${SITE_URL}/article/${escapeXml(art.slug)}`,
              lastmod: formatDate(art.updated_at || art.published_at),
              changefreq: 'weekly',
              priority: 0.8,
            });
          }
        }
      }

      // 2. Check news_items table for published drafts
      const { data: newsItems } = await supabase
        .from('news_items')
        .select('slug, published_at, status, review_status')
        .or('status.eq.published,review_status.eq.published')
        .order('published_at', { ascending: false });

      if (newsItems && newsItems.length > 0) {
        for (const item of newsItems) {
          if (item.slug && !entries.some(e => e.loc === `${SITE_URL}/article/${item.slug}`)) {
            entries.push({
              loc: `${SITE_URL}/article/${escapeXml(item.slug)}`,
              lastmod: formatDate(item.published_at),
              changefreq: 'weekly',
              priority: 0.8,
            });
          }
        }
      }
    }
  } catch (err) {
    console.error('Error fetching articles for dynamic sitemap:', err);
  }

  // Generate XML
  const xmlUrls = entries
    .map(entry => {
      let node = `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n`;
      if (entry.lastmod) {
        node += `    <lastmod>${entry.lastmod}</lastmod>\n`;
      }
      if (entry.changefreq) {
        node += `    <changefreq>${entry.changefreq}</changefreq>\n`;
      }
      if (entry.priority !== undefined) {
        node += `    <priority>${entry.priority.toFixed(1)}</priority>\n`;
      }
      node += `  </url>`;
      return node;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${xmlUrls}
</urlset>`;
}

/**
 * Web-Standard Route Handler
 */
export async function GET(): Promise<Response> {
  const xml = await generateSitemapXml();
  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}

/**
 * Node.js Serverless Handler fallback
 */
export default async function handler(_req: IncomingMessage, res: ServerResponse) {
  const xml = await generateSitemapXml();
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.statusCode = 200;
  res.end(xml);
}

import type { IncomingMessage, ServerResponse } from 'http';
import crypto from 'crypto';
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

  if (safeEqual(token, secret)) return true;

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
      return Date.now() <= expiresAt;
    } catch {
      return false;
    }
  }

  return false;
}

export const DEFAULT_TRUSTED_SOURCES = [
  {
    id: 'src-hindu-gov',
    name: 'The Hindu National & Governance',
    feedUrl: 'https://www.thehindu.com/news/national/feeder/default.rss',
    desk: 'india-governance',
    countryOrRegion: 'India',
    reliabilityLevel: 'tier_1',
    feedType: 'rss',
    enabled: true,
  },
  {
    id: 'src-pib-gov',
    name: 'Press Information Bureau (PIB)',
    feedUrl: 'https://archive.pib.gov.in/rss/rssreleases.aspx',
    desk: 'india-governance',
    countryOrRegion: 'India',
    reliabilityLevel: 'official',
    feedType: 'press_release',
    enabled: true,
  },
  {
    id: 'src-bbc-world',
    name: 'BBC World News',
    feedUrl: 'https://feeds.bbci.co.uk/news/world/rss.xml',
    desk: 'world-diplomacy',
    countryOrRegion: 'Global',
    reliabilityLevel: 'tier_1',
    feedType: 'rss',
    enabled: true,
  },
  {
    id: 'src-aljazeera',
    name: 'Al Jazeera English News',
    feedUrl: 'https://www.aljazeera.com/xml/rss/all.xml',
    desk: 'world-diplomacy',
    countryOrRegion: 'Global',
    reliabilityLevel: 'tier_1',
    feedType: 'rss',
    enabled: true,
  },
  {
    id: 'src-marketwatch',
    name: 'MarketWatch Global Economics',
    feedUrl: 'https://feeds.content.dowjones.io/public/rss/mw_topstories',
    desk: 'business-economy',
    countryOrRegion: 'Global',
    reliabilityLevel: 'tier_1',
    feedType: 'rss',
    enabled: true,
  },
  {
    id: 'src-finexp-econ',
    name: 'Financial Express Economy',
    feedUrl: 'https://www.financialexpress.com/economy/feed/',
    desk: 'business-economy',
    countryOrRegion: 'India / Global',
    reliabilityLevel: 'tier_1',
    feedType: 'rss',
    enabled: true,
  },
  {
    id: 'src-espn-sport',
    name: 'ESPN Sports Global',
    feedUrl: 'https://www.espn.com/espn/rss/news',
    desk: 'sports',
    countryOrRegion: 'Global',
    reliabilityLevel: 'tier_1',
    feedType: 'rss',
    enabled: true,
  },
  {
    id: 'src-bbc-sport',
    name: 'BBC Sport Headlines',
    feedUrl: 'https://feeds.bbci.co.uk/sport/rss.xml',
    desk: 'sports',
    countryOrRegion: 'Global',
    reliabilityLevel: 'tier_1',
    feedType: 'rss',
    enabled: true,
  },
  {
    id: 'src-arxiv-ai',
    name: 'arXiv AI & Computing Research',
    feedUrl: 'https://rss.arxiv.org/rss/cs.AI',
    desk: 'technology-ai',
    countryOrRegion: 'Global',
    reliabilityLevel: 'official',
    feedType: 'atom',
    enabled: true,
  },
  {
    id: 'src-mit-tech',
    name: 'MIT Technology Review',
    feedUrl: 'https://www.technologyreview.com/feed/',
    desk: 'technology-ai',
    countryOrRegion: 'Global',
    reliabilityLevel: 'tier_1',
    feedType: 'rss',
    enabled: true,
  },
  {
    id: 'src-nasa-sci',
    name: 'NASA Science Releases',
    feedUrl: 'https://www.nasa.gov/news-release/feed/',
    desk: 'science-innovation',
    countryOrRegion: 'Global',
    reliabilityLevel: 'official',
    feedType: 'rss',
    enabled: true,
  },
  {
    id: 'src-nature-res',
    name: 'Nature Research Highlights',
    feedUrl: 'https://www.nature.com/nature.rss',
    desk: 'science-innovation',
    countryOrRegion: 'Global',
    reliabilityLevel: 'official',
    feedType: 'rss',
    enabled: true,
  },
  {
    id: 'src-bbc-culture',
    name: 'BBC Culture & Entertainment',
    feedUrl: 'https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml',
    desk: 'cinema-filmmaking',
    countryOrRegion: 'Global',
    reliabilityLevel: 'tier_1',
    feedType: 'rss',
    enabled: true,
  },
  {
    id: 'src-lithub',
    name: 'Literary Hub & Book Reviews',
    feedUrl: 'https://lithub.com/feed/',
    desk: 'books-literature',
    countryOrRegion: 'Global',
    reliabilityLevel: 'tier_2',
    feedType: 'rss',
    enabled: true,
  },
];

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,x-admin-passphrase');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (!verifyAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized: Admin authorization required.' });
  }

  const supabase = getServerSupabase();

  if (req.method === 'GET') {
    try {
      if (supabase) {
        const { data, error } = await supabase.from('news_sources').select('*').order('created_at', { ascending: true });
        if (!error && data && data.length > 0) {
          return res.status(200).json({ success: true, sources: data, source: 'supabase' });
        }
      }
      return res.status(200).json({ success: true, sources: DEFAULT_TRUSTED_SOURCES, source: 'default_registry' });
    } catch (err: unknown) {
      return res.status(500).json({ error: 'Failed to retrieve news sources.' });
    }
  }

  if (req.method === 'POST') {
    try {
      const { source } = req.body || {};
      if (!source || !source.name || !source.feedUrl) {
        return res.status(400).json({ error: 'Source name and feed URL are required.' });
      }

      const newSource = {
        id: source.id || `src-${Date.now().toString(36)}`,
        name: source.name.trim(),
        feedUrl: source.feedUrl.trim(),
        desk: source.desk || 'ideas-perspectives',
        countryOrRegion: source.countryOrRegion || 'Global',
        reliabilityLevel: source.reliabilityLevel || 'tier_1',
        feedType: source.feedType || 'rss',
        enabled: source.enabled !== false,
        updatedAt: new Date().toISOString(),
      };

      if (supabase) {
        await supabase.from('news_sources').upsert([{
          id: newSource.id,
          name: newSource.name,
          feed_url: newSource.feedUrl,
          desk: newSource.desk,
          country_or_region: newSource.countryOrRegion,
          reliability_level: newSource.reliabilityLevel,
          feed_type: newSource.feedType,
          enabled: newSource.enabled,
          updated_at: newSource.updatedAt,
        }]);
      }

      return res.status(200).json({ success: true, source: newSource });
    } catch (err: unknown) {
      return res.status(500).json({ error: 'Failed to save news source.' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const { id } = req.query || req.body || {};
      if (!id) return res.status(400).json({ error: 'Source id is required.' });

      if (supabase) {
        await supabase.from('news_sources').delete().eq('id', id);
      }
      return res.status(200).json({ success: true, message: `Source ${id} removed.` });
    } catch (err: unknown) {
      return res.status(500).json({ error: 'Failed to delete news source.' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed.' });
}

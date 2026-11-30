import { 
  Article, Category, Author, NewsletterSubscriber, ContactMessage, 
  PublicationSettings, CategoryId, NewsStory, AutomationSettings, 
  ActivityLogEntry, ChatMessage, NewsSource, NewsItem, NewsVerification,
  NewsJob, NewsroomStats
} from '../types';
import { INITIAL_ARTICLES, CATEGORIES, AUTHORS, INITIAL_SETTINGS, INITIAL_SUBSCRIBERS } from './initialData';
import { supabase, isSupabaseConfigured } from './supabase';

export const DEFAULT_AUTOMATION_SETTINGS: AutomationSettings = {
  enabled: false,
  mode: 'approval_required',
  fetchFrequencyHours: 4,
  maxArticlesPerRun: 3,
  approvedCategories: [
    'india-governance',
    'world-diplomacy',
    'business-economy',
    'sports',
    'technology-ai',
    'science-innovation',
    'cinema-filmmaking',
    'culture-society',
    'ideas-perspectives',
    'books-literature',
  ],
  approvedSources: [
    'The Hindu National & Governance',
    'Press Information Bureau (PIB)',
    'BBC World News',
    'Al Jazeera English News',
    'MarketWatch Global Economics',
    'Financial Express Economy',
    'ESPN Sports Global',
    'BBC Sport Headlines',
    'arXiv AI & Computing Research',
    'MIT Technology Review',
    'NASA Science Releases',
    'Nature Research Highlights',
    'BBC Culture & Entertainment',
    'Literary Hub & Book Reviews',
  ],
  groqModel: 'openai/gpt-oss-120b',
  autoTagging: true,
  strictDuplicateCheck: true,
};

export const DEFAULT_NEWS_SOURCES: NewsSource[] = [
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

const STORAGE_KEYS = {
  ARTICLES: 'the_unwritten_articles_v3',
  CATEGORIES: 'the_unwritten_categories_v2',
  AUTHORS: 'the_unwritten_authors_v2',
  SETTINGS: 'the_unwritten_settings_v2',
  SUBSCRIBERS: 'the_unwritten_subscribers_v2',
  MESSAGES: 'the_unwritten_messages_v2',
  BOOKMARKS: 'the_unwritten_bookmarks_v1',
  CLAPS: 'the_unwritten_claps_v1',
  NEWS_SOURCES: 'the_unwritten_news_sources_v1',
  NEWS_ITEMS: 'the_unwritten_news_items_v1',
  NEWS_STORIES: 'the_unwritten_news_stories_v1',
  NEWS_JOBS: 'the_unwritten_news_jobs_v1',
  AUTOMATION_SETTINGS: 'the_unwritten_automation_settings_v1',
  ACTIVITY_LOG: 'the_unwritten_activity_log_v1',
  PUBLIC_CHAT: 'the_unwritten_public_chat_session_v1',
  ADMIN_CHAT: 'the_unwritten_admin_chat_session_v1',
};

class StorageService {
  private getLocal<T>(key: string, fallback: T): T {
    try {
      const data = localStorage.getItem(key);
      if (!data) return fallback;
      return JSON.parse(data) as T;
    } catch {
      return fallback;
    }
  }

  private setLocal<T>(key: string, data: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.warn('LocalStorage save failed:', e);
    }
  }

  // Initialize store if empty
  public init(): void {
    if (!localStorage.getItem(STORAGE_KEYS.ARTICLES)) {
      this.setLocal(STORAGE_KEYS.ARTICLES, INITIAL_ARTICLES);
    }
    if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
      this.setLocal(STORAGE_KEYS.CATEGORIES, CATEGORIES);
    }
    if (!localStorage.getItem(STORAGE_KEYS.AUTHORS)) {
      this.setLocal(STORAGE_KEYS.AUTHORS, AUTHORS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      this.setLocal(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.SUBSCRIBERS)) {
      const formatted = INITIAL_SUBSCRIBERS.map((sub, idx) => ({
        id: `sub-${idx + 1}`,
        email: sub.email,
        subscribedAt: sub.subscribedAt,
        status: sub.status,
        source: sub.source,
      }));
      this.setLocal(STORAGE_KEYS.SUBSCRIBERS, formatted);
    }
    if (!localStorage.getItem(STORAGE_KEYS.MESSAGES)) {
      this.setLocal(STORAGE_KEYS.MESSAGES, [
        {
          id: 'msg-1',
          name: 'Professor Arthur Pendelton',
          email: 'pendelton@oxford.ac.uk',
          topic: 'Editorial Correction',
          message: 'Splendid piece on Tarkovsky and silver halide emulsion. The nuance regarding nitrate oxidation was particularly sharp.',
          receivedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          status: 'read',
        },
        {
          id: 'msg-2',
          name: 'Sarah Chen',
          email: 'schen@independentmedia.org',
          topic: 'Press & Syndication',
          message: 'Inquiring about syndication rights for Julian Vance\'s essay on synthetic cognition for our upcoming print journal.',
          receivedAt: new Date(Date.now() - 86400000).toISOString(),
          status: 'unread',
        }
      ]);
    }
  }

  // Articles
  public async getArticles(): Promise<Article[]> {
    let list: Article[] = [];
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('articles')
          .select('*, author:authors(*)')
          .order('published_at', { ascending: false });
        if (!error && data && data.length > 0) {
          list = data as unknown as Article[];
        }
      } catch (err) {
        console.warn('Supabase fetch failed, falling back to local storage', err);
      }
    }
    if (list.length === 0) {
      list = this.getLocal<Article[]>(STORAGE_KEYS.ARTICLES, []);
    }

    // Ensure founder portrait is always the verified photo
    return list.map(a => {
      if (a.author && (a.author.isFounder || a.author.id === 'author-indrajit' || a.author.name?.toLowerCase().includes('indrajit'))) {
        return {
          ...a,
          author: {
            ...a.author,
            avatar: '/founder-indrajit.jpg',
          },
        };
      }
      return a;
    });
  }

  public async getPublishedArticles(): Promise<Article[]> {
    const articles = await this.getArticles();
    const now = new Date();
    return articles.filter(article => {
      if (article.status !== 'published') return false;
      if (article.scheduledAt && new Date(article.scheduledAt) > now) return false;
      return true;
    });
  }

  public async getArticleBySlug(slug: string): Promise<Article | undefined> {
    const articles = await this.getArticles();
    return articles.find(a => a.slug === slug || a.id === slug);
  }

  public async saveArticle(article: Article): Promise<Article> {
    const articles = await this.getArticles();
    const index = articles.findIndex(a => a.id === article.id);
    let updatedList: Article[];

    if (index >= 0) {
      updatedList = [...articles];
      updatedList[index] = { ...article };
    } else {
      updatedList = [article, ...articles];
    }

    this.setLocal(STORAGE_KEYS.ARTICLES, updatedList);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('articles').upsert([article]);
      } catch (err) {
        console.warn('Supabase upsert error:', err);
      }
    }

    return article;
  }

  public async deleteArticle(id: string): Promise<boolean> {
    const articles = await this.getArticles();
    const updated = articles.filter(a => a.id !== id);
    this.setLocal(STORAGE_KEYS.ARTICLES, updated);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('articles').delete().eq('id', id);
      } catch (err) {
        console.warn('Supabase delete error:', err);
      }
    }
    return true;
  }

  public clearAllArticles(): void {
    this.setLocal(STORAGE_KEYS.ARTICLES, []);
    localStorage.removeItem('the_unwritten_articles_v2');
  }

  public async incrementViews(slug: string): Promise<void> {
    const articles = await this.getArticles();
    const article = articles.find(a => a.slug === slug);
    if (article) {
      article.viewsCount = (article.viewsCount || 0) + 1;
      this.setLocal(STORAGE_KEYS.ARTICLES, articles);
    }
  }

  public async clapArticle(slug: string): Promise<number> {
    const articles = await this.getArticles();
    const article = articles.find(a => a.slug === slug);
    if (article) {
      article.clapsCount = (article.clapsCount || 0) + 1;
      this.setLocal(STORAGE_KEYS.ARTICLES, articles);
      return article.clapsCount;
    }
    return 0;
  }

  // Categories & Authors
  public getCategories(): Category[] {
    return CATEGORIES;
  }

  public getCategoryById(id: CategoryId | string): Category | undefined {
    const cats = this.getCategories();
    return cats.find(c => c.id === id || c.slug === id);
  }

  public getAuthors(): Author[] {
    const authors = this.getLocal<Author[]>(STORAGE_KEYS.AUTHORS, AUTHORS);
    return authors.map(a => {
      if (a.isFounder || a.id === 'author-indrajit' || a.name?.toLowerCase().includes('indrajit')) {
        return { ...a, avatar: '/founder-indrajit.jpg' };
      }
      return a;
    });
  }

  public getAuthorById(id: string): Author | undefined {
    return this.getAuthors().find(a => a.id === id);
  }

  // Subscribers
  public getSubscribers(): NewsletterSubscriber[] {
    return this.getLocal<NewsletterSubscriber[]>(STORAGE_KEYS.SUBSCRIBERS, []);
  }

  public async addSubscriber(email: string, source: string = 'Website'): Promise<{ success: boolean; message: string }> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      return { success: false, message: 'Please enter a valid email address.' };
    }

    const subscribers = this.getSubscribers();
    const existing = subscribers.find(s => s.email.toLowerCase() === cleanEmail);

    if (existing) {
      if (existing.status === 'unsubscribed') {
        existing.status = 'active';
        existing.subscribedAt = new Date().toISOString();
        this.setLocal(STORAGE_KEYS.SUBSCRIBERS, subscribers);
        return { success: true, message: 'Welcome back! Your subscription has been reactivated.' };
      }
      return { success: true, message: 'You are already a patron subscriber to THE UNWRITTEN.' };
    }

    const newSub: NewsletterSubscriber = {
      id: `sub-${Date.now()}`,
      email: cleanEmail,
      subscribedAt: new Date().toISOString(),
      status: 'active',
      source,
    };

    const updated = [newSub, ...subscribers];
    this.setLocal(STORAGE_KEYS.SUBSCRIBERS, updated);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('newsletter_subscribers').insert([newSub]);
      } catch (err) {
        console.warn('Supabase newsletter insert error:', err);
      }
    }

    return { success: true, message: 'Thank you. You have been added to our private dispatch registry.' };
  }

  public toggleSubscriberStatus(id: string): void {
    const subs = this.getSubscribers();
    const target = subs.find(s => s.id === id);
    if (target) {
      target.status = target.status === 'active' ? 'unsubscribed' : 'active';
      this.setLocal(STORAGE_KEYS.SUBSCRIBERS, subs);
    }
  }

  public deleteSubscriber(id: string): void {
    const subs = this.getSubscribers().filter(s => s.id !== id);
    this.setLocal(STORAGE_KEYS.SUBSCRIBERS, subs);
  }

  // Contact Messages
  public getContactMessages(): ContactMessage[] {
    return this.getLocal<ContactMessage[]>(STORAGE_KEYS.MESSAGES, []);
  }

  public addContactMessage(message: Omit<ContactMessage, 'id' | 'receivedAt' | 'status'>): ContactMessage {
    const messages = this.getContactMessages();
    const newMsg: ContactMessage = {
      ...message,
      id: `msg-${Date.now()}`,
      receivedAt: new Date().toISOString(),
      status: 'unread',
    };
    const updated = [newMsg, ...messages];
    this.setLocal(STORAGE_KEYS.MESSAGES, updated);
    return newMsg;
  }

  public updateMessageStatus(id: string, status: ContactMessage['status']): void {
    const messages = this.getContactMessages();
    const target = messages.find(m => m.id === id);
    if (target) {
      target.status = status;
      this.setLocal(STORAGE_KEYS.MESSAGES, messages);
    }
  }

  // Bookmarks
  public getBookmarks(): string[] {
    return this.getLocal<string[]>(STORAGE_KEYS.BOOKMARKS, []);
  }

  public toggleBookmark(articleId: string): boolean {
    const bookmarks = this.getBookmarks();
    const exists = bookmarks.includes(articleId);
    let updated: string[];
    if (exists) {
      updated = bookmarks.filter(id => id !== articleId);
    } else {
      updated = [...bookmarks, articleId];
    }
    this.setLocal(STORAGE_KEYS.BOOKMARKS, updated);
    return !exists;
  }

  // Settings
  public getSettings(): PublicationSettings {
    return this.getLocal<PublicationSettings>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
  }

  public updateSettings(settings: Partial<PublicationSettings>): PublicationSettings {
    const current = this.getSettings();
    const updated = { ...current, ...settings };
    this.setLocal(STORAGE_KEYS.SETTINGS, updated);
    return updated;
  }

  // News Sources & Desks Management
  public getNewsSources(): NewsSource[] {
    return this.getLocal<NewsSource[]>(STORAGE_KEYS.NEWS_SOURCES, DEFAULT_NEWS_SOURCES);
  }

  public saveNewsSource(source: NewsSource): void {
    const sources = this.getNewsSources();
    const idx = sources.findIndex(s => s.id === source.id || s.feedUrl === source.feedUrl);
    if (idx >= 0) {
      sources[idx] = source;
    } else {
      sources.push(source);
    }
    this.setLocal(STORAGE_KEYS.NEWS_SOURCES, sources);
  }

  public deleteNewsSource(id: string): void {
    const sources = this.getNewsSources().filter(s => s.id !== id);
    this.setLocal(STORAGE_KEYS.NEWS_SOURCES, sources);
  }

  // News Stories & Automated Monitoring (Production real data)
  public getNewsStories(): NewsStory[] {
    return this.getLocal<NewsStory[]>(STORAGE_KEYS.NEWS_STORIES, []);
  }

  public getNewsJobs(): NewsJob[] {
    return this.getLocal<NewsJob[]>(STORAGE_KEYS.NEWS_JOBS, []);
  }

  public saveNewsJob(job: NewsJob): void {
    const jobs = this.getNewsJobs();
    this.setLocal(STORAGE_KEYS.NEWS_JOBS, [job, ...jobs].slice(0, 50));
  }

  public saveNewsStory(story: NewsStory): void {
    const existing = this.getNewsStories();
    const idx = existing.findIndex(s => s.id === story.id || s.url === story.url);
    if (idx >= 0) {
      existing[idx] = story;
    } else {
      existing.unshift(story);
    }
    this.setLocal(STORAGE_KEYS.NEWS_STORIES, existing);
  }

  public saveNewsStories(stories: NewsStory[]): void {
    this.setLocal(STORAGE_KEYS.NEWS_STORIES, stories);
  }

  // Automation Settings
  public getAutomationSettings(): AutomationSettings {
    return this.getLocal<AutomationSettings>(STORAGE_KEYS.AUTOMATION_SETTINGS, DEFAULT_AUTOMATION_SETTINGS);
  }

  public saveAutomationSettings(settings: Partial<AutomationSettings>): AutomationSettings {
    const current = this.getAutomationSettings();
    const updated = { ...current, ...settings };
    this.setLocal(STORAGE_KEYS.AUTOMATION_SETTINGS, updated);
    return updated;
  }

  // Activity Log
  public getActivityLog(): ActivityLogEntry[] {
    return this.getLocal<ActivityLogEntry[]>(STORAGE_KEYS.ACTIVITY_LOG, [
      {
        id: 'log-1',
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
        action: 'scan',
        title: 'Automated News Feed Scan Completed',
        details: 'Scanned 8 configured RSS feeds. Discovered 3 verified stories matching active categories.',
        status: 'success',
      },
      {
        id: 'log-2',
        timestamp: new Date(Date.now() - 3600000 * 1).toISOString(),
        action: 'generate',
        title: 'Draft Synthesized by Groq AI',
        details: 'Generated draft article on Borges Manuscript for Books / Literature. Saved in review queue (Mode A).',
        status: 'info',
        articleSlug: 'the-borges-centennial-manuscript',
      }
    ]);
  }

  public logActivity(
    action: ActivityLogEntry['action'], 
    title: string, 
    details: string, 
    status: ActivityLogEntry['status'] = 'info', 
    articleSlug?: string
  ): void {
    const current = this.getActivityLog();
    const newEntry: ActivityLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      action,
      title,
      details,
      status,
      articleSlug,
    };
    this.setLocal(STORAGE_KEYS.ACTIVITY_LOG, [newEntry, ...current].slice(0, 100));
  }

  // Chat Session Histories (Local Session Storage & State)
  public getPublicChatHistory(): ChatMessage[] {
    return this.getLocal<ChatMessage[]>(STORAGE_KEYS.PUBLIC_CHAT, []);
  }

  public savePublicChatHistory(messages: ChatMessage[]): void {
    this.setLocal(STORAGE_KEYS.PUBLIC_CHAT, messages);
  }

  public clearPublicChatHistory(): void {
    localStorage.removeItem(STORAGE_KEYS.PUBLIC_CHAT);
  }

  public getAdminChatHistory(): ChatMessage[] {
    return this.getLocal<ChatMessage[]>(STORAGE_KEYS.ADMIN_CHAT, []);
  }

  public saveAdminChatHistory(messages: ChatMessage[]): void {
    this.setLocal(STORAGE_KEYS.ADMIN_CHAT, messages);
  }

  public clearAdminChatHistory(): void {
    localStorage.removeItem(STORAGE_KEYS.ADMIN_CHAT);
  }

  // Reset to demo defaults
  public resetToDefaults(): void {
    this.setLocal(STORAGE_KEYS.ARTICLES, INITIAL_ARTICLES);
    this.setLocal(STORAGE_KEYS.CATEGORIES, CATEGORIES);
    this.setLocal(STORAGE_KEYS.AUTHORS, AUTHORS);
    this.setLocal(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
  }
}

export const storage = new StorageService();
// Initialize storage
storage.init();

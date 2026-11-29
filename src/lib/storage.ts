import { Article, Category, Author, NewsletterSubscriber, ContactMessage, PublicationSettings, CategoryId } from '../types';
import { INITIAL_ARTICLES, CATEGORIES, AUTHORS, INITIAL_SETTINGS, INITIAL_SUBSCRIBERS } from './initialData';
import { supabase, isSupabaseConfigured } from './supabase';

const STORAGE_KEYS = {
  ARTICLES: 'the_unwritten_articles_v2',
  CATEGORIES: 'the_unwritten_categories_v2',
  AUTHORS: 'the_unwritten_authors_v2',
  SETTINGS: 'the_unwritten_settings_v2',
  SUBSCRIBERS: 'the_unwritten_subscribers_v2',
  MESSAGES: 'the_unwritten_messages_v2',
  BOOKMARKS: 'the_unwritten_bookmarks_v1',
  CLAPS: 'the_unwritten_claps_v1',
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
      list = this.getLocal<Article[]>(STORAGE_KEYS.ARTICLES, INITIAL_ARTICLES);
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
    return articles.find(a => a.slug === slug);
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
    return this.getLocal<Category[]>(STORAGE_KEYS.CATEGORIES, CATEGORIES);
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

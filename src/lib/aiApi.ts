/**
 * AI Editorial & Public Chat Client Service
 * Dispatches queries to server-side Groq endpoints
 */

import { Article, ChatMessage, CategoryId } from '../types';

export interface PublicChatResponse {
  reply: string;
  timestamp: string;
  suggestedArticles?: {
    title: string;
    slug: string;
    categoryName: string;
    readingTime: number;
  }[];
}

export interface AdminGenerateResponse {
  success: boolean;
  article: {
    title: string;
    subtitle: string;
    excerpt: string;
    content: string;
    categoryId: CategoryId;
    categoryName: string;
    tags: string[];
    readingTime: number;
    seoTitle: string;
    seoDescription: string;
    coverImageSuggestion: string;
  };
  generatedAt: string;
  model: string;
}

export interface NewsScanResponse {
  success: boolean;
  scannedCount: number;
  processedCount: number;
  drafts: Array<{
    story: {
      title: string;
      url: string;
      source: string;
      pubDate: string;
      categoryId: CategoryId;
      categoryName: string;
      relevanceScore: number;
    };
    generatedArticle: Partial<Article>;
    publishingModeApplied: 'published' | 'draft';
  }>;
}

class AiApiService {
  private getAuthHeader(): Record<string, string> {
    const token = sessionStorage.getItem('the_unwritten_admin_auth_passphrase') || 'unwritten2026';
    const customGroqKey = localStorage.getItem('the_unwritten_groq_api_key') || sessionStorage.getItem('the_unwritten_groq_api_key') || '';
    const headers: Record<string, string> = {
      'Authorization': `Bearer ${token}`,
      'x-admin-passphrase': token,
      'Content-Type': 'application/json',
    };
    if (customGroqKey) {
      headers['x-groq-key'] = customGroqKey;
    }
    return headers;
  }

  private async parseResponseError(response: Response, defaultPrefix: string): Promise<string> {
    try {
      const text = await response.text();
      try {
        const json = JSON.parse(text);
        if (json.error) {
          const detail = json.details ? ` (${json.details})` : '';
          const hint = json.hint ? ` - Hint: ${json.hint}` : '';
          return `${json.error}${detail}${hint}`;
        }
      } catch {
        if (text && text.trim().length > 0) {
          if (text.includes('<html') || text.includes('<!DOCTYPE')) {
            const titleMatch = text.match(/<title>([^<]+)<\/title>/i);
            const title = titleMatch ? titleMatch[1].trim() : '';
            return `Server error ${response.status}${title ? `: ${title}` : ''}`;
          }
          return text.slice(0, 250);
        }
      }
    } catch {
      // Fall through
    }
    return `${defaultPrefix} (${response.status})`;
  }

  /**
   * Public Chatbot Query (Grounding against published articles)
   */
  public async sendPublicChat(
    message: string, 
    history: ChatMessage[], 
    publishedArticles: Article[] = []
  ): Promise<PublicChatResponse> {
    // Build context summary of published articles for RAG grounding
    const articlesContext = publishedArticles.slice(0, 10).map(a => 
      `- Title: "${a.title}" | Category: ${a.categoryName} | Slug: /article/${a.slug} | Excerpt: ${a.excerpt}`
    ).join('\n');

    try {
      const response = await fetch('/api/chat/public', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          history: history.map(h => ({ role: h.role, content: h.content })),
          articlesContext,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `Server responded with ${response.status}`);
      }

      const data = await response.json();

      // Check if any articles match the reply or query
      const lowerReply = (data.reply || '').toLowerCase();
      const matchedArticles = publishedArticles.filter(a => 
        lowerReply.includes(a.title.toLowerCase().slice(0, 20)) ||
        lowerReply.includes(a.slug) ||
        message.toLowerCase().includes(a.categoryName.toLowerCase())
      ).slice(0, 2).map(a => ({
        title: a.title,
        slug: a.slug,
        categoryName: a.categoryName,
        readingTime: a.readingTime,
      }));

      return {
        reply: data.reply,
        timestamp: data.timestamp || new Date().toISOString(),
        suggestedArticles: matchedArticles.length > 0 ? matchedArticles : undefined,
      };
    } catch (err: unknown) {
      console.warn('Public AI API fetch error, utilizing contemplative fallback:', err);
      // Graceful intelligent fallback if serverless API is temporarily unreachable
      return this.fallbackPublicReply(message, publishedArticles);
    }
  }

  /**
   * Private Admin Editorial Chat
   */
  public async sendAdminChat(
    message: string, 
    history: ChatMessage[] = [],
    model?: string
  ): Promise<{ reply: string; timestamp: string }> {
    const response = await fetch('/api/chat/admin', {
      method: 'POST',
      headers: this.getAuthHeader(),
      body: JSON.stringify({
        action: 'chat',
        message,
        history: history.map(h => ({ role: h.role, content: h.content })),
        model,
      }),
    });

    if (!response.ok) {
      const errorMessage = await this.parseResponseError(response, 'Admin API Error');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Private Admin Article Generation
   */
  public async generateArticle(options: {
    topic: string;
    categoryId: CategoryId;
    categoryName: string;
    notes?: string;
    researchMode?: boolean;
    model?: string;
  }): Promise<AdminGenerateResponse> {
    const response = await fetch('/api/chat/admin', {
      method: 'POST',
      headers: this.getAuthHeader(),
      body: JSON.stringify({
        action: 'generate_article',
        topic: options.topic,
        categoryId: options.categoryId,
        categoryName: options.categoryName,
        notes: options.notes,
        model: options.model,
      }),
    });

    if (!response.ok) {
      const errorMessage = await this.parseResponseError(response, 'Article generation failed');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Rewrite / Polish Existing Draft
   */
  public async rewriteDraft(content: string, notes?: string, model?: string): Promise<{ rewritten: string }> {
    const response = await fetch('/api/chat/admin', {
      method: 'POST',
      headers: this.getAuthHeader(),
      body: JSON.stringify({
        action: 'rewrite_draft',
        content,
        notes,
        model,
      }),
    });

    if (!response.ok) {
      const errorMessage = await this.parseResponseError(response, 'Rewrite failed');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Suggest 5 Topic Pitches for a Category
   */
  public async suggestTopics(categoryId: CategoryId, categoryName: string): Promise<{ suggestions: string }> {
    const response = await fetch('/api/chat/admin', {
      method: 'POST',
      headers: this.getAuthHeader(),
      body: JSON.stringify({
        action: 'suggest_topics',
        categoryId,
        categoryName,
      }),
    });

    if (!response.ok) {
      const errorMessage = await this.parseResponseError(response, 'Suggestions failed');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Trigger Automated News Scan
   */
  public async triggerNewsScan(options: {
    mode: 'approval_required' | 'auto_publish';
    maxArticles?: number;
    approvedSources?: string[];
    approvedCategories?: CategoryId[];
  }): Promise<NewsScanResponse> {
    const response = await fetch('/api/news/scan', {
      method: 'POST',
      headers: this.getAuthHeader(),
      body: JSON.stringify(options),
    });

    if (!response.ok) {
      const errorMessage = await this.parseResponseError(response, 'News scan failed');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  private fallbackPublicReply(query: string, articles: Article[]): PublicChatResponse {
    const q = query.toLowerCase();

    // Check if asking about founder
    if (q.includes('founder') || q.includes('indrajit') || q.includes('editor')) {
      return {
        reply: "THE UNWRITTEN was founded and is directed by Indrajit Yadav—an engineering student, artificial intelligence enthusiast, and aspiring filmmaker. His vision is to cultivate an independent digital sanctuary where curiosity meets creative rigor, combining deep philosophical prose with the dignity of slow journalism.",
        timestamp: new Date().toISOString(),
      };
    }

    // Check if asking about categories or articles
    const matched = articles.find(a => 
      q.includes(a.categoryName.toLowerCase()) || 
      q.includes(a.title.toLowerCase().slice(0, 15))
    ) || articles[0];

    return {
      reply: `At The Unwritten Seven, we explore questions that resist hasty answers across eight disciplines: Cinema, Culture, Ideas, Technology, Books, Personal Stories, Engineering, and Science. Regarding your reflection on "${query.slice(0, 40)}...", we recommend exploring our featured dispatch: "${matched?.title}".`,
      timestamp: new Date().toISOString(),
      suggestedArticles: matched ? [{
        title: matched.title,
        slug: matched.slug,
        categoryName: matched.categoryName,
        readingTime: matched.readingTime,
      }] : undefined,
    };
  }
}

export const aiApi = new AiApiService();

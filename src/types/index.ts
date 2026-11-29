export type CategoryId = 
  | 'cinema-filmmaking'
  | 'culture-society'
  | 'ideas-perspectives'
  | 'technology-ai'
  | 'books-literature'
  | 'personal-stories'
  | 'engineering-education'
  | 'science-innovation';

export interface Category {
  id: CategoryId;
  name: string;
  slug: string;
  description: string;
  editorialLead: string;
  accentColor?: string;
  coverImage?: string;
}

export interface Author {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatar: string;
  twitter?: string;
  email?: string;
  website?: string;
  linkedin?: string;
  github?: string;
  instagram?: string;
  isFounder?: boolean;
  passions?: string[];
}

export interface SeoMetadata {
  metaTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  ogImage?: string;
  keywords?: string[];
  structuredDataType?: 'Article' | 'NewsArticle' | 'BlogPosting';
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  content: string; // Markdown formatted editorial copy
  coverImage: string;
  coverImageCaption?: string;
  coverImageCredit?: string;
  categoryId: CategoryId;
  categoryName: string;
  author: Author;
  readingTime: number; // minutes
  publishedAt: string; // ISO string
  scheduledAt?: string; // Optional future publication date
  status: 'published' | 'draft' | 'scheduled' | 'pending_review' | 'archived';
  featured?: boolean;
  editorsPick?: boolean;
  trending?: boolean;
  viewsCount: number;
  clapsCount: number;
  tags: string[];
  seo?: SeoMetadata;
  sourceLinks?: string[];
  sourceName?: string;
  sourcePublishedAt?: string;
  aiGenerated?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  suggestedArticles?: {
    title: string;
    slug: string;
    categoryName: string;
    readingTime: number;
  }[];
  isTyping?: boolean;
}

export interface NewsStory {
  id: string;
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  categoryId: CategoryId;
  categoryName: string;
  summary: string;
  verificationStatus: 'verified' | 'pending' | 'unverified';
  status: 'discovered' | 'drafted' | 'published' | 'rejected';
  relevanceScore?: number;
  draftArticleId?: string;
  discoveredAt: string;
}

export interface AutomationSettings {
  enabled: boolean;
  mode: 'approval_required' | 'auto_publish';
  fetchFrequencyHours: number;
  maxArticlesPerRun: number;
  approvedCategories: CategoryId[];
  approvedSources: string[];
  groqModel: string;
  autoTagging: boolean;
  strictDuplicateCheck: boolean;
  lastRunAt?: string;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  action: 'scan' | 'generate' | 'auto_publish' | 'manual_publish' | 'reject' | 'error';
  title: string;
  details: string;
  status: 'success' | 'warning' | 'error' | 'info';
  articleSlug?: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string;
  status: 'active' | 'unsubscribed';
  source?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  topic: 'General Enquiry' | 'Editorial Submission' | 'Collaboration' | 'Support & Partnership' | 'Pitch' | 'Editorial Correction' | 'Press & Syndication' | 'General Letter';
  message: string;
  receivedAt: string;
  status: 'unread' | 'read' | 'archived';
}

export interface PublicationSettings {
  name: string;
  tagline: string;
  description: string;
  founderName: string;
  founderRole: string;
  founderEmail: string;
  founderPortfolio: string;
  generalEnquiriesEmail: string;
  editorialSubmissionsEmail: string;
  collaborationEmail: string;
  buyMeACoffeeUrl: string;
  coffeePrice: number;
  linkedinUrl: string;
  instagramUrl: string;
  githubUrl: string;
  allowComments: boolean;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  useLiveSupabase: boolean;
}

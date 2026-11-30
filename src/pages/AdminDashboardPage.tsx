import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit, Trash2, Eye, EyeOff, Calendar, Save, Check, 
  X, Search, Download, Users, FileText, Settings, Shield, 
  ExternalLink, Sparkles, RefreshCw, Layers, Lock, Unlock, Database, Coffee,
  Newspaper
} from 'lucide-react';
import { Article, Category, Author, NewsletterSubscriber, PublicationSettings, CategoryId } from '../types';
import { storage } from '../lib/storage';
import { slugify, formatDate, calculateReadingTime } from '../lib/utils';
import { MarkdownRenderer } from '../components/article/MarkdownRenderer';
import { SeoHead } from '../components/common/SeoHead';
import { isSupabaseConfigured, SUPABASE_SQL_SCHEMA } from '../lib/supabase';
import { AiEditorialStudio } from '../components/admin/AiEditorialStudio';
import { NewsroomAutomation } from '../components/admin/NewsroomAutomation';
import { aiApi } from '../lib/aiApi';

export const AdminDashboardPage: React.FC = () => {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('the_unwritten_admin_auth') === 'true';
  });
  const [passphrase, setPassphrase] = useState('');
  const [authError, setAuthError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Dashboard Tab
  const [activeTab, setActiveTab] = useState<'articles' | 'newsroom' | 'editor' | 'ai_studio' | 'subscribers' | 'settings' | 'schema'>('articles');

  // Data
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [settings, setSettings] = useState<PublicationSettings>(storage.getSettings());
  const [loading, setLoading] = useState(true);

  // Editor Form State
  const [editingArticle, setEditingArticle] = useState<Partial<Article> | null>(null);
  const [editorPreviewMode, setEditorPreviewMode] = useState<'edit' | 'preview' | 'split'>('split');
  const [editorTagInput, setEditorTagInput] = useState('');
  const [notification, setNotification] = useState<string | null>(null);

  // Search filter inside admin
  const [adminSearch, setAdminSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft' | 'scheduled'>('all');

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const refreshData = async () => {
    setLoading(true);
    const allArticles = await storage.getArticles();
    setArticles(allArticles);
    setCategories(storage.getCategories());
    setAuthors(storage.getAuthors());
    setSubscribers(storage.getSubscribers());
    setSettings(storage.getSettings());
    setLoading(false);
  };

  useEffect(() => {
    if (isAuthenticated) {
      aiApi.verifyAdminSession().then(valid => {
        if (!valid) {
          handleLogout();
        } else {
          refreshData();
        }
      });
    }
  }, [isAuthenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passphrase.trim()) return;

    setIsLoggingIn(true);
    setAuthError('');

    try {
      await aiApi.loginAdmin(passphrase.trim());
      setIsAuthenticated(true);
      setPassphrase('');
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Invalid credentials. Access denied.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('the_unwritten_admin_auth');
    sessionStorage.removeItem('the_unwritten_admin_token');
    sessionStorage.removeItem('the_unwritten_admin_auth_passphrase');
  };

  // Editor Actions
  const handleCreateNew = () => {
    const defaultAuthor = authors[0] || storage.getAuthors()[0];
    const defaultCategory = categories[0] || storage.getCategories()[0];
    
    setEditingArticle({
      id: `article-${Date.now()}`,
      slug: '',
      title: '',
      subtitle: '',
      excerpt: '',
      content: `## The Opening Reflection

Write your editorial narrative here. Use standard Markdown for headings, quotes, and lists.

> "A great quotation anchors the reader's attention."

Continue unfolding your perspective...`,
      coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1600&q=80',
      coverImageCaption: 'Editorial photography caption',
      coverImageCredit: 'Photo Credit',
      categoryId: defaultCategory.id,
      categoryName: defaultCategory.name,
      author: defaultAuthor,
      readingTime: 5,
      publishedAt: new Date().toISOString(),
      status: 'draft',
      featured: false,
      editorsPick: false,
      trending: false,
      viewsCount: 0,
      clapsCount: 0,
      tags: ['Ideas', 'Essay'],
      seo: {
        metaTitle: '',
        metaDescription: '',
        keywords: ['Philosophy', 'Culture'],
      },
    });
    setActiveTab('editor');
  };

  const handleEditArticle = (article: Article) => {
    setEditingArticle({ ...article });
    setActiveTab('editor');
  };

  const handleSaveArticle = async (publishImmediately: boolean = false) => {
    if (!editingArticle || !editingArticle.title?.trim()) {
      showNotification('Error: Title is required.');
      return;
    }

    const calculatedSlug = editingArticle.slug?.trim() || slugify(editingArticle.title);
    const readingTime = calculateReadingTime(editingArticle.content || '');

    const cat = categories.find(c => c.id === editingArticle.categoryId) || categories[0];

    const finalStatus: 'published' | 'draft' | 'scheduled' = publishImmediately 
      ? 'published' 
      : ((editingArticle.status as 'published' | 'draft' | 'scheduled') || 'draft');

    const updated: Article = {
      id: editingArticle.id || `article-${Date.now()}`,
      slug: calculatedSlug,
      title: editingArticle.title,
      subtitle: editingArticle.subtitle || '',
      excerpt: editingArticle.excerpt || (editingArticle.content?.slice(0, 160) + '...'),
      content: editingArticle.content || '',
      coverImage: editingArticle.coverImage || 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1600&q=80',
      coverImageCaption: editingArticle.coverImageCaption,
      coverImageCredit: editingArticle.coverImageCredit,
      categoryId: cat.id,
      categoryName: cat.name,
      author: editingArticle.author || authors[0],
      readingTime: readingTime,
      publishedAt: editingArticle.publishedAt || new Date().toISOString(),
      scheduledAt: editingArticle.scheduledAt,
      status: finalStatus,
      featured: Boolean(editingArticle.featured),
      editorsPick: Boolean(editingArticle.editorsPick),
      trending: Boolean(editingArticle.trending),
      viewsCount: editingArticle.viewsCount || 0,
      clapsCount: editingArticle.clapsCount || 0,
      tags: editingArticle.tags || ['Editorial'],
      seo: {
        metaTitle: editingArticle.seo?.metaTitle || `${editingArticle.title} — THE UNWRITTEN`,
        metaDescription: editingArticle.seo?.metaDescription || editingArticle.excerpt,
        ogImage: editingArticle.seo?.ogImage || editingArticle.coverImage,
        keywords: editingArticle.seo?.keywords || editingArticle.tags,
      },
    };

    await storage.saveArticle(updated);
    await refreshData();
    showNotification(`Article "${updated.title}" successfully saved (${updated.status})!`);
    setActiveTab('articles');
    setEditingArticle(null);
  };

  const handleDeleteArticle = async (id: string, title: string) => {
    if (window.confirm(`Are you certain you wish to permanently delete "${title}"?`)) {
      await storage.deleteArticle(id);
      await refreshData();
      showNotification(`Article removed from registry.`);
    }
  };

  const handleTogglePublish = async (article: Article) => {
    const nextStatus: 'published' | 'draft' = article.status === 'published' ? 'draft' : 'published';
    const updated: Article = { ...article, status: nextStatus };
    await storage.saveArticle(updated);
    await refreshData();
    showNotification(`Article status updated to ${nextStatus}.`);
  };

  const handleExportSubscribersCSV = () => {
    const subs = storage.getSubscribers();
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["Email,SubscribedAt,Status,Source"].join(",") + "\n"
      + subs.map(s => `"${s.email}","${s.subscribedAt}","${s.status}","${s.source || ''}"`).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `the_unwritten_subscribers_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Preset Unsplash cover images for instant editorial curation
  const COVER_PRESETS = [
    { label: 'Minimalist Architecture', url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1600&q=80' },
    { label: '35mm Film Camera', url: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1600&q=80' },
    { label: 'Deep Space Nebula', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=80' },
    { label: 'Typewriter & Paper', url: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1600&q=80' },
    { label: 'Abstract Neural Mind', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80' },
    { label: 'Drafting Instruments', url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1600&q=80' },
  ];

  // Auth Screen if not logged in
  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <SeoHead title="Editorial CMS Login — The Unwritten" noindex={true} />
        <div className="w-full max-w-md bg-white border border-editorial-border p-8 rounded-sm shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-parchment-200 text-editorial-dark mb-1">
              <Lock className="w-6 h-6" />
            </div>
            <p className="text-[10px] uppercase tracking-widest text-editorial-accent font-sans font-semibold">
              Restricted Area
            </p>
            <h1 className="font-display text-2xl font-medium text-editorial-dark">
              Editorial CMS Console
            </h1>
            <p className="text-xs font-sans text-editorial-muted">
              Enter your editorial authorization passphrase to manage articles, dispatches, and subscriber registries.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {authError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-sans">
                {authError}
              </div>
            )}

            <div>
              <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1.5">
                Passphrase
              </label>
              <input
                type="password"
                required
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Enter administrative passphrase"
                className="w-full px-3.5 py-2.5 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark"
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 bg-editorial-dark text-parchment-50 text-xs uppercase tracking-widest font-sans font-semibold hover:bg-editorial-accent transition-colors disabled:opacity-50"
            >
              {isLoggingIn ? 'Verifying Authorization...' : 'Authorize Access'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Filtered articles in admin list
  const filteredArticles = articles.filter(a => {
    const matchSearch = a.title.toLowerCase().includes(adminSearch.toLowerCase()) ||
      a.author.name.toLowerCase().includes(adminSearch.toLowerCase()) ||
      a.categoryName.toLowerCase().includes(adminSearch.toLowerCase());
    const matchStatus = filterStatus === 'all' || a.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <SeoHead title="CMS Dashboard — The Unwritten" noindex={true} />

      {/* Admin Top Bar */}
      <div className="bg-[#171615] text-[#FCFAF7] border-b border-editorial-dark px-4 sm:px-8 py-3.5 flex items-center justify-between font-sans text-xs">
        <div className="flex items-center gap-3">
          <span className="font-display tracking-widest uppercase font-bold text-white">THE UNWRITTEN</span>
          <span className="text-editorial-border">•</span>
          <span className="text-parchment-300">Editorial CMS Control Suite</span>
          <span className="hidden sm:inline px-2 py-0.5 text-[10px] uppercase tracking-wider bg-editorial-accent text-white rounded-sm font-medium">
            Production V1.0
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('editor')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-editorial-accent text-white font-medium hover:bg-white hover:text-editorial-dark transition-colors rounded-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Write New Essay</span>
          </button>
          <button
            onClick={handleLogout}
            className="text-parchment-300 hover:text-white transition-colors"
            title="Sign Out"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div className="bg-editorial-dark text-parchment-50 px-4 py-2.5 text-center text-xs font-sans tracking-wide border-b border-editorial-border flex items-center justify-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-editorial-accent" />
          <span>{notification}</span>
        </div>
      )}

      {/* Main Admin Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        
        {/* Navigation Tabs Bar */}
        <div className="flex items-center justify-between border-b border-editorial-border pb-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 sm:gap-6 text-xs uppercase tracking-widest font-sans font-semibold">
            <button
              onClick={() => setActiveTab('articles')}
              className={`pb-2.5 transition-colors border-b-2 flex items-center gap-2 ${
                activeTab === 'articles'
                  ? 'border-editorial-dark text-editorial-dark'
                  : 'border-transparent text-editorial-muted hover:text-editorial-dark'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Articles ({articles.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('newsroom')}
              className={`pb-2.5 transition-colors border-b-2 flex items-center gap-2 ${
                activeTab === 'newsroom'
                  ? 'border-editorial-accent text-editorial-accent'
                  : 'border-transparent text-editorial-muted hover:text-editorial-dark'
              }`}
            >
              <Newspaper className="w-4 h-4 text-editorial-accent" />
              <span>Newsroom Automation</span>
              <span className="px-1.5 py-0.5 bg-editorial-accent text-white text-[9px] rounded-sm font-bold uppercase">
                Wire Engine
              </span>
            </button>

            <button
              onClick={() => {
                if (!editingArticle) handleCreateNew();
                setActiveTab('editor');
              }}
              className={`pb-2.5 transition-colors border-b-2 flex items-center gap-2 ${
                activeTab === 'editor'
                  ? 'border-editorial-dark text-editorial-dark'
                  : 'border-transparent text-editorial-muted hover:text-editorial-dark'
              }`}
            >
              <Edit className="w-4 h-4" />
              <span>Editor & Preview</span>
            </button>

            <button
              onClick={() => setActiveTab('ai_studio')}
              className={`pb-2.5 transition-colors border-b-2 flex items-center gap-2 ${
                activeTab === 'ai_studio'
                  ? 'border-editorial-accent text-editorial-accent'
                  : 'border-transparent text-editorial-muted hover:text-editorial-dark'
              }`}
            >
              <Sparkles className="w-4 h-4 text-editorial-accent" />
              <span>AI Editorial Studio</span>
              <span className="px-1.5 py-0.5 bg-editorial-accent/10 text-editorial-accent text-[9px] rounded-sm font-bold uppercase">
                Groq
              </span>
            </button>

            <button
              onClick={() => setActiveTab('subscribers')}
              className={`pb-2.5 transition-colors border-b-2 flex items-center gap-2 ${
                activeTab === 'subscribers'
                  ? 'border-editorial-dark text-editorial-dark'
                  : 'border-transparent text-editorial-muted hover:text-editorial-dark'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Subscribers ({subscribers.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`pb-2.5 transition-colors border-b-2 flex items-center gap-2 ${
                activeTab === 'settings'
                  ? 'border-editorial-dark text-editorial-dark'
                  : 'border-transparent text-editorial-muted hover:text-editorial-dark'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Site & BMC Settings</span>
            </button>

            <button
              onClick={() => setActiveTab('schema')}
              className={`pb-2.5 transition-colors border-b-2 flex items-center gap-2 ${
                activeTab === 'schema'
                  ? 'border-editorial-dark text-editorial-dark'
                  : 'border-transparent text-editorial-muted hover:text-editorial-dark'
              }`}
            >
              <Database className="w-4 h-4" />
              <span>Supabase Schema</span>
            </button>
          </div>

          <div className="text-xs text-editorial-muted font-sans hidden md:block">
            Database: <span className="font-semibold text-editorial-dark">{isSupabaseConfigured ? 'Supabase Live' : 'Active Local Store'}</span>
          </div>
        </div>

        {/* 1. ARTICLES TAB */}
        {activeTab === 'articles' && (
          <div className="space-y-6">
            
            {/* Filter & Search Bar */}
            <div className="p-4 bg-white border border-editorial-border rounded-sm flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-editorial-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={adminSearch}
                  onChange={(e) => setAdminSearch(e.target.value)}
                  placeholder="Filter articles by title, author, or desk..."
                  className="w-full pl-9 pr-4 py-2 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark"
                />
              </div>

              <div className="flex items-center gap-2">
                {(['all', 'published', 'draft', 'scheduled'] as const).map(status => (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status)}
                    className={`px-3 py-1.5 text-xs font-sans uppercase tracking-wider transition-colors ${
                      filterStatus === status
                        ? 'bg-editorial-dark text-parchment-50 font-semibold'
                        : 'bg-parchment-50 text-editorial-muted hover:text-editorial-dark border border-editorial-border'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Articles Table */}
            <div className="bg-white border border-editorial-border rounded-sm overflow-x-auto shadow-sm">
              <table className="w-full text-left font-sans text-xs">
                <thead className="bg-parchment-100 text-editorial-dark uppercase tracking-widest text-[10px] font-bold border-b border-editorial-border">
                  <tr>
                    <th className="py-3 px-4">Title & Slug</th>
                    <th className="py-3 px-4">Desk</th>
                    <th className="py-3 px-4">Author</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Stats</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-editorial-border">
                  {filteredArticles.map(article => (
                    <tr key={article.id} className="hover:bg-parchment-50 transition-colors">
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-serif text-sm font-medium text-editorial-dark truncate">
                          {article.title}
                        </div>
                        <div className="font-mono text-[11px] text-editorial-muted truncate">
                          /article/{article.slug}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-editorial-accent">
                          {article.categoryName}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        {article.author.name}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 uppercase tracking-wider text-[10px] font-semibold rounded-sm ${
                          article.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800'
                            : article.status === 'scheduled'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {article.status}
                        </span>
                        {article.featured && (
                          <span className="ml-1 px-1.5 py-0.5 bg-editorial-dark text-parchment-50 text-[9px] uppercase font-bold">
                            Hero
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-editorial-muted">
                        {article.viewsCount} views • {article.clapsCount} claps
                      </td>
                      <td className="py-3.5 px-4 text-editorial-muted">
                        {formatDate(article.publishedAt)}
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => handleTogglePublish(article)}
                          className="p-1.5 text-editorial-muted hover:text-editorial-dark"
                          title={article.status === 'published' ? 'Unpublish to Draft' : 'Publish Immediately'}
                        >
                          {article.status === 'published' ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => handleEditArticle(article)}
                          className="p-1.5 text-editorial-dark hover:text-editorial-accent"
                          title="Edit Article"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <a
                          href={`/article/${article.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-editorial-muted hover:text-editorial-dark inline-block"
                          title="View on Live Site"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                        <button
                          onClick={() => handleDeleteArticle(article.id, article.title)}
                          className="p-1.5 text-red-600 hover:text-red-800"
                          title="Delete Permanently"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredArticles.length === 0 && (
                <div className="py-12 text-center text-editorial-muted text-xs font-sans">
                  No articles found matching query &ldquo;{adminSearch}&rdquo;.
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. EDITOR & PREVIEW TAB */}
        {activeTab === 'editor' && editingArticle && (
          <div className="space-y-6">
            
            {/* Editor Action Bar */}
            <div className="bg-white p-4 border border-editorial-border rounded-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark">
                  {editingArticle.id ? 'Editing Article' : 'Drafting New Article'}
                </span>
                <span className="px-2 py-0.5 bg-parchment-200 text-editorial-dark text-[10px] uppercase font-bold">
                  {editingArticle.status || 'draft'}
                </span>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <div className="border border-editorial-border rounded-sm overflow-hidden flex">
                  <button
                    type="button"
                    onClick={() => setEditorPreviewMode('edit')}
                    className={`px-3 py-1.5 text-xs font-sans uppercase font-medium ${
                      editorPreviewMode === 'edit' ? 'bg-editorial-dark text-parchment-50' : 'bg-white text-editorial-muted hover:text-editorial-dark'
                    }`}
                  >
                    Code Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorPreviewMode('split')}
                    className={`px-3 py-1.5 text-xs font-sans uppercase font-medium border-x border-editorial-border hidden md:inline-block ${
                      editorPreviewMode === 'split' ? 'bg-editorial-dark text-parchment-50' : 'bg-white text-editorial-muted hover:text-editorial-dark'
                    }`}
                  >
                    Split View
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorPreviewMode('preview')}
                    className={`px-3 py-1.5 text-xs font-sans uppercase font-medium ${
                      editorPreviewMode === 'preview' ? 'bg-editorial-dark text-parchment-50' : 'bg-white text-editorial-muted hover:text-editorial-dark'
                    }`}
                  >
                    Live Reader Preview
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleSaveArticle(false)}
                  className="px-4 py-2 border border-editorial-border bg-white text-editorial-dark text-xs uppercase tracking-wider font-sans font-semibold hover:border-editorial-dark transition-colors flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Draft</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSaveArticle(true)}
                  className="px-5 py-2 bg-editorial-accent text-white text-xs uppercase tracking-wider font-sans font-semibold hover:bg-editorial-dark transition-colors flex items-center gap-1.5 shadow-sm"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Publish Article</span>
                </button>
              </div>
            </div>

            {/* Split Editor / Preview Panes */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Pane: Meta Fields & Markdown (Shown when edit or split) */}
              {(editorPreviewMode === 'edit' || editorPreviewMode === 'split') && (
                <div className={`${editorPreviewMode === 'split' ? 'lg:col-span-6' : 'lg:col-span-12'} space-y-5 bg-white p-6 border border-editorial-border rounded-sm shadow-sm`}>
                  
                  {/* Article Title */}
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1">
                      Title *
                    </label>
                    <input
                      type="text"
                      value={editingArticle.title || ''}
                      onChange={(e) => {
                        const newTitle = e.target.value;
                        setEditingArticle({
                          ...editingArticle,
                          title: newTitle,
                          slug: editingArticle.slug ? editingArticle.slug : slugify(newTitle),
                        });
                      }}
                      placeholder="e.g. The Architecture of Silence"
                      className="w-full px-3.5 py-2.5 text-base font-serif bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark"
                    />
                  </div>

                  {/* Slug & Subtitle */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1">
                        URL Slug
                      </label>
                      <input
                        type="text"
                        value={editingArticle.slug || ''}
                        onChange={(e) => setEditingArticle({ ...editingArticle, slug: slugify(e.target.value) })}
                        placeholder="the-architecture-of-silence"
                        className="w-full px-3.5 py-2 text-xs font-mono bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1">
                        Editorial Desk (Category)
                      </label>
                      <select
                        value={editingArticle.categoryId || categories[0]?.id}
                        onChange={(e) => {
                          const catId = e.target.value as CategoryId;
                          const foundCat = categories.find(c => c.id === catId);
                          setEditingArticle({
                            ...editingArticle,
                            categoryId: catId,
                            categoryName: foundCat?.name || '',
                          });
                        }}
                        className="w-full px-3.5 py-2 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark"
                      >
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Subtitle */}
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1">
                      Subtitle / Intro Premise
                    </label>
                    <input
                      type="text"
                      value={editingArticle.subtitle || ''}
                      onChange={(e) => setEditingArticle({ ...editingArticle, subtitle: e.target.value })}
                      placeholder="An inquiry into modern AI and the lost virtue of hesitation..."
                      className="w-full px-3.5 py-2 text-xs font-serif italic bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark"
                    />
                  </div>

                  {/* Excerpt */}
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1">
                      Excerpt / Abstract
                    </label>
                    <textarea
                      rows={2}
                      value={editingArticle.excerpt || ''}
                      onChange={(e) => setEditingArticle({ ...editingArticle, excerpt: e.target.value })}
                      placeholder="Summary shown on article cards and search snippets..."
                      className="w-full px-3.5 py-2 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark"
                    />
                  </div>

                  {/* Author & Scheduled Publication */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1">
                        Author
                      </label>
                      <select
                        value={editingArticle.author?.id || authors[0]?.id}
                        onChange={(e) => {
                          const auth = authors.find(a => a.id === e.target.value);
                          if (auth) setEditingArticle({ ...editingArticle, author: auth });
                        }}
                        className="w-full px-3.5 py-2 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark"
                      >
                        {authors.map(a => (
                          <option key={a.id} value={a.id}>{a.name} ({a.role})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1">
                        Schedule Future Publication (Optional)
                      </label>
                      <input
                        type="datetime-local"
                        value={editingArticle.scheduledAt ? editingArticle.scheduledAt.slice(0, 16) : ''}
                        onChange={(e) => setEditingArticle({
                          ...editingArticle,
                          scheduledAt: e.target.value ? new Date(e.target.value).toISOString() : undefined,
                          status: e.target.value ? 'scheduled' : (editingArticle.status || 'draft'),
                        })}
                        className="w-full px-3.5 py-2 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark"
                      />
                    </div>
                  </div>

                  {/* Cover Image URL & Presets */}
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1">
                      Cover Image URL
                    </label>
                    <input
                      type="url"
                      value={editingArticle.coverImage || ''}
                      onChange={(e) => setEditingArticle({ ...editingArticle, coverImage: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full px-3.5 py-2 text-xs font-mono bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span className="text-[10px] text-editorial-muted font-sans font-semibold self-center mr-1">
                        Presets:
                      </span>
                      {COVER_PRESETS.map(p => (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() => setEditingArticle({ ...editingArticle, coverImage: p.url })}
                          className="px-2 py-0.5 text-[10px] bg-parchment-100 hover:bg-parchment-200 border border-editorial-border rounded-sm font-sans"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Editorial Toggles */}
                  <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-editorial-border text-xs font-sans">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingArticle.featured)}
                        onChange={(e) => setEditingArticle({ ...editingArticle, featured: e.target.checked })}
                        className="rounded border-editorial-border text-editorial-dark"
                      />
                      <span>Feature as Lead Story (Hero)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingArticle.editorsPick)}
                        onChange={(e) => setEditingArticle({ ...editingArticle, editorsPick: e.target.checked })}
                        className="rounded border-editorial-border text-editorial-dark"
                      />
                      <span>Editor&apos;s Pick</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingArticle.trending)}
                        onChange={(e) => setEditingArticle({ ...editingArticle, trending: e.target.checked })}
                        className="rounded border-editorial-border text-editorial-dark"
                      />
                      <span>Mark Trending</span>
                    </label>
                  </div>

                  {/* Markdown Body Content Editor */}
                  <div className="pt-2">
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark">
                        Manuscript Content (Markdown) *
                      </label>
                      <span className="text-[11px] font-sans text-editorial-muted">
                        ~{calculateReadingTime(editingArticle.content || '')} min read
                      </span>
                    </div>
                    <textarea
                      rows={16}
                      value={editingArticle.content || ''}
                      onChange={(e) => setEditingArticle({ ...editingArticle, content: e.target.value })}
                      placeholder="Write manuscript in Markdown..."
                      className="w-full px-4 py-3 font-mono text-xs leading-relaxed bg-[#FAF8F5] border border-editorial-border focus:outline-none focus:border-editorial-dark resize-y"
                    />
                  </div>

                  {/* SEO Metadata Accordion */}
                  <div className="p-4 bg-parchment-50 border border-editorial-border rounded-sm space-y-3">
                    <div className="text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark">
                      SEO & Open Graph Metadata
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-sans">
                      <div>
                        <label className="block text-[11px] text-editorial-muted mb-1">Custom Meta Title</label>
                        <input
                          type="text"
                          value={editingArticle.seo?.metaTitle || ''}
                          onChange={(e) => setEditingArticle({
                            ...editingArticle,
                            seo: { ...editingArticle.seo, metaTitle: e.target.value },
                          })}
                          placeholder="Defaults to article title"
                          className="w-full px-3 py-1.5 bg-white border border-editorial-border"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-editorial-muted mb-1">Custom Meta Description</label>
                        <input
                          type="text"
                          value={editingArticle.seo?.metaDescription || ''}
                          onChange={(e) => setEditingArticle({
                            ...editingArticle,
                            seo: { ...editingArticle.seo, metaDescription: e.target.value },
                          })}
                          placeholder="Defaults to excerpt"
                          className="w-full px-3 py-1.5 bg-white border border-editorial-border"
                        />
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* Right Pane: Live Editorial Preview (Shown when preview or split) */}
              {(editorPreviewMode === 'preview' || editorPreviewMode === 'split') && (
                <div className={`${editorPreviewMode === 'split' ? 'lg:col-span-6' : 'lg:col-span-12'} bg-white border border-editorial-border p-6 md:p-8 rounded-sm shadow-sm overflow-hidden`}>
                  <div className="border-b border-editorial-border pb-3 mb-6 flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-widest text-editorial-accent font-sans font-semibold">
                      Live Editorial Reader Preview
                    </span>
                    <span className="text-xs font-sans text-editorial-muted">
                      {editingArticle.categoryName} • {calculateReadingTime(editingArticle.content || '')} min read
                    </span>
                  </div>

                  {/* Header */}
                  <div className="space-y-4 mb-6">
                    <h1 className="font-serif text-2xl md:text-4xl text-editorial-dark font-normal leading-tight">
                      {editingArticle.title || 'Untitled Manuscript'}
                    </h1>
                    {editingArticle.subtitle && (
                      <p className="font-serif italic text-base md:text-lg text-editorial-muted">
                        {editingArticle.subtitle}
                      </p>
                    )}
                    <div className="text-[11px] font-sans text-editorial-muted flex items-center gap-2 pt-2 border-t border-editorial-border/60">
                      <span>By {editingArticle.author?.name}</span>
                      <span>•</span>
                      <span>{formatDate(editingArticle.publishedAt || new Date().toISOString())}</span>
                    </div>
                  </div>

                  {/* Cover */}
                  {editingArticle.coverImage && (
                    <div className="aspect-[16/9] overflow-hidden bg-parchment-200 mb-6 rounded-sm">
                      <img
                        src={editingArticle.coverImage}
                        alt="Cover Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Markdown Render */}
                  <div className="border-t border-editorial-border pt-4">
                    <MarkdownRenderer content={editingArticle.content || ''} />
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

        {/* 3. SUBSCRIBERS TAB */}
        {activeTab === 'subscribers' && (
          <div className="space-y-6">
            <div className="p-4 bg-white border border-editorial-border rounded-sm flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg text-editorial-dark font-medium">
                  Newsletter & Dispatch Registry
                </h3>
                <p className="text-xs font-sans text-editorial-muted">
                  Total Active Patrons: {subscribers.filter(s => s.status === 'active').length} of {subscribers.length} registered
                </p>
              </div>

              <button
                onClick={handleExportSubscribersCSV}
                className="px-4 py-2 bg-editorial-dark text-parchment-50 text-xs uppercase tracking-wider font-sans font-medium hover:bg-editorial-accent transition-colors flex items-center gap-2"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export to CSV</span>
              </button>
            </div>

            <div className="bg-white border border-editorial-border rounded-sm overflow-x-auto shadow-sm">
              <table className="w-full text-left font-sans text-xs">
                <thead className="bg-parchment-100 text-editorial-dark uppercase tracking-widest text-[10px] font-bold border-b border-editorial-border">
                  <tr>
                    <th className="py-3 px-4">Email Address</th>
                    <th className="py-3 px-4">Registration Date</th>
                    <th className="py-3 px-4">Origin Channel</th>
                    <th className="py-3 px-4">Subscription Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-editorial-border">
                  {subscribers.map(sub => (
                    <tr key={sub.id} className="hover:bg-parchment-50">
                      <td className="py-3.5 px-4 font-mono font-medium text-editorial-dark">
                        {sub.email}
                      </td>
                      <td className="py-3.5 px-4 text-editorial-muted">
                        {formatDate(sub.subscribedAt)}
                      </td>
                      <td className="py-3.5 px-4 text-editorial-muted">
                        {sub.source || 'Website'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 uppercase tracking-wider text-[10px] font-semibold rounded-sm ${
                          sub.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {sub.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          onClick={() => {
                            storage.toggleSubscriberStatus(sub.id);
                            refreshData();
                          }}
                          className="text-editorial-muted hover:text-editorial-dark text-[11px] underline"
                        >
                          {sub.status === 'active' ? 'Mark Unsubscribed' : 'Reactivate'}
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete ${sub.email}?`)) {
                              storage.deleteSubscriber(sub.id);
                              refreshData();
                            }
                          }}
                          className="text-red-600 hover:text-red-800 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="max-w-3xl bg-white border border-editorial-border p-6 md:p-8 rounded-sm shadow-sm space-y-6">
            <div className="border-b border-editorial-border pb-3">
              <h2 className="font-display text-xl text-editorial-dark font-medium">
                Founder, Publication & Monetization Governance
              </h2>
              <p className="text-xs font-sans text-editorial-muted">
                Admin control for founder identity, correspondence routing, Buy Me a Coffee integration, and platform links.
              </p>
            </div>

            <div className="space-y-4 text-xs font-sans">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block uppercase tracking-wider font-semibold text-editorial-dark mb-1">
                    Publication Title
                  </label>
                  <input
                    type="text"
                    value={settings.name}
                    onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                    className="w-full px-3 py-2 bg-parchment-50 border border-editorial-border"
                  />
                </div>

                <div>
                  <label className="block uppercase tracking-wider font-semibold text-editorial-dark mb-1">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={settings.tagline}
                    onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                    className="w-full px-3 py-2 bg-parchment-50 border border-editorial-border"
                  />
                </div>
              </div>

              {/* Founder Governance */}
              <div className="pt-3 border-t border-editorial-border space-y-3">
                <span className="text-[11px] uppercase tracking-widest text-editorial-accent font-semibold block">
                  Founder & Editor-in-Chief Information
                </span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-editorial-dark font-medium mb-1">Founder Full Name</label>
                    <input
                      type="text"
                      value={settings.founderName || 'Indrajit Yadav'}
                      onChange={(e) => setSettings({ ...settings, founderName: e.target.value })}
                      className="w-full px-3 py-2 bg-parchment-50 border border-editorial-border"
                    />
                  </div>
                  <div>
                    <label className="block text-editorial-dark font-medium mb-1">Founder Role</label>
                    <input
                      type="text"
                      value={settings.founderRole || 'Founder & Editor-in-Chief'}
                      onChange={(e) => setSettings({ ...settings, founderRole: e.target.value })}
                      className="w-full px-3 py-2 bg-parchment-50 border border-editorial-border"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-editorial-dark font-medium mb-1">Founder Email</label>
                    <input
                      type="email"
                      value={settings.founderEmail || 'indrajithyadav045@gmail.com'}
                      onChange={(e) => setSettings({ ...settings, founderEmail: e.target.value })}
                      className="w-full px-3 py-2 bg-parchment-50 border border-editorial-border"
                    />
                  </div>
                  <div>
                    <label className="block text-editorial-dark font-medium mb-1">Founder Personal Portfolio URL</label>
                    <input
                      type="url"
                      value={settings.founderPortfolio || 'https://indrajityadav.vercel.app/'}
                      onChange={(e) => setSettings({ ...settings, founderPortfolio: e.target.value })}
                      className="w-full px-3 py-2 font-mono bg-parchment-50 border border-editorial-border"
                    />
                  </div>
                </div>
              </div>

              {/* Contact Inboxes */}
              <div className="pt-3 border-t border-editorial-border space-y-3">
                <span className="text-[11px] uppercase tracking-widest text-editorial-accent font-semibold block">
                  Official Communication Routing Inboxes
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-editorial-muted mb-1">General Enquiries</label>
                    <input
                      type="email"
                      value={settings.generalEnquiriesEmail || 'nexarivo.studio@gmail.com'}
                      onChange={(e) => setSettings({ ...settings, generalEnquiriesEmail: e.target.value })}
                      className="w-full px-2.5 py-1.5 font-mono text-[11px] bg-parchment-50 border border-editorial-border"
                    />
                  </div>
                  <div>
                    <label className="block text-editorial-muted mb-1">Editorial Submissions</label>
                    <input
                      type="email"
                      value={settings.editorialSubmissionsEmail || 'nexarivo.studio@gmail.com'}
                      onChange={(e) => setSettings({ ...settings, editorialSubmissionsEmail: e.target.value })}
                      className="w-full px-2.5 py-1.5 font-mono text-[11px] bg-parchment-50 border border-editorial-border"
                    />
                  </div>
                  <div>
                    <label className="block text-editorial-muted mb-1">Collaborations</label>
                    <input
                      type="email"
                      value={settings.collaborationEmail || 'nexarivo.studio@gmail.com'}
                      onChange={(e) => setSettings({ ...settings, collaborationEmail: e.target.value })}
                      className="w-full px-2.5 py-1.5 font-mono text-[11px] bg-parchment-50 border border-editorial-border"
                    />
                  </div>
                </div>
              </div>

              {/* Social Channels & Buy Me a Coffee */}
              <div className="pt-3 border-t border-editorial-border space-y-3">
                <span className="text-[11px] uppercase tracking-widest text-editorial-accent font-semibold block">
                  Digital Presence & Monetization Links
                </span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-editorial-dark font-medium mb-1">Buy Me a Coffee Direct URL</label>
                    <input
                      type="url"
                      value={settings.buyMeACoffeeUrl || 'https://buymeacoffee.com/indrajit.yadav'}
                      onChange={(e) => setSettings({ ...settings, buyMeACoffeeUrl: e.target.value })}
                      className="w-full px-3 py-2 font-mono bg-parchment-50 border border-editorial-border"
                    />
                  </div>
                  <div>
                    <label className="block text-editorial-dark font-medium mb-1">LinkedIn Profile</label>
                    <input
                      type="url"
                      value={settings.linkedinUrl || 'https://www.linkedin.com/in/indrajit-yadav-m'}
                      onChange={(e) => setSettings({ ...settings, linkedinUrl: e.target.value })}
                      className="w-full px-3 py-2 font-mono bg-parchment-50 border border-editorial-border"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-editorial-dark font-medium mb-1">Instagram Account</label>
                    <input
                      type="text"
                      value={settings.instagramUrl || 'https://instagram.com/indrajit.dir'}
                      onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
                      className="w-full px-3 py-2 font-mono bg-parchment-50 border border-editorial-border"
                    />
                  </div>
                  <div>
                    <label className="block text-editorial-dark font-medium mb-1">GitHub Account</label>
                    <input
                      type="url"
                      value={settings.githubUrl || 'https://github.com/indrajithyadav045-code'}
                      onChange={(e) => setSettings({ ...settings, githubUrl: e.target.value })}
                      className="w-full px-3 py-2 font-mono bg-parchment-50 border border-editorial-border"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-editorial-border">
                <button
                  type="button"
                  onClick={() => {
                    storage.updateSettings(settings);
                    showNotification('Publication settings successfully saved!');
                  }}
                  className="px-6 py-2.5 bg-editorial-dark text-parchment-50 uppercase tracking-wider font-semibold hover:bg-editorial-accent transition-colors"
                >
                  Save Governance Settings
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Reset all demo articles and settings to default?')) {
                      storage.resetToDefaults();
                      refreshData();
                      showNotification('Restored demo articles.');
                    }
                  }}
                  className="text-editorial-muted hover:text-red-700 underline text-xs"
                >
                  Reset Demo Content
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 5. SUPABASE SCHEMA TAB */}
        {activeTab === 'schema' && (
          <div className="bg-white border border-editorial-border p-6 md:p-8 rounded-sm shadow-sm space-y-4">
            <div className="border-b border-editorial-border pb-3">
              <h2 className="font-display text-xl text-editorial-dark font-medium">
                PostgreSQL & Supabase Architecture
              </h2>
              <p className="text-xs font-sans text-editorial-muted">
                Run this SQL script in your Supabase SQL Editor to provision tables, Row Level Security (RLS) policies, and performance indexes.
              </p>
            </div>

            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-sans flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>
                <strong>Zero Configuration Needed for Evaluation:</strong> The application currently operates with high-fidelity local persistence. Connecting Supabase is optional; simply set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in <code>.env</code> when ready to go live.
              </span>
            </div>

            <div className="relative">
              <pre className="p-4 bg-[#1E1E1C] text-parchment-100 rounded-sm font-mono text-xs overflow-x-auto max-h-[500px] leading-relaxed">
                <code>{SUPABASE_SQL_SCHEMA}</code>
              </pre>
            </div>
          </div>
        )}

        {/* 6. NEWSROOM AUTOMATION TAB */}
        {activeTab === 'newsroom' && (
          <NewsroomAutomation
            categories={categories}
            onOpenArticleInEditor={(art) => {
              setEditingArticle(art);
              setActiveTab('editor');
            }}
            onRefreshArticles={refreshData}
            showNotification={showNotification}
          />
        )}

        {/* 7. AI EDITORIAL STUDIO */}
        {activeTab === 'ai_studio' && (
          <AiEditorialStudio
            categories={categories}
            onOpenArticleInEditor={(art) => {
              setEditingArticle(art);
              setActiveTab('editor');
            }}
            onRefreshArticles={refreshData}
            showNotification={showNotification}
          />
        )}

      </div>
    </div>
  );
};

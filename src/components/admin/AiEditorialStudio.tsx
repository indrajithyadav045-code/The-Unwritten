import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, MessageSquare, Newspaper, FileEdit, Settings, 
  History, Send, Play, RefreshCw, CheckCircle2, AlertCircle, 
  Clock, ShieldAlert, ArrowRight, ExternalLink, Trash2, Eye, 
  Check, X, Cpu, BookOpen, Layers
} from 'lucide-react';
import { 
  Article, Category, CategoryId, NewsStory, 
  AutomationSettings, ActivityLogEntry, ChatMessage 
} from '../../types';
import { storage, DEFAULT_AUTOMATION_SETTINGS } from '../../lib/storage';
import { aiApi } from '../../lib/aiApi';
import { MarkdownRenderer } from '../article/MarkdownRenderer';

interface AiEditorialStudioProps {
  categories: Category[];
  onOpenArticleInEditor: (article: Partial<Article>) => void;
  onRefreshArticles: () => Promise<void>;
  showNotification: (msg: string) => void;
}

export const AiEditorialStudio: React.FC<AiEditorialStudioProps> = ({
  categories,
  onOpenArticleInEditor,
  onRefreshArticles,
  showNotification,
}) => {
  // Studio Sub-Tabs: 'chat' | 'generator' | 'news' | 'drafts' | 'settings' | 'logs'
  const [studioTab, setStudioTab] = useState<'generator' | 'chat' | 'news' | 'drafts' | 'settings' | 'logs'>('generator');

  // Generator State
  const [topicInput, setTopicInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('ideas-perspectives');
  const [notesInput, setNotesInput] = useState('');
  const [researchMode, setResearchMode] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedDraft, setGeneratedDraft] = useState<Partial<Article> | null>(null);
  const [generatorModel, setGeneratorModel] = useState('openai/gpt-oss-120b');
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Private Admin Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatTyping, setIsChatTyping] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // News Monitor & Automation State
  const [newsStories, setNewsStories] = useState<NewsStory[]>([]);
  const [automationSettings, setAutomationSettings] = useState<AutomationSettings>(storage.getAutomationSettings());
  const [activityLogs, setActivityLogs] = useState<ActivityLogEntry[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [previewArticle, setPreviewArticle] = useState<Partial<Article> | null>(null);

  useEffect(() => {
    setNewsStories(storage.getNewsStories());
    setAutomationSettings(storage.getAutomationSettings());
    setActivityLogs(storage.getActivityLog());

    const savedChat = storage.getAdminChatHistory();
    if (savedChat && savedChat.length > 0) {
      setChatMessages(savedChat);
    } else {
      setChatMessages([
        {
          id: 'admin-init',
          role: 'assistant',
          content: "Welcome, Editor-in-Chief Indrajit. I am your private AI Editorial Assistant powered by Groq. How shall we expand the archives today? I can outline philosophical treatises, synthesize breaking dispatches, rewrite prose, or critique drafts.",
          timestamp: new Date().toISOString(),
        }
      ]);
    }
  }, []);

  useEffect(() => {
    if (studioTab === 'chat') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, studioTab]);

  // Action: Generate Article
  const handleGenerateArticle = async () => {
    if (!topicInput.trim()) {
      setGenerationError('Please provide an article topic or core thesis.');
      return;
    }

    setIsGenerating(true);
    setGenerationError(null);
    const cat = categories.find(c => c.id === selectedCategory) || categories[0];

    try {
      const result = await aiApi.generateArticle({
        topic: topicInput,
        categoryId: cat.id,
        categoryName: cat.name,
        notes: notesInput,
        researchMode,
        model: generatorModel,
      });

      const newArticle: Partial<Article> = {
        id: `ai-gen-${Date.now()}`,
        slug: result.article.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        title: result.article.title,
        subtitle: result.article.subtitle,
        excerpt: result.article.excerpt,
        content: result.article.content,
        categoryId: cat.id,
        categoryName: cat.name,
        readingTime: result.article.readingTime || 6,
        tags: result.article.tags || ['Editorial', cat.name],
        coverImage: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1600&q=80',
        coverImageCaption: result.article.coverImageSuggestion || 'Curated editorial archive photography',
        coverImageCredit: 'The Unwritten Studio / Unsplash',
        status: 'draft',
        publishedAt: new Date().toISOString(),
        aiGenerated: true,
        seo: {
          metaTitle: result.article.seoTitle || `${result.article.title} — THE UNWRITTEN`,
          metaDescription: result.article.seoDescription || result.article.excerpt,
          keywords: result.article.tags,
        },
      };

      setGeneratedDraft(newArticle);
      storage.logActivity('generate', 'Original Article Synthesized', `Generated "${newArticle.title}" in ${cat.name} via Groq (${generatorModel}).`, 'success', newArticle.slug);
      setActivityLogs(storage.getActivityLog());
      showNotification('Article synthesized successfully! You can now review, edit, or save as draft.');
    } catch (err: unknown) {
      console.error('Article generation error:', err);
      const msg = err instanceof Error ? err.message : 'Article synthesis failed';
      setGenerationError(msg);
      storage.logActivity('error', 'Article Generation Failed', msg, 'error');
      setActivityLogs(storage.getActivityLog());
    } finally {
      setIsGenerating(false);
    }
  };

  // Action: Save Generated Draft to Storage
  const handleSaveDraft = async (publishNow: boolean = false) => {
    if (!generatedDraft || !generatedDraft.title) return;

    const finalStatus: 'published' | 'draft' = publishNow ? 'published' : 'draft';
    const authors = storage.getAuthors();
    const founder = authors.find(a => a.isFounder) || authors[0];

    const toSave: Article = {
      id: generatedDraft.id || `article-${Date.now()}`,
      slug: generatedDraft.slug || `draft-${Date.now()}`,
      title: generatedDraft.title,
      subtitle: generatedDraft.subtitle || '',
      excerpt: generatedDraft.excerpt || '',
      content: generatedDraft.content || '',
      categoryId: (generatedDraft.categoryId as CategoryId) || 'ideas-perspectives',
      categoryName: generatedDraft.categoryName || 'Ideas / Perspectives',
      author: founder,
      readingTime: generatedDraft.readingTime || 5,
      coverImage: generatedDraft.coverImage || 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1600&q=80',
      coverImageCaption: generatedDraft.coverImageCaption,
      coverImageCredit: generatedDraft.coverImageCredit,
      publishedAt: new Date().toISOString(),
      status: finalStatus,
      viewsCount: 0,
      clapsCount: 0,
      tags: generatedDraft.tags || ['Editorial'],
      aiGenerated: true,
      seo: generatedDraft.seo,
    };

    await storage.saveArticle(toSave);
    await onRefreshArticles();

    storage.logActivity(
      publishNow ? 'manual_publish' : 'generate',
      publishNow ? 'Article Published' : 'Draft Saved to Registry',
      `Article "${toSave.title}" saved with status: ${finalStatus}.`,
      'success',
      toSave.slug
    );
    setActivityLogs(storage.getActivityLog());
    showNotification(`Article "${toSave.title}" saved (${finalStatus})!`);
    setGeneratedDraft(null);
  };

  // Action: Send Private Admin Chat Message
  const handleSendAdminChat = async () => {
    const text = chatInput.trim();
    if (!text || isChatTyping) return;

    const userMsg: ChatMessage = {
      id: `admin-usr-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    const next = [...chatMessages, userMsg];
    setChatMessages(next);
    setChatInput('');
    setIsChatTyping(true);

    try {
      const res = await aiApi.sendAdminChat(text, next, generatorModel);
      const assistantMsg: ChatMessage = {
        id: `admin-ast-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        timestamp: res.timestamp,
      };
      const finalChat = [...next, assistantMsg];
      setChatMessages(finalChat);
      storage.saveAdminChatHistory(finalChat);
    } catch (err: unknown) {
      console.error('Admin chat error:', err);
      const errMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: err instanceof Error ? err.message : 'Error connecting to Groq API. Please verify server configuration.',
        timestamp: new Date().toISOString(),
      };
      setChatMessages([...next, errMsg]);
    } finally {
      setIsChatTyping(false);
    }
  };

  // Action: Trigger Automated News Scan
  const handleTriggerNewsScan = async () => {
    setIsScanning(true);
    try {
      const res = await aiApi.triggerNewsScan({
        mode: automationSettings.mode,
        maxArticles: automationSettings.maxArticlesPerRun,
        approvedSources: automationSettings.approvedSources,
        approvedCategories: automationSettings.approvedCategories,
      });

      // Update news stories in storage
      if (res.drafts && res.drafts.length > 0) {
        for (const draftItem of res.drafts) {
          const storyUrl = draftItem.story.link || draftItem.story.url || '';
          const story: NewsStory = {
            id: `story-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            title: draftItem.story.title,
            url: storyUrl,
            source: draftItem.story.source,
            publishedAt: draftItem.story.pubDate,
            categoryId: draftItem.story.categoryId,
            categoryName: draftItem.story.categoryName,
            summary: draftItem.story.title,
            verificationStatus: 'verified',
            status: draftItem.publishingModeApplied === 'published' ? 'published' : 'drafted',
            relevanceScore: draftItem.verification?.confidenceScore || 85,
            discoveredAt: new Date().toISOString(),
          };
          storage.saveNewsStory(story);

          // If draft generated, also save to articles
          if (draftItem.generatedArticle && draftItem.generatedArticle.title) {
            const authors = storage.getAuthors();
            const fullArticle: Article = {
              id: `art-ai-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
              slug: draftItem.generatedArticle.slug || `story-${Date.now()}`,
              title: draftItem.generatedArticle.title,
              subtitle: draftItem.generatedArticle.subtitle || '',
              excerpt: draftItem.generatedArticle.excerpt || '',
              content: draftItem.generatedArticle.content || '',
              categoryId: draftItem.story.categoryId,
              categoryName: draftItem.story.categoryName,
              author: authors.find(a => a.isFounder) || authors[0],
              readingTime: draftItem.generatedArticle.readingTime || 5,
              coverImage: draftItem.generatedArticle.coverImage || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=80',
              publishedAt: new Date().toISOString(),
              status: draftItem.publishingModeApplied,
              viewsCount: 0,
              clapsCount: 0,
              tags: draftItem.generatedArticle.tags || ['Dispatches'],
              aiGenerated: true,
              sourceLinks: [storyUrl],
              sourceName: draftItem.story.source,
            };
            await storage.saveArticle(fullArticle);
          }
        }
      }

      const discoveredCount = res.discoveredCount || res.scannedSourcesCount || 0;
      const processedCount = res.drafts?.length || res.draftsGeneratedCount || 0;

      await onRefreshArticles();
      setNewsStories(storage.getNewsStories());
      storage.logActivity(
        'scan',
        'RSS News Feed Scan Completed',
        `Scanned feeds. Discovered ${discoveredCount} entries, generated ${processedCount} editorial drafts (Mode: ${automationSettings.mode}).`,
        'success'
      );
      setActivityLogs(storage.getActivityLog());
      showNotification(`Scan complete! Processed ${processedCount} stories from trusted feeds.`);
    } catch (err: unknown) {
      console.error('News scan error:', err);
      const msg = err instanceof Error ? err.message : 'Scan failed';
      storage.logActivity('error', 'Feed Scan Failed', msg, 'error');
      setActivityLogs(storage.getActivityLog());
      showNotification(`Scan failed: ${msg}`);
    } finally {
      setIsScanning(false);
    }
  };

  // Save Automation Settings
  const handleSaveAutomationSettings = (newSettings: Partial<AutomationSettings>) => {
    const updated = storage.saveAutomationSettings(newSettings);
    setAutomationSettings(updated);
    storage.logActivity('generate', 'Automation Settings Updated', `Mode: ${updated.mode}, Frequency: ${updated.fetchFrequencyHours}h, Model: ${updated.groqModel}.`, 'info');
    setActivityLogs(storage.getActivityLog());
    showNotification('Automation configuration updated successfully.');
  };

  return (
    <div className="space-y-6">
      {/* Studio Header & Sub-Navigation */}
      <div className="bg-white border border-editorial-border p-6 rounded-sm shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-editorial-border/60 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-[10px] uppercase font-sans font-bold bg-[#171615] text-[#FAF7F2] rounded-sm">
                Executive Studio
              </span>
              <span className="text-xs text-editorial-muted font-sans">•</span>
              <span className="text-xs font-sans text-editorial-accent font-semibold flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5" />
                Groq Ultra-Fast Inference
              </span>
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-medium text-editorial-dark">
              AI Editorial Studio & Automated News Pipeline
            </h2>
            <p className="text-xs font-serif italic text-editorial-muted">
              Autonomous content discovery, philosophical essay generation, and private editorial collaboration for Founder Indrajit Yadav.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleTriggerNewsScan}
              disabled={isScanning}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-editorial-accent text-white text-xs font-sans uppercase tracking-wider font-semibold hover:bg-editorial-dark disabled:opacity-50 transition-colors rounded-sm shadow-sm"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
              <span>{isScanning ? 'Scanning Feeds...' : 'Run News Scan Now'}</span>
            </button>
          </div>
        </div>

        {/* 6 Sub-Tabs */}
        <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto no-scrollbar text-xs font-sans uppercase tracking-wider font-semibold pt-1">
          <button
            onClick={() => setStudioTab('generator')}
            className={`pb-2 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              studioTab === 'generator' ? 'border-editorial-dark text-editorial-dark' : 'border-transparent text-editorial-muted hover:text-editorial-dark'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>B. Article Generator</span>
          </button>

          <button
            onClick={() => setStudioTab('chat')}
            className={`pb-2 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              studioTab === 'chat' ? 'border-editorial-dark text-editorial-dark' : 'border-transparent text-editorial-muted hover:text-editorial-dark'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>A. Private AI Chat</span>
          </button>

          <button
            onClick={() => setStudioTab('news')}
            className={`pb-2 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              studioTab === 'news' ? 'border-editorial-dark text-editorial-dark' : 'border-transparent text-editorial-muted hover:text-editorial-dark'
            }`}
          >
            <Newspaper className="w-3.5 h-3.5" />
            <span>C. News Monitor ({newsStories.length})</span>
          </button>

          <button
            onClick={() => setStudioTab('settings')}
            className={`pb-2 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              studioTab === 'settings' ? 'border-editorial-dark text-editorial-dark' : 'border-transparent text-editorial-muted hover:text-editorial-dark'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>E. Automation Settings</span>
          </button>

          <button
            onClick={() => setStudioTab('logs')}
            className={`pb-2 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              studioTab === 'logs' ? 'border-editorial-dark text-editorial-dark' : 'border-transparent text-editorial-muted hover:text-editorial-dark'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>F. Activity Log ({activityLogs.length})</span>
          </button>
        </div>
      </div>

      {/* SUBMODULE B: ARTICLE GENERATOR */}
      {studioTab === 'generator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form Controls */}
          <div className="lg:col-span-5 bg-white border border-editorial-border p-6 rounded-sm shadow-sm space-y-5">
            <div className="border-b border-editorial-border/60 pb-3">
              <h3 className="font-serif text-lg font-medium text-editorial-dark">
                Essay Generation Engine
              </h3>
              <p className="text-xs font-sans text-editorial-muted">
                Synthesize full-length philosophical and investigative essays in Markdown.
              </p>
            </div>

            {generationError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-sans flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{generationError}</span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1.5">
                  Target Discipline (8 Categories)
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as CategoryId)}
                  className="w-full px-3 py-2 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1.5">
                  Article Topic / Working Thesis
                </label>
                <textarea
                  rows={3}
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  placeholder="e.g. The Cognitive Architecture of Solitary Reading: Why the physical bound page defends human consciousness against infinite algorithmic feeds."
                  className="w-full px-3 py-2 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1.5">
                  Source Material / Research Notes (Optional)
                </label>
                <textarea
                  rows={4}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Paste research summaries, citations, quotes, or historical references to weave into the prose..."
                  className="w-full px-3 py-2 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark font-mono text-[11px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-sans text-editorial-muted mb-1">
                    Groq Model
                  </label>
                  <select
                    value={generatorModel}
                    onChange={(e) => setGeneratorModel(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none"
                  >
                    <option value="openai/gpt-oss-120b">GPT-OSS 120B (High Intellect)</option>
                    <option value="openai/gpt-oss-20b">GPT-OSS 20B (Ultra-Fast)</option>
                    <option value="qwen/qwen3.8-27b">Qwen 3.8 27B</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    id="researchMode"
                    checked={researchMode}
                    onChange={(e) => setResearchMode(e.target.checked)}
                    className="w-4 h-4 text-editorial-accent focus:ring-0 cursor-pointer"
                  />
                  <label htmlFor="researchMode" className="text-xs font-sans text-editorial-dark cursor-pointer font-medium">
                    Philosophical Depth
                  </label>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleGenerateArticle}
                  disabled={isGenerating || !topicInput.trim()}
                  className="w-full py-3 bg-[#171615] text-[#FAF7F2] text-xs uppercase tracking-widest font-sans font-semibold hover:bg-editorial-accent disabled:opacity-50 transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                  <span>{isGenerating ? 'Synthesizing Essay via Groq...' : 'Generate Full Essay'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Preview & Action Area */}
          <div className="lg:col-span-7 bg-white border border-editorial-border p-6 rounded-sm shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-editorial-border/60 pb-3">
              <div>
                <h3 className="font-serif text-lg font-medium text-editorial-dark">
                  Synthesized Output & Review
                </h3>
                <p className="text-xs font-sans text-editorial-muted">
                  Inspect generated Markdown, metadata, and publish or save as draft.
                </p>
              </div>

              {generatedDraft && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleSaveDraft(false)}
                    className="px-3 py-1.5 bg-parchment-200 hover:bg-parchment-300 text-editorial-dark text-xs font-sans font-medium rounded-sm transition-colors"
                  >
                    Save as Draft
                  </button>
                  <button
                    onClick={() => handleSaveDraft(true)}
                    className="px-3 py-1.5 bg-editorial-accent text-white text-xs font-sans font-medium rounded-sm hover:bg-editorial-dark transition-colors"
                  >
                    Publish Now
                  </button>
                  <button
                    onClick={() => onOpenArticleInEditor(generatedDraft)}
                    className="px-3 py-1.5 bg-editorial-dark text-white text-xs font-sans font-medium rounded-sm hover:bg-editorial-accent transition-colors"
                  >
                    Open in CMS Editor
                  </button>
                </div>
              )}
            </div>

            {isGenerating && (
              <div className="py-24 text-center space-y-4">
                <div className="w-12 h-12 rounded-full border-2 border-editorial-accent border-t-transparent animate-spin mx-auto" />
                <div className="space-y-1">
                  <p className="font-serif italic text-base text-editorial-dark">
                    Weaving narrative structure and philosophical cadence...
                  </p>
                  <p className="font-sans text-xs text-editorial-muted">
                    Groq {generatorModel} is crafting an authentic long-form essay with section headings, quotes, and SEO metadata.
                  </p>
                </div>
              </div>
            )}

            {!isGenerating && !generatedDraft && (
              <div className="py-20 text-center space-y-3 bg-parchment-50/50 border border-dashed border-editorial-border/60 rounded-sm p-8">
                <div className="w-10 h-10 rounded-full bg-parchment-200 text-editorial-muted flex items-center justify-center mx-auto">
                  <FileEdit className="w-5 h-5" />
                </div>
                <h4 className="font-serif text-base text-editorial-dark font-medium">
                  No Generated Draft Active
                </h4>
                <p className="font-sans text-xs text-editorial-muted max-w-md mx-auto">
                  Enter an essay topic and target category on the left, or pick a story from the News Monitor to generate an original publication draft.
                </p>
              </div>
            )}

            {!isGenerating && generatedDraft && (
              <div className="space-y-6">
                <div className="p-4 bg-parchment-50 border border-editorial-border rounded-sm space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-sans font-bold text-editorial-accent">
                      {generatedDraft.categoryName}
                    </span>
                    <span className="text-xs text-editorial-muted">•</span>
                    <span className="text-[11px] font-sans text-editorial-muted">
                      ~{generatedDraft.readingTime} min read
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl font-medium text-editorial-dark">
                    {generatedDraft.title}
                  </h2>
                  <p className="font-serif italic text-sm text-editorial-muted">
                    {generatedDraft.subtitle}
                  </p>
                  <p className="font-sans text-xs text-editorial-charcoal leading-relaxed pt-1">
                    <strong>Excerpt:</strong> {generatedDraft.excerpt}
                  </p>
                </div>

                <div className="border border-editorial-border rounded-sm p-6 bg-white max-h-[420px] overflow-y-auto prose prose-stone max-w-none text-xs">
                  <MarkdownRenderer content={generatedDraft.content || ''} />
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {generatedDraft.tags?.map((tag, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-parchment-200 text-editorial-dark text-[10px] font-sans rounded-sm">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBMODULE A: PRIVATE AI CHAT */}
      {studioTab === 'chat' && (
        <div className="bg-white border border-editorial-border rounded-sm shadow-sm overflow-hidden flex flex-col h-[650px]">
          <div className="p-4 bg-parchment-50 border-b border-editorial-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#171615] text-[#FAF7F2] flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-editorial-accent" />
              </div>
              <div>
                <h3 className="font-serif text-sm font-semibold text-editorial-dark">
                  Private Editorial Consultation (Founder / Admin)
                </h3>
                <p className="text-[10px] font-sans text-editorial-muted uppercase tracking-wider">
                  Direct Groq Assistant Interface • Authenticated Session
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  storage.clearAdminChatHistory();
                  setChatMessages([]);
                }}
                className="text-xs font-sans text-editorial-muted hover:text-editorial-dark transition-colors"
              >
                Clear History
              </button>
            </div>
          </div>

          <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-[#FAF7F2]">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] p-4 rounded-sm text-xs sm:text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#171615] text-[#FAF7F2] font-sans'
                      : 'bg-white border border-editorial-border text-editorial-dark font-serif shadow-sm'
                  }`}
                >
                  <div className="prose prose-stone max-w-none text-xs">
                    <MarkdownRenderer content={msg.content} />
                  </div>
                </div>
                <span className="text-[10px] text-editorial-muted px-1 pt-1 font-sans">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}

            {isChatTyping && (
              <div className="flex items-start">
                <div className="p-3 bg-white border border-editorial-border rounded-sm shadow-sm flex items-center gap-2">
                  <span className="text-xs font-serif italic text-editorial-muted">Synthesizing editorial guidance...</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-editorial-accent animate-bounce" />
                </div>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendAdminChat();
            }}
            className="p-3 bg-white border-t border-editorial-border flex items-center gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask for an outline, headline revisions, research synthesis, or critique..."
              className="flex-1 px-4 py-2.5 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark rounded-sm"
            />
            <button
              type="submit"
              disabled={!chatInput.trim() || isChatTyping}
              className="px-4 py-2.5 bg-[#171615] text-[#FAF7F2] hover:bg-editorial-accent disabled:opacity-40 transition-colors rounded-sm text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      )}

      {/* SUBMODULE C: NEWS MONITOR */}
      {studioTab === 'news' && (
        <div className="bg-white border border-editorial-border p-6 rounded-sm shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-editorial-border/60 pb-3">
            <div>
              <h3 className="font-serif text-lg font-medium text-editorial-dark">
                Live Editorial News Monitor
              </h3>
              <p className="text-xs font-sans text-editorial-muted">
                Recently ingested scientific, technological, and cultural dispatches from verified feeds.
              </p>
            </div>

            <button
              onClick={handleTriggerNewsScan}
              disabled={isScanning}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-editorial-dark text-white text-xs font-sans rounded-sm hover:bg-editorial-accent transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
              <span>Scan Feeds Now</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {newsStories.map((story) => (
              <div
                key={story.id}
                className="p-4 bg-parchment-50 border border-editorial-border rounded-sm space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-sans">
                    <span className="uppercase font-bold text-editorial-accent">
                      {story.categoryName}
                    </span>
                    <span className="text-editorial-muted">
                      {story.source}
                    </span>
                  </div>

                  <h4 className="font-serif text-base font-medium text-editorial-dark">
                    {story.title}
                  </h4>

                  <p className="font-sans text-xs text-editorial-muted line-clamp-2">
                    {story.summary}
                  </p>
                </div>

                <div className="pt-2 border-t border-editorial-border/60 flex items-center justify-between text-xs font-sans">
                  <a
                    href={story.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-editorial-muted hover:text-editorial-dark"
                  >
                    <span>Original Source</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <button
                    onClick={() => {
                      setTopicInput(story.title);
                      setSelectedCategory(story.categoryId);
                      setNotesInput(`Original Source: ${story.source} (${story.url})\nSummary: ${story.summary}`);
                      setStudioTab('generator');
                    }}
                    className="inline-flex items-center gap-1 text-editorial-accent hover:underline font-semibold"
                  >
                    <span>Draft Essay</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBMODULE E: AUTOMATION SETTINGS */}
      {studioTab === 'settings' && (
        <div className="bg-white border border-editorial-border p-6 rounded-sm shadow-sm space-y-6">
          <div className="border-b border-editorial-border/60 pb-3">
            <h3 className="font-serif text-lg font-medium text-editorial-dark">
              Automated Publishing & Pipeline Configuration
            </h3>
            <p className="text-xs font-sans text-editorial-muted">
              Configure publication mode, execution frequency, category bounds, and AI model weights.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left: Mode Selection */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-2">
                  Editorial Publishing Mode
                </label>
                
                <div className="space-y-3">
                  <label className={`p-4 border rounded-sm flex items-start gap-3 cursor-pointer transition-colors ${
                    automationSettings.mode === 'approval_required' ? 'border-editorial-dark bg-parchment-100/60' : 'border-editorial-border bg-white'
                  }`}>
                    <input
                      type="radio"
                      name="publishMode"
                      value="approval_required"
                      checked={automationSettings.mode === 'approval_required'}
                      onChange={() => handleSaveAutomationSettings({ mode: 'approval_required' })}
                      className="mt-0.5 text-editorial-accent cursor-pointer"
                    />
                    <div className="space-y-1">
                      <span className="font-serif font-medium text-sm text-editorial-dark block">
                        MODE A — Approval Required (Recommended / Default)
                      </span>
                      <p className="font-sans text-xs text-editorial-muted leading-relaxed">
                        AI discovers stories and generates full essays as drafts. Founder manually reviews, polishes, and approves before publication.
                      </p>
                    </div>
                  </label>

                  <label className={`p-4 border rounded-sm flex items-start gap-3 cursor-pointer transition-colors ${
                    automationSettings.mode === 'auto_publish' ? 'border-editorial-accent bg-parchment-100/60' : 'border-editorial-border bg-white'
                  }`}>
                    <input
                      type="radio"
                      name="publishMode"
                      value="auto_publish"
                      checked={automationSettings.mode === 'auto_publish'}
                      onChange={() => handleSaveAutomationSettings({ mode: 'auto_publish' })}
                      className="mt-0.5 text-editorial-accent cursor-pointer"
                    />
                    <div className="space-y-1">
                      <span className="font-serif font-medium text-sm text-editorial-accent block">
                        MODE B — Configurable Automatic Publishing
                      </span>
                      <p className="font-sans text-xs text-editorial-muted leading-relaxed">
                        Pre-approved categories and trusted feeds with relevance score $\ge 85$ are published autonomously. Disputed claims saved as draft.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1.5">
                  Scan Frequency
                </label>
                <select
                  value={automationSettings.fetchFrequencyHours}
                  onChange={(e) => handleSaveAutomationSettings({ fetchFrequencyHours: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none"
                >
                  <option value={2}>Every 2 Hours</option>
                  <option value={6}>Every 6 Hours (Standard)</option>
                  <option value={12}>Every 12 Hours</option>
                  <option value={24}>Every 24 Hours (Daily Dispatch)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-1.5">
                  Max Articles Synthesized Per Run
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={automationSettings.maxArticlesPerRun}
                  onChange={(e) => handleSaveAutomationSettings({ maxArticlesPerRun: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none"
                />
              </div>
            </div>

            {/* Right: Sources & Categories */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-2">
                  Approved News Feeds
                </label>
                <div className="space-y-1.5 max-h-48 overflow-y-auto p-3 bg-parchment-50 border border-editorial-border rounded-sm">
                  {DEFAULT_AUTOMATION_SETTINGS.approvedSources.map((source, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs font-sans text-editorial-dark">
                      <CheckCircle2 className="w-3.5 h-3.5 text-editorial-accent flex-shrink-0" />
                      <span>{source}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark mb-2">
                  Active Automated Disciplines
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs font-sans">
                  {categories.map((c) => (
                    <div key={c.id} className="p-2 bg-parchment-50 border border-editorial-border rounded-sm flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-editorial-accent" />
                      <span className="truncate">{c.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBMODULE F: ACTIVITY LOG */}
      {studioTab === 'logs' && (
        <div className="bg-white border border-editorial-border p-6 rounded-sm shadow-sm space-y-4">
          <div className="border-b border-editorial-border/60 pb-3 flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg font-medium text-editorial-dark">
                Editorial Pipeline Activity & Audit Log
              </h3>
              <p className="text-xs font-sans text-editorial-muted">
                Immutable trace of automated scans, article generations, errors, and publishing events.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {activityLogs.map((entry) => (
              <div
                key={entry.id}
                className="p-3 bg-parchment-50 border border-editorial-border rounded-sm flex items-start justify-between gap-4 text-xs font-sans"
              >
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`px-1.5 py-0.5 text-[9px] uppercase font-bold rounded-sm ${
                      entry.status === 'success' ? 'bg-emerald-100 text-emerald-800' :
                      entry.status === 'error' ? 'bg-red-100 text-red-800' :
                      'bg-parchment-300 text-editorial-dark'
                    }`}>
                      {entry.action}
                    </span>
                    <strong className="text-editorial-dark">{entry.title}</strong>
                  </div>
                  <p className="text-editorial-muted text-[11px] leading-relaxed">
                    {entry.details}
                  </p>
                </div>

                <div className="text-right text-[10px] text-editorial-muted whitespace-nowrap">
                  {new Date(entry.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

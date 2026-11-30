import React, { useState, useEffect } from 'react';
import { 
  Newspaper, ShieldCheck, Play, RefreshCw, CheckCircle2, 
  AlertTriangle, Clock, ExternalLink, Trash2, Eye, Check, 
  X, Settings, Layers, Plus, Database, Sparkles, AlertCircle,
  FileText, Globe, Radio, Compass, BarChart3, ChevronRight,
  ShieldAlert, BookOpen
} from 'lucide-react';
import { 
  Article, Category, CategoryId, NewsSource, NewsStory, 
  AutomationSettings, ActivityLogEntry 
} from '../../types';
import { storage, DEFAULT_AUTOMATION_SETTINGS } from '../../lib/storage';
import { aiApi, NewsScanResponse } from '../../lib/aiApi';
import { isSupabaseConfigured } from '../../lib/supabase';
import { MarkdownRenderer } from '../article/MarkdownRenderer';

interface NewsroomAutomationProps {
  categories: Category[];
  onOpenArticleInEditor: (article: Partial<Article>) => void;
  onRefreshArticles: () => Promise<void>;
  showNotification: (msg: string) => void;
}

export const NewsroomAutomation: React.FC<NewsroomAutomationProps> = ({
  categories,
  onOpenArticleInEditor,
  onRefreshArticles,
  showNotification,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'queue' | 'sources' | 'desks' | 'settings' | 'logs'>('queue');
  const [sources, setSources] = useState<NewsSource[]>([]);
  const [newsStories, setNewsStories] = useState<NewsStory[]>([]);
  const [discoveredDrafts, setDiscoveredDrafts] = useState<NewsScanResponse['drafts']>([]);
  const [automationSettings, setAutomationSettings] = useState<AutomationSettings>(storage.getAutomationSettings());
  const [activityLogs, setActivityLogs] = useState<ActivityLogEntry[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStatusMessage, setScanStatusMessage] = useState<string | null>(null);
  const [previewArticle, setPreviewArticle] = useState<Partial<Article> | null>(null);
  const [evidenceStory, setEvidenceStory] = useState<any | null>(null);

  // New Source Modal / Form State
  const [isAddingSource, setIsAddingSource] = useState(false);
  const [newSourceName, setNewSourceName] = useState('');
  const [newSourceUrl, setNewSourceUrl] = useState('');
  const [newSourceDesk, setNewSourceDesk] = useState<CategoryId>('india-governance');
  const [newSourceRegion, setNewSourceRegion] = useState('Global');
  const [newSourceTier, setNewSourceTier] = useState<'tier_1' | 'tier_2' | 'official' | 'independent'>('tier_1');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    // 1. Load Sources from API or Local
    try {
      const res = await aiApi.fetchNewsSources();
      if (res && res.sources && res.sources.length > 0) {
        setSources(res.sources.map(s => ({
          id: s.id,
          name: s.name,
          feedUrl: s.feed_url || s.feedUrl,
          desk: s.desk,
          countryOrRegion: s.country_or_region || s.countryOrRegion,
          reliabilityLevel: s.reliability_level || s.reliabilityLevel,
          feedType: s.feed_type || s.feedType,
          enabled: s.enabled !== false,
          lastSuccessfulScan: s.last_successful_scan || s.lastSuccessfulScan,
          lastError: s.last_error || s.lastError,
        })));
      } else {
        setSources(storage.getNewsSources());
      }
    } catch {
      setSources(storage.getNewsSources());
    }

    setNewsStories(storage.getNewsStories());
    setAutomationSettings(storage.getAutomationSettings());
    setActivityLogs(storage.getActivityLog());
  };

  // Trigger Manual Scan
  const handleTriggerScan = async () => {
    setIsScanning(true);
    setScanStatusMessage('Connecting to newsroom feeds and verifying dispatches...');

    try {
      const res = await aiApi.triggerNewsScan({
        mode: automationSettings.mode,
        maxArticles: automationSettings.maxArticlesPerRun,
        approvedSources: automationSettings.approvedSources,
        approvedCategories: automationSettings.approvedCategories,
      });

      if (res.drafts && res.drafts.length > 0) {
        setDiscoveredDrafts(prev => [...res.drafts, ...prev]);
        showNotification(`Newsroom scan complete: ${res.discoveredCount} stories evaluated, ${res.drafts.length} verified drafts prepared.`);
        storage.logActivity(
          'scan',
          `Manual Scan: ${res.discoveredCount} evaluated, ${res.drafts.length} synthesized`,
          `Desks: ${automationSettings.approvedCategories.join(', ')}`,
          'success'
        );
      } else {
        showNotification(res.discoveredCount === 0 ? 'No new dispatches discovered in this cycle.' : 'Scan evaluated sources; no high-confidence stories met editorial threshold.');
      }

      await loadData();
      await onRefreshArticles();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Scan failed';
      showNotification(`Scan failure: ${msg}`);
      storage.logActivity('error', 'Manual Scan Failed', msg, 'error');
    } finally {
      setIsScanning(false);
      setScanStatusMessage(null);
    }
  };

  // Approve and Publish directly
  const handleApproveAndPublish = async (draft: any) => {
    try {
      const article = draft.generatedArticle;
      await aiApi.publishArticle({
        article: {
          ...article,
          status: 'published',
        },
        approverName: 'Indrajit Yadav (Editor-in-Chief)',
      });

      // Save locally as well
      await storage.saveArticle({
        ...article,
        status: 'published',
      });

      // Remove from discovered drafts list
      setDiscoveredDrafts(prev => prev.filter(d => d.generatedArticle.id !== article.id && d.story.title !== draft.story.title));
      await onRefreshArticles();
      showNotification(`"${article.title}" published successfully to THE UNWRITTEN.`);
      setPreviewArticle(null);
      setEvidenceStory(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Publish failed';
      showNotification(`Publish failed: ${msg}`);
    }
  };

  // Reject Draft
  const handleRejectDraft = (draft: any) => {
    setDiscoveredDrafts(prev => prev.filter(d => d.generatedArticle.id !== draft.generatedArticle.id && d.story.title !== draft.story.title));
    showNotification(`Draft "${draft.story.title}" rejected and archived.`);
    storage.logActivity(
      'reject',
      `Rejected Story: "${draft.story.title.slice(0, 60)}"`,
      `Source: ${draft.story.source}`,
      'info'
    );
  };

  // Toggle Source Enabled
  const handleToggleSource = async (source: NewsSource) => {
    const updated = { ...source, enabled: !source.enabled };
    try {
      await aiApi.saveNewsSource(updated);
      setSources(prev => prev.map(s => s.id === source.id ? updated : s));
      storage.saveNewsSource(updated);
      showNotification(`Source "${source.name}" ${updated.enabled ? 'enabled' : 'disabled'}.`);
    } catch {
      storage.saveNewsSource(updated);
      setSources(prev => prev.map(s => s.id === source.id ? updated : s));
    }
  };

  // Add Source
  const handleAddSource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSourceName.trim() || !newSourceUrl.trim()) return;

    const newSource: NewsSource = {
      id: `src-${Date.now().toString(36)}`,
      name: newSourceName.trim(),
      feedUrl: newSourceUrl.trim(),
      desk: newSourceDesk,
      countryOrRegion: newSourceRegion.trim() || 'Global',
      reliabilityLevel: newSourceTier,
      feedType: 'rss',
      enabled: true,
      createdAt: new Date().toISOString(),
    };

    try {
      await aiApi.saveNewsSource(newSource);
      setSources(prev => [...prev, newSource]);
      storage.saveNewsSource(newSource);
      showNotification(`Source "${newSource.name}" added to newsroom registry.`);
      setIsAddingSource(false);
      setNewSourceName('');
      setNewSourceUrl('');
    } catch (err: unknown) {
      showNotification('Failed to add news source.');
    }
  };

  // Delete Source
  const handleDeleteSource = async (id: string, name: string) => {
    if (!window.confirm(`Are you certain you wish to remove "${name}" from the newsroom registry?`)) return;
    try {
      await aiApi.deleteNewsSource(id);
      setSources(prev => prev.filter(s => s.id !== id));
      storage.deleteNewsSource(id);
      showNotification(`Source "${name}" removed.`);
    } catch {
      storage.deleteNewsSource(id);
      setSources(prev => prev.filter(s => s.id !== id));
    }
  };

  // Save Settings
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    storage.saveAutomationSettings(automationSettings);
    showNotification('Newsroom automation settings saved.');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Publication Philosophy & Safety Gates */}
      <div className="bg-[#171615] text-[#FCFAF7] p-6 rounded-sm border border-editorial-border shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-sans font-bold tracking-widest px-2 py-0.5 bg-editorial-accent text-white rounded-sm">
              Newsroom Automation V2.0
            </span>
            <span className="text-editorial-muted text-xs">•</span>
            <span className="text-xs text-parchment-300 font-sans">
              Autonomous Wire Ingestion & Source Verification
            </span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
            Editorial Newsroom & Verification Command
          </h2>
          <p className="text-xs font-serif text-parchment-300 leading-relaxed">
            Ingests verified feeds across National, Global, Diplomatic, Economic, and Scientific desks. Dispatches undergo cross-corroboration, strict factual separation, and mandatory human safety checks before publication.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={handleTriggerScan}
            disabled={isScanning}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-editorial-accent hover:bg-white hover:text-editorial-dark text-white font-sans text-xs uppercase tracking-wider font-semibold transition-colors rounded-sm shadow-sm disabled:opacity-50"
          >
            {isScanning ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Verifying Wire Dispatches...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Trigger Newsroom Scan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Supabase Status Alert */}
      {!isSupabaseConfigured && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-sm flex items-start gap-3 text-amber-900 text-xs font-sans">
          <Database className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
          <div className="space-y-1">
            <p className="font-semibold">Supabase Production Persistence Notice</p>
            <p className="text-amber-800 leading-relaxed">
              Supabase credentials (<code className="bg-amber-100 px-1 py-0.5 rounded">VITE_SUPABASE_URL</code> and <code className="bg-amber-100 px-1 py-0.5 rounded">VITE_SUPABASE_ANON_KEY</code>) are not active in this session. The newsroom pipeline is currently running with high-speed local session persistence. To enable cloud PostgreSQL persistence and automated background crons, run the additive migration in <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">supabase/migrations/20261130_newsroom_automation.sql</code> in your Supabase SQL editor.
            </p>
          </div>
        </div>
      )}

      {/* Overview Stat Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-4 border border-editorial-border rounded-sm shadow-sm">
          <p className="text-[10px] uppercase font-sans tracking-wider text-editorial-muted">Active Desks</p>
          <p className="font-display text-2xl font-bold text-editorial-dark mt-1">{categories.length}</p>
          <p className="text-[10px] text-editorial-accent font-sans mt-0.5">12 Total Categories</p>
        </div>

        <div className="bg-white p-4 border border-editorial-border rounded-sm shadow-sm">
          <p className="text-[10px] uppercase font-sans tracking-wider text-editorial-muted">Monitored Sources</p>
          <p className="font-display text-2xl font-bold text-editorial-dark mt-1">
            {sources.filter(s => s.enabled).length}
          </p>
          <p className="text-[10px] text-editorial-muted font-sans mt-0.5">Tier-1 & Official Feeds</p>
        </div>

        <div className="bg-white p-4 border border-editorial-border rounded-sm shadow-sm">
          <p className="text-[10px] uppercase font-sans tracking-wider text-editorial-muted">Pending Review</p>
          <p className="font-display text-2xl font-bold text-amber-600 mt-1">
            {discoveredDrafts.length}
          </p>
          <p className="text-[10px] text-editorial-muted font-sans mt-0.5">Awaiting Human Editor</p>
        </div>

        <div className="bg-white p-4 border border-editorial-border rounded-sm shadow-sm">
          <p className="text-[10px] uppercase font-sans tracking-wider text-editorial-muted">Mode Gate</p>
          <p className="font-display text-base font-bold text-editorial-dark mt-2 truncate">
            {automationSettings.mode === 'approval_required' ? 'Review Required' : 'Autonomous'}
          </p>
          <p className="text-[10px] text-emerald-700 font-sans mt-0.5">Editorial Gate Active</p>
        </div>

        <div className="bg-white p-4 border border-editorial-border rounded-sm shadow-sm">
          <p className="text-[10px] uppercase font-sans tracking-wider text-editorial-muted">Intelligence Model</p>
          <p className="font-display text-base font-bold text-editorial-dark mt-2 truncate">
            {automationSettings.groqModel.split('/')[1] || 'GPT-OSS 120B'}
          </p>
          <p className="text-[10px] text-editorial-muted font-sans mt-0.5">Server Groq Engine</p>
        </div>

        <div className="bg-white p-4 border border-editorial-border rounded-sm shadow-sm">
          <p className="text-[10px] uppercase font-sans tracking-wider text-editorial-muted">Scan Cadence</p>
          <p className="font-display text-2xl font-bold text-editorial-dark mt-1">
            {automationSettings.fetchFrequencyHours}h
          </p>
          <p className="text-[10px] text-editorial-muted font-sans mt-0.5">Vercel Cron Interval</p>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-editorial-border pb-2 text-xs font-sans uppercase tracking-wider font-semibold">
        <button
          onClick={() => setActiveSubTab('queue')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm transition-colors ${
            activeSubTab === 'queue' ? 'bg-editorial-dark text-white' : 'text-editorial-muted hover:text-editorial-dark hover:bg-parchment-200'
          }`}
        >
          <Newspaper className="w-3.5 h-3.5" />
          <span>Review Queue ({discoveredDrafts.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('sources')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm transition-colors ${
            activeSubTab === 'sources' ? 'bg-editorial-dark text-white' : 'text-editorial-muted hover:text-editorial-dark hover:bg-parchment-200'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Source Feeds ({sources.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('desks')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm transition-colors ${
            activeSubTab === 'desks' ? 'bg-editorial-dark text-white' : 'text-editorial-muted hover:text-editorial-dark hover:bg-parchment-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Editorial Desks (12)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('settings')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm transition-colors ${
            activeSubTab === 'settings' ? 'bg-editorial-dark text-white' : 'text-editorial-muted hover:text-editorial-dark hover:bg-parchment-200'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Safety Gates & Crons</span>
        </button>

        <button
          onClick={() => setActiveSubTab('logs')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm transition-colors ${
            activeSubTab === 'logs' ? 'bg-editorial-dark text-white' : 'text-editorial-muted hover:text-editorial-dark hover:bg-parchment-200'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Activity Audit</span>
        </button>
      </div>

      {/* TAB 1: REVIEW QUEUE */}
      {activeSubTab === 'queue' && (
        <div className="space-y-4">
          {discoveredDrafts.length === 0 ? (
            <div className="bg-white border border-editorial-border p-12 text-center rounded-sm space-y-3">
              <div className="w-12 h-12 rounded-full bg-parchment-200 text-editorial-dark flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6 text-editorial-accent" />
              </div>
              <h3 className="font-display text-lg font-bold text-editorial-dark">Review Queue is Clear</h3>
              <p className="text-xs font-serif text-editorial-muted max-w-md mx-auto leading-relaxed">
                No unapproved newsroom drafts are currently pending. Click "Trigger Newsroom Scan" above to discover and synthesize the latest dispatches across all verified wire services.
              </p>
              <button
                onClick={handleTriggerScan}
                disabled={isScanning}
                className="inline-flex items-center gap-2 px-4 py-2 bg-editorial-dark text-white text-xs font-sans uppercase tracking-wider font-medium hover:bg-editorial-accent transition-colors rounded-sm"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
                <span>Scan Dispatches Now</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {discoveredDrafts.map((draft, idx) => {
                const article = draft.generatedArticle;
                const verification = draft.verification;
                const hasSensitiveTopics = verification.sensitiveTopicsDetected && verification.sensitiveTopicsDetected.length > 0;

                return (
                  <div key={idx} className="bg-white border border-editorial-border p-6 rounded-sm shadow-sm space-y-4">
                    {/* Header: Source, Desk, Verification Badge */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-editorial-border/60 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-sans font-bold tracking-wider px-2 py-0.5 bg-editorial-dark text-white rounded-sm">
                          {verification.categoryName}
                        </span>
                        <span className="text-xs text-editorial-muted">•</span>
                        <span className="text-xs font-serif font-medium text-editorial-dark">
                          {draft.story.source}
                        </span>
                        <a
                          href={draft.story.link || draft.story.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-editorial-accent hover:underline flex items-center gap-1 text-[11px] font-sans ml-1"
                        >
                          <span>Original Dispatch</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] uppercase font-sans font-bold tracking-wider px-2 py-0.5 rounded-sm flex items-center gap-1 ${
                          verification.verificationStatus === 'corroborated' 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          <ShieldCheck className="w-3 h-3" />
                          <span>{verification.verificationStatus.replace('_', ' ')} ({verification.confidenceScore}% conf)</span>
                        </span>

                        {hasSensitiveTopics && (
                          <span className="text-[10px] uppercase font-sans font-bold tracking-wider px-2 py-0.5 bg-rose-100 text-rose-800 rounded-sm flex items-center gap-1" title="Requires mandatory human editor approval">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Mandatory Human Approval</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Content Excerpt & Headline */}
                    <div className="space-y-1.5">
                      <h3 className="font-display text-lg sm:text-xl font-bold text-editorial-dark leading-snug">
                        {article.title}
                      </h3>
                      {article.subtitle && (
                        <p className="font-serif italic text-xs text-editorial-accent">
                          {article.subtitle}
                        </p>
                      )}
                      <p className="text-xs font-serif text-editorial-muted leading-relaxed line-clamp-3">
                        {article.excerpt}
                      </p>
                    </div>

                    {/* Factual Evidence Accordion Summary */}
                    <div className="bg-parchment-100/70 p-3 rounded-sm border border-editorial-border/60 text-xs font-sans space-y-1.5">
                      <p className="font-semibold text-[11px] uppercase tracking-wider text-editorial-dark flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5 text-editorial-accent" />
                        <span>Source Fact Corroboration:</span>
                      </p>
                      <ul className="list-disc list-inside space-y-0.5 text-editorial-dark/90 text-[11px] font-serif">
                        {verification.confirmedFacts?.slice(0, 3).map((f: string, i: number) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                      <p className="text-[10px] text-editorial-muted italic">
                        Editorial Angle: {verification.editorialAngle}
                      </p>
                    </div>

                    {/* Actions Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setPreviewArticle(article);
                            setEvidenceStory(draft);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-parchment-200 text-editorial-dark text-xs font-sans uppercase tracking-wider font-medium hover:bg-parchment-300 transition-colors rounded-sm"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect Evidence & Preview</span>
                        </button>

                        <button
                          onClick={() => onOpenArticleInEditor(article)}
                          className="flex items-center gap-1.5 px-3 py-1.5 border border-editorial-border text-editorial-dark text-xs font-sans uppercase tracking-wider font-medium hover:bg-white transition-colors rounded-sm"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Refine in Full Editor</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleRejectDraft(draft)}
                          className="flex items-center gap-1 px-3 py-1.5 text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 text-xs font-sans uppercase tracking-wider font-medium transition-colors rounded-sm"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>

                        <button
                          onClick={() => handleApproveAndPublish(draft)}
                          className="flex items-center gap-1.5 px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-sans uppercase tracking-wider font-bold transition-colors rounded-sm shadow-sm"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve & Publish</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SOURCE MANAGEMENT */}
      {activeSubTab === 'sources' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-editorial-dark">Approved News Source Registry</h3>
              <p className="text-xs font-serif text-editorial-muted">
                Configured RSS 2.0, Atom, and official wire endpoints actively surveyed by the newsroom engine.
              </p>
            </div>
            <button
              onClick={() => setIsAddingSource(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-editorial-accent text-white text-xs font-sans uppercase tracking-wider font-medium hover:bg-editorial-dark transition-colors rounded-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Custom Feed</span>
            </button>
          </div>

          {/* Add Source Modal / Inline Form */}
          {isAddingSource && (
            <form onSubmit={handleAddSource} className="bg-white border border-editorial-accent p-5 rounded-sm shadow-md space-y-4">
              <div className="flex items-center justify-between border-b border-editorial-border pb-2">
                <span className="font-display font-bold text-sm text-editorial-dark">Register New News Wire Feed</span>
                <button type="button" onClick={() => setIsAddingSource(false)} className="text-editorial-muted hover:text-editorial-dark">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                <div>
                  <label className="block font-semibold mb-1">Source Name</label>
                  <input
                    type="text"
                    required
                    value={newSourceName}
                    onChange={e => setNewSourceName(e.target.value)}
                    placeholder="e.g. Press Trust of India (PTI)"
                    className="w-full p-2 border border-editorial-border rounded-sm bg-parchment-50"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Feed URL (RSS / Atom XML)</label>
                  <input
                    type="url"
                    required
                    value={newSourceUrl}
                    onChange={e => setNewSourceUrl(e.target.value)}
                    placeholder="https://example.com/rss.xml"
                    className="w-full p-2 border border-editorial-border rounded-sm bg-parchment-50"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Assigned Editorial Desk</label>
                  <select
                    value={newSourceDesk}
                    onChange={e => setNewSourceDesk(e.target.value as CategoryId)}
                    className="w-full p-2 border border-editorial-border rounded-sm bg-parchment-50"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Region / Jurisdiction</label>
                  <input
                    type="text"
                    value={newSourceRegion}
                    onChange={e => setNewSourceRegion(e.target.value)}
                    placeholder="India, Europe, Global"
                    className="w-full p-2 border border-editorial-border rounded-sm bg-parchment-50"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Reliability Level</label>
                  <select
                    value={newSourceTier}
                    onChange={e => setNewSourceTier(e.target.value as any)}
                    className="w-full p-2 border border-editorial-border rounded-sm bg-parchment-50"
                  >
                    <option value="tier_1">Tier-1 Established Press (Reuters, BBC, The Hindu)</option>
                    <option value="official">Official Government / Institutional (PIB, NASA, arXiv)</option>
                    <option value="tier_2">Tier-2 Analytical Journal (LitHub, Tech Review)</option>
                    <option value="independent">Independent Specialist Wire</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-editorial-border">
                <button
                  type="button"
                  onClick={() => setIsAddingSource(false)}
                  className="px-3 py-1.5 text-editorial-muted text-xs font-sans uppercase font-medium hover:text-editorial-dark"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-editorial-accent text-white text-xs font-sans uppercase font-bold hover:bg-editorial-dark transition-colors rounded-sm"
                >
                  Save Source
                </button>
              </div>
            </form>
          )}

          {/* Sources Table */}
          <div className="bg-white border border-editorial-border rounded-sm overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans border-collapse">
                <thead>
                  <tr className="bg-parchment-200/80 border-b border-editorial-border text-[11px] uppercase tracking-wider text-editorial-dark font-semibold">
                    <th className="p-3">Source Name</th>
                    <th className="p-3">Target Desk</th>
                    <th className="p-3">Region</th>
                    <th className="p-3">Reliability Tier</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-editorial-border">
                  {sources.map(source => (
                    <tr key={source.id} className="hover:bg-parchment-50/70 transition-colors">
                      <td className="p-3">
                        <div className="font-medium text-editorial-dark">{source.name}</div>
                        <a
                          href={source.feedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] font-mono text-editorial-accent hover:underline flex items-center gap-1 mt-0.5"
                        >
                          <span className="truncate max-w-xs">{source.feedUrl}</span>
                          <ExternalLink className="w-2.5 h-2.5 flex-shrink-0" />
                        </a>
                      </td>

                      <td className="p-3">
                        <span className="px-2 py-0.5 text-[10px] uppercase font-medium bg-parchment-200 text-editorial-dark rounded-sm">
                          {categories.find(c => c.id === source.desk)?.name || source.desk}
                        </span>
                      </td>

                      <td className="p-3 text-editorial-muted">{source.countryOrRegion}</td>

                      <td className="p-3">
                        <span className={`px-2 py-0.5 text-[10px] uppercase font-bold rounded-sm ${
                          source.reliabilityLevel === 'official'
                            ? 'bg-purple-100 text-purple-900'
                            : source.reliabilityLevel === 'tier_1'
                            ? 'bg-blue-100 text-blue-900'
                            : 'bg-amber-100 text-amber-900'
                        }`}>
                          {source.reliabilityLevel}
                        </span>
                      </td>

                      <td className="p-3">
                        <button
                          onClick={() => handleToggleSource(source)}
                          className={`px-2.5 py-0.5 text-[10px] uppercase font-bold rounded-sm transition-colors ${
                            source.enabled
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                          }`}
                        >
                          {source.enabled ? 'Active' : 'Disabled'}
                        </button>
                      </td>

                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleDeleteSource(source.id, source.name)}
                          className="text-editorial-muted hover:text-rose-600 transition-colors p-1"
                          title="Remove Source"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: EDITORIAL DESKS OVERVIEW */}
      {activeSubTab === 'desks' && (
        <div className="space-y-4">
          <div>
            <h3 className="font-display text-base font-bold text-editorial-dark">Active Editorial Desks</h3>
            <p className="text-xs font-serif text-editorial-muted">
              THE UNWRITTEN covers 12 distinct intellectual disciplines. Desks are configured with strict verification standards.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map(cat => {
              const deskSources = sources.filter(s => s.desk === cat.id);
              const isNewsDesk = ['india-governance', 'world-diplomacy', 'business-economy', 'sports'].includes(cat.id);

              return (
                <div key={cat.id} className="bg-white border border-editorial-border p-4 rounded-sm shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-sans font-bold tracking-wider text-editorial-accent">
                      {isNewsDesk ? 'Newsroom Desk' : 'Essay Archive'}
                    </span>
                    <span className="text-[10px] text-editorial-muted font-mono">{deskSources.length} feeds</span>
                  </div>

                  <h4 className="font-display text-base font-bold text-editorial-dark">
                    {cat.name}
                  </h4>
                  <p className="text-xs font-serif text-editorial-muted line-clamp-2">
                    {cat.description}
                  </p>

                  <div className="pt-2 border-t border-editorial-border flex items-center justify-between text-xs font-sans">
                    <span className="text-editorial-dark font-medium text-[11px]">Feeds Configured:</span>
                    <span className="font-semibold text-editorial-accent">{deskSources.length}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: SETTINGS & CRONS */}
      {activeSubTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="bg-white border border-editorial-border p-6 rounded-sm shadow-sm space-y-6">
          <div className="border-b border-editorial-border pb-3">
            <h3 className="font-display text-lg font-bold text-editorial-dark">Editorial Safety Gates & Autonomous Crons</h3>
            <p className="text-xs font-serif text-editorial-muted">
              Configure strict verification thresholds, model synthesis selection, and background scheduling.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-sans">
            <div className="space-y-2">
              <label className="block font-semibold text-editorial-dark">Publishing Mode Gate</label>
              <select
                value={automationSettings.mode}
                onChange={e => setAutomationSettings({ ...automationSettings, mode: e.target.value as any })}
                className="w-full p-2.5 border border-editorial-border rounded-sm bg-parchment-50 font-medium"
              >
                <option value="approval_required">Approval Required (Mandatory Human Review - Recommended)</option>
                <option value="auto_publish">Autonomous Publishing (Low-Risk Desks Only, Zero Sensitive Flags)</option>
              </select>
              <p className="text-[11px] text-editorial-muted italic">
                {automationSettings.mode === 'approval_required'
                  ? 'All dispatches remain in the review queue until explicitly approved by an editor.'
                  : 'Eligible dispatches in approved low-risk desks without sensitive flags can auto-publish if confidence >= 85.'}
              </p>
            </div>

            <div className="space-y-2">
              <label className="block font-semibold text-editorial-dark">Groq Language Model</label>
              <select
                value={automationSettings.groqModel}
                onChange={e => setAutomationSettings({ ...automationSettings, groqModel: e.target.value })}
                className="w-full p-2.5 border border-editorial-border rounded-sm bg-parchment-50 font-medium"
              >
                <option value="openai/gpt-oss-120b">GPT-OSS 120B (High Intellect & Verification Rigor)</option>
                <option value="openai/gpt-oss-20b">GPT-OSS 20B (Fast Synthesis)</option>
              </select>
              <p className="text-[11px] text-editorial-muted italic">
                Evaluated securely on server via GROQ_API_KEY. Never exposed to browser.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block font-semibold text-editorial-dark">Scan Frequency (Cron Hours)</label>
              <input
                type="number"
                min="1"
                max="24"
                value={automationSettings.fetchFrequencyHours}
                onChange={e => setAutomationSettings({ ...automationSettings, fetchFrequencyHours: parseInt(e.target.value) || 4 })}
                className="w-full p-2.5 border border-editorial-border rounded-sm bg-parchment-50 font-medium"
              />
              <p className="text-[11px] text-editorial-muted italic">
                Synchronized with Vercel Cron schedule in <code className="font-mono bg-parchment-200 px-1">vercel.json</code>.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block font-semibold text-editorial-dark">Max Articles Evaluated Per Scan Cycle</label>
              <input
                type="number"
                min="1"
                max="5"
                value={automationSettings.maxArticlesPerRun}
                onChange={e => setAutomationSettings({ ...automationSettings, maxArticlesPerRun: parseInt(e.target.value) || 3 })}
                className="w-full p-2.5 border border-editorial-border rounded-sm bg-parchment-50 font-medium"
              />
              <p className="text-[11px] text-editorial-muted italic">
                Prevents workload spikes and respects Groq API rate limits.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-editorial-border flex items-center justify-end">
            <button
              type="submit"
              className="px-6 py-2 bg-editorial-accent text-white font-sans text-xs uppercase tracking-wider font-bold hover:bg-editorial-dark transition-colors rounded-sm shadow-sm"
            >
              Save Configuration
            </button>
          </div>
        </form>
      )}

      {/* TAB 5: ACTIVITY AUDIT LOG */}
      {activeSubTab === 'logs' && (
        <div className="bg-white border border-editorial-border rounded-sm overflow-hidden shadow-sm">
          <div className="p-4 bg-parchment-100 border-b border-editorial-border flex items-center justify-between">
            <span className="font-display font-bold text-xs uppercase tracking-wider text-editorial-dark">
              Editorial Pipeline Activity Audit
            </span>
            <span className="text-[10px] text-editorial-muted font-mono">{activityLogs.length} events logged</span>
          </div>

          {activityLogs.length === 0 ? (
            <div className="p-8 text-center text-editorial-muted text-xs font-serif">
              No recent newsroom activity recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-editorial-border">
              {activityLogs.slice(0, 25).map(log => (
                <div key={log.id} className="p-3.5 hover:bg-parchment-50/60 transition-colors flex items-start gap-3 text-xs font-sans">
                  <span className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                    log.status === 'success' ? 'bg-emerald-500' : log.status === 'warning' ? 'bg-amber-500' : 'bg-rose-500'
                  }`} />
                  <div className="flex-1 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-editorial-dark">{log.title}</span>
                      <span className="text-[10px] text-editorial-muted font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-xs font-serif text-editorial-muted">{log.details}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* FULL ARTICLE PREVIEW & EVIDENCE MODAL */}
      {previewArticle && evidenceStory && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-4xl w-full max-h-[90vh] rounded-sm border border-editorial-border shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="bg-editorial-dark text-white p-4 flex items-center justify-between border-b border-editorial-dark">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-sans font-bold tracking-wider px-2 py-0.5 bg-editorial-accent text-white rounded-sm">
                  Inspection Preview
                </span>
                <span className="text-xs text-parchment-300 font-sans">
                  {evidenceStory.story?.source} Dispatch
                </span>
              </div>
              <button
                onClick={() => {
                  setPreviewArticle(null);
                  setEvidenceStory(null);
                }}
                className="text-parchment-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Evidence Panel */}
              <div className="bg-parchment-100 p-4 rounded-sm border border-editorial-border space-y-2">
                <p className="text-[11px] uppercase font-sans font-bold text-editorial-dark tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>Verification Evidence & Fact Grounding:</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                  <div>
                    <span className="font-semibold text-editorial-dark block mb-1">Confirmed Facts:</span>
                    <ul className="list-disc list-inside space-y-0.5 text-editorial-dark/90 font-serif">
                      {evidenceStory.verification?.confirmedFacts?.map((f: string, i: number) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <span className="font-semibold text-editorial-dark block mb-1">Source Wire Link:</span>
                    <a
                      href={evidenceStory.story?.link || evidenceStory.story?.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-editorial-accent hover:underline flex items-center gap-1 font-mono text-[11px]"
                    >
                      <span>{evidenceStory.story?.link || evidenceStory.story?.url}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <span className="block text-[10px] text-editorial-muted mt-1">
                      Published: {new Date(evidenceStory.story?.pubDate || '').toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Formatted Article Preview */}
              <div className="space-y-4">
                <div className="border-b border-editorial-border pb-3 space-y-1">
                  <span className="text-[10px] uppercase font-sans tracking-widest text-editorial-accent font-semibold">
                    {previewArticle.categoryName}
                  </span>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-editorial-dark">
                    {previewArticle.title}
                  </h1>
                  {previewArticle.subtitle && (
                    <p className="font-serif italic text-sm text-editorial-muted">
                      {previewArticle.subtitle}
                    </p>
                  )}
                </div>

                <div className="prose prose-stone max-w-none font-serif text-sm leading-relaxed">
                  <MarkdownRenderer content={previewArticle.content || ''} />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-parchment-100 border-t border-editorial-border flex items-center justify-between gap-3">
              <button
                onClick={() => {
                  setPreviewArticle(null);
                  setEvidenceStory(null);
                }}
                className="px-4 py-2 text-editorial-muted text-xs font-sans uppercase font-medium hover:text-editorial-dark"
              >
                Close Preview
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    onOpenArticleInEditor(previewArticle);
                    setPreviewArticle(null);
                    setEvidenceStory(null);
                  }}
                  className="px-4 py-2 bg-parchment-200 text-editorial-dark text-xs font-sans uppercase tracking-wider font-semibold hover:bg-parchment-300 transition-colors rounded-sm"
                >
                  Edit in Markdown Studio
                </button>

                <button
                  onClick={() => handleApproveAndPublish(evidenceStory)}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-sans uppercase tracking-wider font-bold transition-colors rounded-sm shadow-sm"
                >
                  Approve & Publish Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

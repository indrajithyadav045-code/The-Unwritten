import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Clock, Calendar, Bookmark, Heart, ArrowLeft, ArrowRight, Share2, Coffee, Check, ChevronLeft, ChevronRight, ShieldCheck, ExternalLink } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Article } from '../types';
import { storage } from '../lib/storage';
import { formatDate } from '../lib/utils';
import { SeoHead } from '../components/common/SeoHead';
import { ShareButton } from '../components/common/ShareButton';
import { TableOfContents } from '../components/article/TableOfContents';
import { ReaderControls } from '../components/article/ReaderControls';
import { AuthorCard } from '../components/article/AuthorCard';
import { MarkdownRenderer } from '../components/article/MarkdownRenderer';
import { ArticleCard } from '../components/common/ArticleCard';
import { BuyMeACoffeeModal } from '../components/common/BuyMeACoffeeModal';

export const ArticleDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [article, setArticle] = useState<Article | null>(null);
  const [allArticles, setAllArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [claps, setClaps] = useState(0);
  const [hasClapped, setHasClapped] = useState(false);
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');
  const [readingTheme, setReadingTheme] = useState<'parchment' | 'pure-white' | 'charcoal'>('parchment');
  const [isCoffeeOpen, setIsCoffeeOpen] = useState(false);

  useEffect(() => {
    async function loadArticle() {
      if (!slug) return;
      setLoading(true);
      const found = await storage.getArticleBySlug(slug);
      const all = await storage.getPublishedArticles();
      setAllArticles(all);

      if (found) {
        setArticle(found);
        setClaps(found.clapsCount || 0);
        setIsBookmarked(storage.getBookmarks().includes(found.id));
        // Increment read count
        storage.incrementViews(found.slug);
      }
      setLoading(false);
    }
    loadArticle();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <p className="font-serif italic text-lg text-editorial-muted">Retrieving manuscript...</p>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl text-editorial-dark font-medium">Article Not Found</h1>
        <p className="text-sm font-sans text-editorial-muted">
          The essay you requested may have been archived, moved, or is currently undergoing peer revision.
        </p>
        <Link
          to="/articles"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-editorial-dark text-parchment-50 text-xs font-sans uppercase tracking-wider hover:bg-editorial-accent transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Return to Archives
        </Link>
      </div>
    );
  }

  // Prev / Next article
  const currentIndex = allArticles.findIndex(a => a.id === article.id);
  const prevArticle = currentIndex > 0 ? allArticles[currentIndex - 1] : null;
  const nextArticle = currentIndex >= 0 && currentIndex < allArticles.length - 1 ? allArticles[currentIndex + 1] : null;

  // Related articles in same category
  const relatedArticles = allArticles
    .filter(a => a.id !== article.id && a.categoryId === article.categoryId)
    .slice(0, 3);

  const handleClap = async () => {
    const newCount = await storage.clapArticle(article.slug);
    setClaps(newCount);
    setHasClapped(true);
    confetti({
      particleCount: 25,
      spread: 40,
      origin: { y: 0.8 },
      colors: ['#A64B2A', '#171615'],
    });
  };

  const handleToggleBookmark = () => {
    const active = storage.toggleBookmark(article.id);
    setIsBookmarked(active);
  };

  const themeStyles = {
    parchment: 'bg-[#FAF7F2] text-editorial-dark',
    'pure-white': 'bg-white text-editorial-dark',
    charcoal: 'bg-[#171615] text-[#FCFAF7]',
  }[readingTheme];

  return (
    <>
      <SeoHead
        title={`${article.title} — The Unwritten`}
        description={article.excerpt}
        ogImage={article.coverImage}
        canonicalUrl={`https://the-unwrittens.vercel.app/article/${article.slug}`}
        type="article"
        keywords={article.tags}
        articleData={{
          publishedTime: article.publishedAt,
          modifiedTime: article.updatedAt || article.publishedAt,
          authorName: article.author.name,
          authorUrl: article.author.isFounder ? 'https://the-unwrittens.vercel.app/founder' : undefined,
          section: article.categoryName,
          tags: article.tags,
        }}
        seo={article.seo}
      />

      <article className={`transition-colors duration-300 ${themeStyles}`}>
        {/* Article Masthead Header */}
        <header className="max-w-4xl mx-auto px-4 sm:px-8 pt-10 md:pt-16 pb-8 text-center space-y-6">
          
          {/* Category & Desk */}
          <div className="flex items-center justify-center gap-2 text-xs uppercase tracking-widest font-sans font-semibold">
            <Link
              to={`/category/${article.categoryId}`}
              className="text-editorial-accent hover:underline"
            >
              {article.categoryName}
            </Link>
          </div>

          {/* Headline Title */}
          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-normal tracking-tight leading-[1.12] text-inherit">
            {article.title}
          </h1>

          {/* Subtitle / Intro Thesis */}
          <p className="font-serif italic text-lg sm:text-2xl text-editorial-muted leading-relaxed max-w-2xl mx-auto">
            {article.subtitle}
          </p>

          {/* Byline, Date & Reading Time */}
          <div className="pt-4 border-y border-editorial-border/60 py-4 flex flex-wrap items-center justify-between gap-4 text-xs font-sans text-editorial-muted max-w-3xl mx-auto">
            <div className="flex items-center gap-3">
              <img
                src={article.author.avatar}
                alt={article.author.name}
                className="w-10 h-10 rounded-full object-cover object-[center_20%] border border-editorial-border"
              />
              <div className="text-left">
                <p className="font-semibold uppercase tracking-wider text-inherit">
                  {article.author.name}
                </p>
                <p className="text-[11px] text-editorial-muted">
                  {article.author.role}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-[11px] uppercase tracking-wider">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {formatDate(article.publishedAt)}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {article.readingTime} min read
              </span>
            </div>
          </div>
        </header>

        {/* Featured Cover Image */}
        <div className="max-w-5xl mx-auto px-4 sm:px-8 mb-10">
          <figure className="space-y-2">
            <div className="overflow-hidden aspect-[16/9] md:aspect-[21/9] bg-parchment-200 rounded-sm">
              <img
                src={article.coverImage}
                alt={article.title}
                className="w-full h-full object-cover"
                loading="eager"
              />
            </div>
            {(article.coverImageCaption || article.coverImageCredit) && (
              <figcaption className="text-center text-[11px] font-sans text-editorial-muted italic">
                {article.coverImageCaption} {article.coverImageCredit && `— ${article.coverImageCredit}`}
              </figcaption>
            )}
          </figure>
        </div>

        {/* Reading Body Layout */}
        <div className="max-w-3xl mx-auto px-4 sm:px-8 pb-16">
          
          {/* Reader Preferences Bar */}
          <div className="mb-8 sticky top-[68px] z-30 shadow-sm">
            <ReaderControls
              fontSize={fontSize}
              setFontSize={setFontSize}
              readingTheme={readingTheme}
              setReadingTheme={setReadingTheme}
            />
          </div>

          {/* Table of Contents */}
          <TableOfContents content={article.content} />

          {/* Markdown Editorial Text */}
          <main className="my-10">
            <MarkdownRenderer content={article.content} fontSize={fontSize} />
          </main>

          {/* Tags */}
          <div className="pt-8 border-t border-editorial-border flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-wider font-sans font-semibold text-editorial-muted mr-1">
              Themes:
            </span>
            {article.tags.map(tag => (
              <Link
                key={tag}
                to={`/search?q=${encodeURIComponent(tag)}`}
                className="px-2.5 py-1 text-xs font-sans bg-parchment-100 border border-editorial-border text-editorial-dark hover:border-editorial-dark transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>

          {/* Source Attribution & Editorial Disclosure */}
          {(article.sourceLinks?.length || article.primarySourceName || article.aiAssisted) && (
            <div className="my-8 p-5 bg-white border border-editorial-border rounded-sm shadow-sm space-y-2.5 font-sans text-xs">
              <div className="flex items-center justify-between border-b border-editorial-border/60 pb-2">
                <span className="font-display font-bold uppercase tracking-wider text-editorial-dark text-[11px] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-editorial-accent" />
                  <span>Editorial Attribution & Verification</span>
                </span>
                {article.aiAssisted && (
                  <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider font-bold bg-parchment-200 text-editorial-dark rounded-sm">
                    AI-Assisted Dispatch
                  </span>
                )}
              </div>
              <p className="text-editorial-muted font-serif leading-relaxed text-[11px]">
                {article.primarySourceName ? `Primary reporting sourced from ${article.primarySourceName}. ` : ''}
                This dispatch was analyzed, fact-corroborated, and synthesized under the editorial supervision of Indrajit Yadav for THE UNWRITTEN.
              </p>
              {article.sourceLinks && article.sourceLinks.length > 0 && (
                <div className="pt-1">
                  <span className="font-semibold text-editorial-dark block mb-1 text-[11px]">Original Source Dispatches:</span>
                  <div className="flex flex-wrap gap-2">
                    {article.sourceLinks.map((link, idx) => (
                      <a
                        key={idx}
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-editorial-accent hover:underline font-mono text-[11px] bg-parchment-50 px-2 py-1 border border-editorial-border rounded-sm"
                      >
                        <span className="truncate max-w-xs">{link}</span>
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Reader Actions: Claps, Bookmarks, Share */}
          <div className="my-10 p-6 bg-white border border-editorial-border rounded-sm flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={handleClap}
                className={`flex items-center gap-2 px-4 py-2 border transition-all ${
                  hasClapped
                    ? 'border-editorial-accent bg-editorial-accent text-white'
                    : 'border-editorial-border bg-parchment-50 text-editorial-dark hover:border-editorial-dark'
                }`}
                title="Clap to show appreciation"
              >
                <Heart className={`w-4 h-4 ${hasClapped ? 'fill-white' : ''}`} />
                <span className="text-xs uppercase tracking-wider font-sans font-semibold">
                  Appreciate ({claps})
                </span>
              </button>

              <button
                onClick={handleToggleBookmark}
                className={`p-2 border transition-colors ${
                  isBookmarked
                    ? 'border-editorial-accent text-editorial-accent'
                    : 'border-editorial-border text-editorial-muted hover:border-editorial-dark hover:text-editorial-dark'
                }`}
                title={isBookmarked ? 'Bookmarked' : 'Save for later'}
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-editorial-accent' : ''}`} />
              </button>
            </div>

            <ShareButton title={article.title} />
          </div>

          {/* Author Box */}
          <AuthorCard author={article.author} />

          {/* Buy Me a Coffee Support Reminder at Article End */}
          <div className="my-12 p-8 bg-[#21201D] text-[#FCFAF7] border border-editorial-border text-center space-y-4 rounded-sm">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-editorial-accent/20 text-editorial-accent">
              <Coffee className="w-5 h-5" />
            </div>
            <h3 className="font-display text-2xl text-white font-medium">
              Did this essay spark a thought?
            </h3>
            <p className="font-serif italic text-parchment-200 text-sm max-w-lg mx-auto leading-relaxed">
              &ldquo;Independent essays require dozens of hours of drafting, verification, and reflection. If Julian Vance&apos;s thoughts resonated with you, consider buying our writers a coffee.&rdquo;
            </p>
            <div className="pt-2">
              <button
                onClick={() => setIsCoffeeOpen(true)}
                className="px-6 py-3 bg-editorial-accent text-white font-sans text-xs uppercase tracking-wider font-semibold hover:bg-white hover:text-editorial-dark transition-colors inline-flex items-center gap-2"
              >
                <Coffee className="w-4 h-4" />
                <span>Buy the Author a Coffee ($5)</span>
              </button>
            </div>
          </div>

          {/* Prev / Next Article Navigation */}
          <div className="my-12 pt-8 border-t border-editorial-border grid grid-cols-1 sm:grid-cols-2 gap-6">
            {prevArticle ? (
              <Link
                to={`/article/${prevArticle.slug}`}
                className="group p-4 border border-editorial-border hover:border-editorial-dark bg-white transition-colors space-y-1 block"
              >
                <span className="text-[10px] uppercase tracking-widest text-editorial-muted font-sans font-semibold flex items-center gap-1">
                  <ChevronLeft className="w-3 h-3" /> Previous Essay
                </span>
                <p className="font-serif text-base text-editorial-dark group-hover:text-editorial-accent transition-colors line-clamp-2">
                  {prevArticle.title}
                </p>
              </Link>
            ) : <div />}

            {nextArticle ? (
              <Link
                to={`/article/${nextArticle.slug}`}
                className="group p-4 border border-editorial-border hover:border-editorial-dark bg-white transition-colors space-y-1 text-right block"
              >
                <span className="text-[10px] uppercase tracking-widest text-editorial-muted font-sans font-semibold flex items-center justify-end gap-1">
                  Next Essay <ChevronRight className="w-3 h-3" />
                </span>
                <p className="font-serif text-base text-editorial-dark group-hover:text-editorial-accent transition-colors line-clamp-2">
                  {nextArticle.title}
                </p>
              </Link>
            ) : <div />}
          </div>

          {/* Related Articles in same category */}
          {relatedArticles.length > 0 && (
            <div className="my-16 space-y-6">
              <div className="border-b border-editorial-border pb-3">
                <span className="text-xs uppercase tracking-widest text-editorial-accent font-sans font-semibold">
                  Continued Inquiries
                </span>
                <h3 className="font-display text-2xl text-editorial-dark font-medium mt-1">
                  Related Stories in {article.categoryName}
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {relatedArticles.map(item => (
                  <ArticleCard key={item.id} article={item} variant="standard" showCategory={false} />
                ))}
              </div>
            </div>
          )}

        </div>
      </article>

      <BuyMeACoffeeModal
        isOpen={isCoffeeOpen}
        onClose={() => setIsCoffeeOpen(false)}
        articleTitle={article.title}
      />
    </>
  );
};

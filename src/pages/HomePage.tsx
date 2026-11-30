import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Coffee, Sparkles, TrendingUp, BookOpen, Bookmark, ChevronRight } from 'lucide-react';
import { Article, Category } from '../types';
import { storage } from '../lib/storage';
import { ArticleCard } from '../components/common/ArticleCard';
import { NewsletterCard } from '../components/common/NewsletterCard';
import { SeoHead } from '../components/common/SeoHead';
import { BuyMeACoffeeModal } from '../components/common/BuyMeACoffeeModal';

export const HomePage: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCoffeeOpen, setIsCoffeeOpen] = useState(false);

  useEffect(() => {
    async function loadData() {
      const all = await storage.getPublishedArticles();
      setArticles(all);
      setCategories(storage.getCategories());
      setLoading(false);
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <p className="font-serif italic text-lg text-editorial-muted">Preparing today&apos;s edition...</p>
      </div>
    );
  }

  const featuredArticle = articles.find(a => a.featured) || articles[0];
  const editorsPicks = articles.filter(a => a.editorsPick && a.id !== featuredArticle?.id).slice(0, 3);
  const trendingArticles = articles.filter(a => a.trending && a.id !== featuredArticle?.id).slice(0, 4);
  const latestStories = articles.filter(a => a.id !== featuredArticle?.id).slice(0, 6);

  // Group by categories for highlights
  const techArticles = articles.filter(a => a.categoryId === 'technology-ai').slice(0, 2);
  const cinemaArticles = articles.filter(a => a.categoryId === 'cinema-filmmaking').slice(0, 2);
  const ideasArticles = articles.filter(a => a.categoryId === 'ideas-perspectives').slice(0, 2);

  return (
    <>
      <SeoHead
        title="The Unwritten | Independent Digital Publication"
        description="The Unwritten is an independent digital publication dedicated to slow journalism, philosophical inquiry, technology news, cinema, and cultural criticism. Read the latest verified essays and investigative dispatches."
        keywords={[
          "The Unwritten",
          "The Unwritten News",
          "Latest News",
          "independent digital publication",
          "slow journalism",
          "investigative dispatches",
          "technology news",
          "culture essays",
          "philosophical inquiry",
          "film critiques"
        ]}
        canonicalUrl="https://the-unwrittens.vercel.app/"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 md:py-12 space-y-16 md:space-y-24">
        
        {/* Editorial Sub-Masthead Statement */}
        <section className="text-center max-w-3xl mx-auto pb-4 pt-2">
          <p className="text-[11px] uppercase tracking-[0.25em] text-editorial-accent font-sans font-semibold mb-2">
            Independent Editorial Journal • Issue Nº 42
          </p>
          <p className="font-serif italic text-lg md:text-2xl text-editorial-muted leading-relaxed">
            &ldquo;We cultivate the slow, contemplative spaces where technology meets philosophy, cinema interrogates memory, and human experiences find their enduring form.&rdquo;
          </p>
          <div className="w-16 h-px bg-editorial-accent/50 mx-auto mt-4" />
        </section>

        {/* 1. HERO FEATURED ARTICLE / EMPTY STATE */}
        {articles.length === 0 ? (
          <section className="py-20 px-6 max-w-2xl mx-auto text-center bg-white border border-editorial-border rounded-sm shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-full bg-parchment-200 text-editorial-accent flex items-center justify-center mx-auto">
              <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl md:text-3xl font-medium text-editorial-dark">
              The Printing Presses are Poised
            </h2>
            <p className="font-serif italic text-base text-editorial-muted leading-relaxed">
              &ldquo;Every thought deserves a story.&rdquo;
            </p>
            <p className="font-sans text-xs text-editorial-charcoal leading-relaxed max-w-md mx-auto">
              Pre-loaded demo essays have been cleared. The inaugural editions are currently being researched, written, and curated by Founder &amp; Editor-in-Chief Indrajit Yadav.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/about"
                className="px-4 py-2 bg-editorial-dark text-parchment-50 text-xs font-sans uppercase tracking-wider font-semibold hover:bg-editorial-accent transition-colors"
              >
                Read Manifesto
              </Link>
              <Link
                to="/founder"
                className="px-4 py-2 bg-parchment-100 border border-editorial-border text-editorial-dark text-xs font-sans uppercase tracking-wider font-semibold hover:bg-parchment-200 transition-colors"
              >
                Founder Profile
              </Link>
            </div>
          </section>
        ) : (
          featuredArticle && (
            <section aria-label="Lead Story">
              <ArticleCard article={featuredArticle} variant="hero" />
            </section>
          )
        )}

        {/* 2, 3, 4. EDITORIAL SECTIONS (Shown when articles exist) */}
        {articles.length > 0 && (
          <>
            {/* 2. EDITOR'S PICKS & TRENDING ESSAYS (Split Editorial Section) */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-4">
          
          {/* Left Column: Editor's Picks (Large Cards) */}
          <div className="lg:col-span-8 space-y-8">
            <div className="flex items-center justify-between pb-3 border-b border-editorial-border">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-editorial-accent" />
                <h2 className="font-sans text-xs uppercase tracking-[0.2em] font-bold text-editorial-dark">
                  Editor&apos;s Selections
                </h2>
              </div>
              <span className="text-[11px] font-serif italic text-editorial-muted">
                Curated by Julian Vance & Elena Rostova
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {editorsPicks.slice(0, 2).map(article => (
                <ArticleCard key={article.id} article={article} variant="featured" />
              ))}
            </div>

            {editorsPicks[2] && (
              <div className="pt-4 border-t border-editorial-border">
                <ArticleCard article={editorsPicks[2]} variant="horizontal" />
              </div>
            )}
          </div>

          {/* Right Column: Trending Essays (Ranked List) */}
          <div className="lg:col-span-4 space-y-6 lg:border-l lg:border-editorial-border lg:pl-8">
            <div className="flex items-center justify-between pb-3 border-b border-editorial-border">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-editorial-accent" />
                <h2 className="font-sans text-xs uppercase tracking-[0.2em] font-bold text-editorial-dark">
                  Most Contemplated
                </h2>
              </div>
              <span className="text-[11px] font-sans text-editorial-muted">This Month</span>
            </div>

            <div className="space-y-6">
              {trendingArticles.map((article, index) => (
                <div key={article.id} className="group relative flex gap-4 items-start pb-5 border-b border-editorial-border last:border-b-0">
                  <span className="font-serif text-3xl md:text-4xl font-light text-editorial-muted/40 group-hover:text-editorial-accent transition-colors select-none">
                    0{index + 1}
                  </span>
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-editorial-muted font-sans">
                      <Link to={`/category/${article.categoryId}`} className="text-editorial-accent font-medium hover:underline">
                        {article.categoryName}
                      </Link>
                      <span>•</span>
                      <span>{article.readingTime} min</span>
                    </div>
                    <Link to={`/article/${article.slug}`}>
                      <h3 className="font-serif text-base md:text-lg font-medium text-editorial-dark group-hover:text-editorial-accent transition-colors leading-snug">
                        {article.title}
                      </h3>
                    </Link>
                    <p className="text-[11px] text-editorial-muted font-sans">
                      By {article.author.name}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Patron Callout Widget in Sidebar */}
            <div className="p-6 bg-parchment-100 border border-editorial-border rounded-sm space-y-3">
              <div className="flex items-center gap-2 text-editorial-accent text-xs font-sans font-semibold uppercase tracking-wider">
                <Coffee className="w-4 h-4" />
                <span>Patron Supported</span>
              </div>
              <p className="font-serif text-sm text-editorial-dark leading-snug">
                No corporate sponsors. No advertising popups. Every story exists because of reader generosity.
              </p>
              <button
                onClick={() => setIsCoffeeOpen(true)}
                className="w-full py-2.5 px-3 bg-editorial-dark text-parchment-50 text-xs uppercase tracking-wider font-sans font-medium hover:bg-editorial-accent transition-colors"
              >
                Buy Us a Coffee ($5)
              </button>
            </div>
          </div>
        </section>

        {/* 3. LATEST STORIES GRID */}
        <section className="space-y-8 pt-6 border-t border-editorial-border">
          <div className="flex items-end justify-between pb-3 border-b border-editorial-border">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-editorial-accent font-sans font-semibold">
                Chronological Archive
              </p>
              <h2 className="font-display text-2xl md:text-3xl text-editorial-dark font-medium mt-1">
                Latest Dispatches & Essays
              </h2>
            </div>
            <Link
              to="/articles"
              className="text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark hover:text-editorial-accent transition-colors inline-flex items-center gap-1.5"
            >
              <span>View All Archive</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {latestStories.map(article => (
              <ArticleCard key={article.id} article={article} variant="standard" />
            ))}
          </div>
        </section>

        {/* 4. DEDICATED CATEGORY SPOTLIGHTS */}
        <section className="space-y-12 pt-6 border-t border-editorial-border">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <p className="text-[11px] uppercase tracking-widest text-editorial-accent font-sans font-semibold">
              Curated Volumes
            </p>
            <h2 className="font-display text-2xl md:text-3xl text-editorial-dark font-medium">
              Explore by Discipline
            </h2>
            <p className="text-xs font-sans text-editorial-muted leading-relaxed">
              From the microscopic mathematics of quantum physics to the existential melancholy of celluloid film stock.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Tech Column */}
            <div className="space-y-4 p-6 bg-white border border-editorial-border rounded-sm">
              <div className="flex items-center justify-between pb-2 border-b border-editorial-border">
                <span className="text-xs uppercase tracking-widest font-sans font-bold text-editorial-dark">
                  Technology & AI
                </span>
                <Link to="/category/technology-ai" className="text-xs text-editorial-accent hover:underline">
                  Explore →
                </Link>
              </div>
              <div className="space-y-4">
                {techArticles.map(article => (
                  <ArticleCard key={article.id} article={article} variant="compact" showCategory={false} />
                ))}
              </div>
            </div>

            {/* Cinema Column */}
            <div className="space-y-4 p-6 bg-white border border-editorial-border rounded-sm">
              <div className="flex items-center justify-between pb-2 border-b border-editorial-border">
                <span className="text-xs uppercase tracking-widest font-sans font-bold text-editorial-dark">
                  Cinema & Filmmaking
                </span>
                <Link to="/category/cinema-filmmaking" className="text-xs text-editorial-accent hover:underline">
                  Explore →
                </Link>
              </div>
              <div className="space-y-4">
                {cinemaArticles.map(article => (
                  <ArticleCard key={article.id} article={article} variant="compact" showCategory={false} />
                ))}
              </div>
            </div>

            {/* Ideas Column */}
            <div className="space-y-4 p-6 bg-white border border-editorial-border rounded-sm">
              <div className="flex items-center justify-between pb-2 border-b border-editorial-border">
                <span className="text-xs uppercase tracking-widest font-sans font-bold text-editorial-dark">
                  Ideas & Perspectives
                </span>
                <Link to="/category/ideas-perspectives" className="text-xs text-editorial-accent hover:underline">
                  Explore →
                </Link>
              </div>
              <div className="space-y-4">
                {ideasArticles.map(article => (
                  <ArticleCard key={article.id} article={article} variant="compact" showCategory={false} />
                ))}
              </div>
            </div>
          </div>
        </section>
        </>
        )}

        {/* 5. NEWSLETTER SUBSCRIPTION SECTION */}
        <section aria-label="Newsletter">
          <NewsletterCard variant="card" source="Homepage Dedicated Section" />
        </section>

        {/* 6. SUPPORT THE PUBLICATION EDITORIAL SECTION */}
        <section className="p-8 md:p-12 bg-[#21201D] text-[#FCFAF7] border border-editorial-border">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-sans font-semibold text-editorial-accent">
                <Coffee className="w-4 h-4" />
                <span>Patronage Program</span>
              </div>
              <h2 className="font-display text-2xl md:text-4xl text-white font-medium">
                Keep THE UNWRITTEN Fiercely Independent
              </h2>
              <p className="font-serif italic text-lg text-parchment-200">
                &ldquo;When readers pay directly, the writer’s only loyalty is to truth and craft.&rdquo;
              </p>
              <p className="font-sans text-xs md:text-sm text-parchment-300 leading-relaxed max-w-2xl">
                We refuse to lock our essays behind punitive paywalls or track your browsing habits for programmatic advertisers. A small contribution via Buy Me a Coffee funds field interviews, archival research, and editorial honorariums for our contributing essayists.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-center">
              <button
                onClick={() => setIsCoffeeOpen(true)}
                className="px-6 py-4 bg-editorial-accent text-white font-sans text-xs uppercase tracking-wider font-semibold hover:bg-white hover:text-editorial-dark transition-colors flex items-center justify-center gap-2 shadow-lg"
              >
                <Coffee className="w-4 h-4" />
                <span>Support via Buy Me a Coffee</span>
              </button>
              <Link
                to="/support-us"
                className="px-6 py-3.5 border border-parchment-300 text-parchment-100 font-sans text-xs uppercase tracking-wider font-medium text-center hover:bg-white/10 transition-colors"
              >
                Read Patronage Manifesto
              </Link>
            </div>
          </div>
        </section>

      </div>

      <BuyMeACoffeeModal isOpen={isCoffeeOpen} onClose={() => setIsCoffeeOpen(false)} />
    </>
  );
};

import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Filter, Clock, ArrowUpDown, LayoutGrid, List, Search } from 'lucide-react';
import { Article, CategoryId } from '../types';
import { storage } from '../lib/storage';
import { ArticleCard } from '../components/common/ArticleCard';
import { SeoHead } from '../components/common/SeoHead';

export const ArticlesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [articles, setArticles] = useState<Article[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.get('category') || 'all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'popular' | 'readingTime'>('newest');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [loading, setLoading] = useState(true);

  const categories = storage.getCategories();

  useEffect(() => {
    storage.getPublishedArticles().then(data => {
      setArticles(data);
      setLoading(false);
    });
  }, []);

  const filteredArticles = useMemo(() => {
    let result = [...articles];

    // Category filter
    if (selectedCategory !== 'all') {
      result = result.filter(a => a.categoryId === selectedCategory);
    }

    // Keyword filter
    if (searchKeyword.trim()) {
      const q = searchKeyword.toLowerCase().trim();
      result = result.filter(a =>
        a.title.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.author.name.toLowerCase().includes(q) ||
        a.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
      }
      if (sortBy === 'oldest') {
        return new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime();
      }
      if (sortBy === 'popular') {
        return (b.viewsCount || 0) - (a.viewsCount || 0);
      }
      if (sortBy === 'readingTime') {
        return a.readingTime - b.readingTime;
      }
      return 0;
    });

    return result;
  }, [articles, selectedCategory, searchKeyword, sortBy]);

  return (
    <>
      <SeoHead
        title="Editorial Archive & Dispatches — The Unwritten"
        description="Browse all published essays, inquiries, critiques, and investigative news dispatches across the editorial desks of The Unwritten."
        keywords={["The Unwritten articles", "editorial archive", "slow journalism essays", "philosophical dispatches", "technology news archive"]}
        canonicalUrl="https://the-unwrittens.vercel.app/articles"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 md:py-16 space-y-10">
        
        {/* Archive Masthead */}
        <div className="border-b border-editorial-border pb-8">
          <p className="text-[11px] uppercase tracking-widest text-editorial-accent font-sans font-semibold mb-2">
            The Complete Registry
          </p>
          <h1 className="font-display text-3xl md:text-5xl text-editorial-dark font-medium">
            Editorial Articles & Essays
          </h1>
          <p className="font-serif italic text-base md:text-lg text-editorial-muted mt-2 max-w-2xl">
            Filter through our complete repository of slow journalism, philosophical inquiry, and cultural criticism.
          </p>
        </div>

        {/* Filter & Controls Toolbar */}
        <div className="space-y-4 bg-white p-4 md:p-6 border border-editorial-border rounded-sm">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
            
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-editorial-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="Search archive by title, author, or theme..."
                className="w-full pl-9 pr-4 py-2 text-xs font-sans bg-parchment-50 border border-editorial-border focus:outline-none focus:border-editorial-dark"
              />
            </div>

            {/* Sorting & View Toggle */}
            <div className="flex items-center gap-3 self-end md:self-auto">
              <div className="flex items-center gap-2 text-xs font-sans text-editorial-muted">
                <ArrowUpDown className="w-3.5 h-3.5" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-parchment-50 border border-editorial-border px-2.5 py-1.5 text-xs text-editorial-dark focus:outline-none font-sans"
                >
                  <option value="newest">Most Recent</option>
                  <option value="popular">Most Read</option>
                  <option value="readingTime">Shortest Read</option>
                  <option value="oldest">Earliest Published</option>
                </select>
              </div>

              <div className="flex items-center border border-editorial-border">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 transition-colors ${viewMode === 'grid' ? 'bg-editorial-dark text-parchment-50' : 'text-editorial-muted hover:text-editorial-dark'}`}
                  title="Grid View"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 transition-colors ${viewMode === 'list' ? 'bg-editorial-dark text-parchment-50' : 'text-editorial-muted hover:text-editorial-dark'}`}
                  title="List View"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Category Chips Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pt-2 no-scrollbar border-t border-editorial-border/60">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 text-xs font-sans uppercase tracking-wider whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-editorial-dark text-parchment-50 font-medium'
                  : 'bg-parchment-100 text-editorial-muted hover:text-editorial-dark border border-editorial-border'
              }`}
            >
              All Desks ({articles.length})
            </button>
            {categories.map(cat => {
              const count = articles.filter(a => a.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 text-xs font-sans uppercase tracking-wider whitespace-nowrap transition-colors ${
                    selectedCategory === cat.id
                      ? 'bg-editorial-dark text-parchment-50 font-medium'
                      : 'bg-parchment-100 text-editorial-muted hover:text-editorial-dark border border-editorial-border'
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Counter */}
        <div className="text-xs uppercase tracking-widest text-editorial-muted font-sans font-semibold">
          Displaying {filteredArticles.length} {filteredArticles.length === 1 ? 'Article' : 'Articles'}
        </div>

        {/* Articles List / Grid */}
        {filteredArticles.length > 0 ? (
          viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredArticles.map(article => (
                <ArticleCard key={article.id} article={article} variant="standard" />
              ))}
            </div>
          ) : (
            <div className="space-y-4 divide-y divide-editorial-border">
              {filteredArticles.map(article => (
                <ArticleCard key={article.id} article={article} variant="horizontal" />
              ))}
            </div>
          )
        ) : (
          <div className="py-20 text-center bg-white border border-editorial-border p-8 rounded-sm">
            <p className="font-serif text-xl text-editorial-dark mb-2">No essays match your criteria.</p>
            <p className="text-xs text-editorial-muted font-sans max-w-md mx-auto">
              Try adjusting your search terms or selecting &ldquo;All Desks&rdquo; to browse our full publication.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchKeyword('');
              }}
              className="mt-4 px-4 py-2 bg-editorial-dark text-parchment-50 text-xs font-sans uppercase tracking-wider hover:bg-editorial-accent transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </>
  );
};

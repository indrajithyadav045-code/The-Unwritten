import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Clock, ArrowRight, Tag } from 'lucide-react';
import { Article } from '../types';
import { storage } from '../lib/storage';
import { ArticleCard } from '../components/common/ArticleCard';
import { SeoHead } from '../components/common/SeoHead';

export const SearchResultsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [articles, setArticles] = useState<Article[]>([]);
  const [results, setResults] = useState<Article[]>([]);
  const [selectedDesk, setSelectedDesk] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    storage.getPublishedArticles().then(data => {
      setArticles(data);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    const qParam = searchParams.get('q') || '';
    setQuery(qParam);

    if (!qParam.trim()) {
      setResults(articles);
      return;
    }

    const q = qParam.toLowerCase().trim();
    const matches = articles.filter(a => {
      const matchText = (
        a.title.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.content.toLowerCase().includes(q) ||
        a.author.name.toLowerCase().includes(q) ||
        a.categoryName.toLowerCase().includes(q) ||
        a.tags.some(t => t.toLowerCase().includes(q))
      );

      const matchDesk = selectedDesk === 'all' || a.categoryId === selectedDesk;
      return matchText && matchDesk;
    });

    setResults(matches);
  }, [searchParams, articles, selectedDesk]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ q: query.trim() });
  };

  const categories = storage.getCategories();

  return (
    <>
      <SeoHead
        title={`Search Results: ${query || 'All Articles'} — The Unwritten`}
        description={`Search queries and articles across The Unwritten editorial archive.`}
        canonicalUrl="https://the-unwrittens.vercel.app/search"
        noindex={true}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 md:py-16 space-y-10">
        
        {/* Header Search Box */}
        <div className="border-b border-editorial-border pb-8 max-w-3xl">
          <p className="text-[11px] uppercase tracking-widest text-editorial-accent font-sans font-semibold mb-2">
            Archival Index Search
          </p>
          <h1 className="font-display text-3xl md:text-5xl text-editorial-dark font-medium mb-6">
            Search The Unwritten
          </h1>

          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-editorial-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Query title, author, philosophical keyword..."
                className="w-full pl-10 pr-4 py-3 text-sm font-sans bg-white border border-editorial-border text-editorial-dark focus:outline-none focus:border-editorial-dark"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-editorial-dark text-parchment-50 font-sans text-xs uppercase tracking-wider font-semibold hover:bg-editorial-accent transition-colors"
            >
              Search
            </button>
          </form>
        </div>

        {/* Filter Desk Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <button
            onClick={() => setSelectedDesk('all')}
            className={`px-3 py-1.5 text-xs font-sans uppercase tracking-wider whitespace-nowrap transition-colors ${
              selectedDesk === 'all'
                ? 'bg-editorial-dark text-parchment-50 font-medium'
                : 'bg-white text-editorial-muted hover:text-editorial-dark border border-editorial-border'
            }`}
          >
            All Desks
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedDesk(cat.id)}
              className={`px-3 py-1.5 text-xs font-sans uppercase tracking-wider whitespace-nowrap transition-colors ${
                selectedDesk === cat.id
                  ? 'bg-editorial-dark text-parchment-50 font-medium'
                  : 'bg-white text-editorial-muted hover:text-editorial-dark border border-editorial-border'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between pb-2 border-b border-editorial-border">
          <p className="text-xs uppercase tracking-widest text-editorial-muted font-sans font-semibold">
            {results.length} {results.length === 1 ? 'Essay Found' : 'Essays Found'} {query && `for "${query}"`}
          </p>
        </div>

        {/* Articles Results */}
        {results.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {results.map(article => (
              <ArticleCard key={article.id} article={article} variant="standard" />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center bg-white border border-editorial-border p-8 rounded-sm">
            <p className="font-serif text-xl text-editorial-dark mb-1">
              No essays match your inquiry.
            </p>
            <p className="text-xs text-editorial-muted font-sans max-w-md mx-auto mb-4">
              Try searching for alternative concepts such as &ldquo;celluloid&rdquo;, &ldquo;cognition&rdquo;, &ldquo;solitude&rdquo;, or &ldquo;physics&rdquo;.
            </p>
            <Link
              to="/articles"
              className="px-4 py-2 bg-editorial-dark text-parchment-50 text-xs font-sans uppercase tracking-wider hover:bg-editorial-accent transition-colors"
            >
              Browse All Archives
            </Link>
          </div>
        )}

      </div>
    </>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, Clock, Tag } from 'lucide-react';
import { Article } from '../../types';
import { storage } from '../../lib/storage';
import { formatShortDate } from '../../lib/utils';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [articles, setArticles] = useState<Article[]>([]);
  const [filteredResults, setFilteredResults] = useState<Article[]>([]);

  useEffect(() => {
    if (isOpen) {
      storage.getPublishedArticles().then(setArticles);
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setFilteredResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setFilteredResults([]);
      return;
    }

    const q = query.toLowerCase().trim();
    const results = articles.filter(a => {
      const matchTitle = a.title.toLowerCase().includes(q);
      const matchSubtitle = a.subtitle.toLowerCase().includes(q);
      const matchExcerpt = a.excerpt.toLowerCase().includes(q);
      const matchAuthor = a.author.name.toLowerCase().includes(q);
      const matchCategory = a.categoryName.toLowerCase().includes(q);
      const matchTags = a.tags.some(t => t.toLowerCase().includes(q));
      return matchTitle || matchSubtitle || matchExcerpt || matchAuthor || matchCategory || matchTags;
    });

    setFilteredResults(results);
  }, [query, articles]);

  if (!isOpen) return null;

  const handleSelectArticle = (slug: string) => {
    onClose();
    navigate(`/article/${slug}`);
  };

  const handleFullSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onClose();
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 md:pt-24 p-4 bg-editorial-dark/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="relative w-full max-w-2xl bg-[#FCFAF7] border border-editorial-border shadow-2xl overflow-hidden rounded-sm"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <form onSubmit={handleFullSearch} className="flex items-center px-4 md:px-6 py-4 border-b border-editorial-border">
          <Search className="w-5 h-5 text-editorial-muted mr-3 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search essays, authors, concepts, cinema, ideas..."
            className="w-full bg-transparent text-base md:text-lg font-serif placeholder:font-sans text-editorial-dark placeholder:text-editorial-muted/60 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 text-editorial-muted hover:text-editorial-dark mr-2"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-xs uppercase font-sans tracking-widest text-editorial-muted hover:text-editorial-dark border border-editorial-border hover:border-editorial-dark px-2"
          >
            Esc
          </button>
        </form>

        {/* Results / Suggestions */}
        <div className="max-h-[60vh] overflow-y-auto p-4 md:p-6 divide-y divide-editorial-border">
          {query.trim() === '' ? (
            <div className="py-8 text-center">
              <p className="text-xs uppercase tracking-widest text-editorial-muted font-sans font-semibold mb-3">
                Suggested Curations
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {['Artificial Intelligence', 'Silver Halide', '35mm', 'Celluloid', 'Psychogeography', 'Clean Code', 'Baltic Solitude'].map(topic => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setQuery(topic)}
                    className="px-3 py-1.5 text-xs bg-white border border-editorial-border text-editorial-dark hover:border-editorial-dark transition-colors font-sans"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          ) : filteredResults.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs uppercase tracking-widest text-editorial-muted font-sans font-semibold">
                  {filteredResults.length} {filteredResults.length === 1 ? 'Article Found' : 'Articles Found'}
                </span>
                <button
                  onClick={handleFullSearch}
                  className="text-xs text-editorial-accent hover:underline inline-flex items-center gap-1 font-sans font-medium"
                >
                  View full search page <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              {filteredResults.map(article => (
                <article
                  key={article.id}
                  onClick={() => handleSelectArticle(article.slug)}
                  className="group pt-4 first:pt-0 cursor-pointer block hover:bg-parchment-100 p-2.5 -mx-2.5 transition-colors"
                >
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-editorial-muted font-sans mb-1">
                    <span className="font-medium text-editorial-dark">{article.categoryName}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {article.readingTime} min
                    </span>
                    <span>•</span>
                    <span>{formatShortDate(article.publishedAt)}</span>
                  </div>
                  <h3 className="font-serif text-lg font-medium text-editorial-dark group-hover:text-editorial-accent transition-colors leading-snug">
                    {article.title}
                  </h3>
                  <p className="font-sans text-xs text-editorial-muted mt-1 line-clamp-2">
                    {article.excerpt}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <p className="font-serif text-lg text-editorial-dark mb-1">No articles found matching &ldquo;{query}&rdquo;</p>
              <p className="text-xs text-editorial-muted font-sans">
                Try searching for broader keywords like philosophy, cinema, cognition, or technology.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

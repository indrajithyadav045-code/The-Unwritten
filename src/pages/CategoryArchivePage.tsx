import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock } from 'lucide-react';
import { Category, Article } from '../types';
import { storage } from '../lib/storage';
import { ArticleCard } from '../components/common/ArticleCard';
import { SeoHead } from '../components/common/SeoHead';

export const CategoryArchivePage: React.FC = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!categoryId) return;
    const foundCategory = storage.getCategoryById(categoryId);
    setCategory(foundCategory || null);

    storage.getPublishedArticles().then(all => {
      const filtered = all.filter(a => a.categoryId === categoryId);
      setArticles(filtered);
      setLoading(false);
    });
  }, [categoryId]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="font-serif italic text-editorial-muted">Retrieving editorial archive...</p>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl text-editorial-dark">Category Not Found</h1>
        <p className="text-sm font-sans text-editorial-muted">
          The requested editorial department does not exist in our directory.
        </p>
        <Link to="/categories" className="inline-flex items-center gap-2 text-xs uppercase font-sans font-semibold text-editorial-accent">
          <ArrowLeft className="w-4 h-4" /> Back to All Categories
        </Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={`${category.name} — The Unwritten`}
        description={category.description}
        ogImage={category.coverImage}
        canonicalUrl={`https://the-unwrittens.vercel.app/category/${category.id}`}
        keywords={[category.name, `${category.name} news`, `${category.name} essays`, "The Unwritten"]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 md:py-16 space-y-12">
        
        {/* Back Link */}
        <div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-sans font-semibold text-editorial-muted hover:text-editorial-dark transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Departments</span>
          </Link>
        </div>

        {/* Editorial Desk Masthead Banner */}
        <div className="relative border border-editorial-border bg-white p-8 md:p-12 overflow-hidden rounded-sm">
          <div className="max-w-3xl space-y-4">
            <span className="text-[11px] uppercase tracking-[0.25em] text-editorial-accent font-sans font-semibold">
              Editorial Desk
            </span>
            <h1 className="font-display text-3xl md:text-5xl text-editorial-dark font-normal">
              {category.name}
            </h1>
            <p className="font-serif italic text-lg md:text-xl text-editorial-dark/80">
              &ldquo;{category.editorialLead}&rdquo;
            </p>
            <p className="font-sans text-xs md:text-sm text-editorial-muted leading-relaxed pt-2">
              {category.description}
            </p>
          </div>
        </div>

        {/* Articles List / Grid */}
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-editorial-border">
            <span className="text-xs uppercase tracking-widest text-editorial-muted font-sans font-semibold">
              {articles.length} {articles.length === 1 ? 'Dispatch' : 'Dispatches'} in this Desk
            </span>
          </div>

          {articles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {articles.map(article => (
                <ArticleCard key={article.id} article={article} variant="standard" showCategory={false} />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center bg-white border border-editorial-border p-8 rounded-sm">
              <p className="font-serif text-lg text-editorial-dark mb-1">
                New essays for this desk are currently in editorial peer review.
              </p>
              <p className="text-xs text-editorial-muted font-sans">
                Subscribe to our dispatch newsletter to receive notification when fresh dispatches land.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

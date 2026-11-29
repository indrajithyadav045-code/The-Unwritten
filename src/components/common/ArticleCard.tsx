import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Bookmark, Heart } from 'lucide-react';
import { Article } from '../../types';
import { formatShortDate } from '../../lib/utils';
import { storage } from '../../lib/storage';

interface ArticleCardProps {
  article: Article;
  variant?: 'hero' | 'featured' | 'standard' | 'compact' | 'horizontal';
  showCategory?: boolean;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  variant = 'standard',
  showCategory = true,
}) => {
  const [isBookmarked, setIsBookmarked] = React.useState(false);

  React.useEffect(() => {
    const bookmarks = storage.getBookmarks();
    setIsBookmarked(bookmarks.includes(article.id));
  }, [article.id]);

  const handleToggleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const active = storage.toggleBookmark(article.id);
    setIsBookmarked(active);
  };

  if (variant === 'hero') {
    return (
      <article className="group relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-12 border-b border-editorial-border">
        <div className="lg:col-span-7 order-2 lg:order-1 space-y-4">
          <div className="flex items-center gap-3 text-xs uppercase tracking-widest text-editorial-muted font-sans">
            {showCategory && (
              <Link 
                to={`/category/${article.categoryId}`}
                className="font-semibold text-editorial-accent hover:underline"
              >
                {article.categoryName}
              </Link>
            )}
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {article.readingTime} min read
            </span>
            <span>•</span>
            <span>{formatShortDate(article.publishedAt)}</span>
          </div>

          <Link to={`/article/${article.slug}`} className="block">
            <h1 className="font-serif text-3xl md:text-5xl lg:text-5xl font-normal text-editorial-dark tracking-tight leading-[1.15] group-hover:text-editorial-accent transition-colors">
              {article.title}
            </h1>
          </Link>

          <p className="font-serif italic text-lg md:text-xl text-editorial-muted/90 leading-snug">
            {article.subtitle}
          </p>

          <p className="font-sans text-sm md:text-base text-editorial-muted leading-relaxed line-clamp-3">
            {article.excerpt}
          </p>

          <div className="flex items-center justify-between pt-4">
            <div className="flex items-center gap-3">
              <img
                src={article.author.avatar}
                alt={article.author.name}
                className="w-10 h-10 rounded-full object-cover border border-editorial-border"
                loading="lazy"
              />
              <div>
                <p className="text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark">
                  {article.author.name}
                </p>
                <p className="text-[11px] text-editorial-muted font-sans">
                  {article.author.role}
                </p>
              </div>
            </div>

            <button
              onClick={handleToggleBookmark}
              className={`p-2 text-editorial-muted hover:text-editorial-dark transition-colors ${
                isBookmarked ? 'text-editorial-accent' : ''
              }`}
              title={isBookmarked ? 'Remove Bookmark' : 'Save for Later'}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-editorial-accent' : ''}`} />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 order-1 lg:order-2 overflow-hidden aspect-[4/3] lg:aspect-[5/4] bg-parchment-200">
          <Link to={`/article/${article.slug}`} className="block w-full h-full">
            <img
              src={article.coverImage}
              alt={article.title}
              className="w-full h-full object-cover editorial-img-hover"
              loading="eager"
            />
          </Link>
        </div>
      </article>
    );
  }

  if (variant === 'featured') {
    return (
      <article className="group space-y-3 pb-8 border-b border-editorial-border">
        <div className="overflow-hidden aspect-[16/10] bg-parchment-200">
          <Link to={`/article/${article.slug}`}>
            <img
              src={article.coverImage}
              alt={article.title}
              className="w-full h-full object-cover editorial-img-hover"
              loading="lazy"
            />
          </Link>
        </div>

        <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-editorial-muted font-sans pt-1">
          <div className="flex items-center gap-2">
            {showCategory && (
              <Link 
                to={`/category/${article.categoryId}`}
                className="font-medium text-editorial-accent hover:underline"
              >
                {article.categoryName}
              </Link>
            )}
            <span>•</span>
            <span>{article.readingTime} min read</span>
          </div>

          <button
            onClick={handleToggleBookmark}
            className={`p-1 hover:text-editorial-dark transition-colors ${
              isBookmarked ? 'text-editorial-accent' : 'text-editorial-muted'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-editorial-accent' : ''}`} />
          </button>
        </div>

        <Link to={`/article/${article.slug}`} className="block">
          <h3 className="font-serif text-xl md:text-2xl font-normal text-editorial-dark leading-snug group-hover:text-editorial-accent transition-colors">
            {article.title}
          </h3>
        </Link>

        <p className="font-sans text-xs md:text-sm text-editorial-muted line-clamp-2 leading-relaxed">
          {article.excerpt}
        </p>

        <div className="text-[11px] text-editorial-muted font-sans pt-1">
          By <span className="text-editorial-dark font-medium">{article.author.name}</span>
        </div>
      </article>
    );
  }

  if (variant === 'horizontal') {
    return (
      <article className="group grid grid-cols-1 sm:grid-cols-12 gap-4 py-5 border-b border-editorial-border last:border-b-0 items-center">
        <div className="sm:col-span-4 overflow-hidden aspect-[16/11] bg-parchment-200">
          <Link to={`/article/${article.slug}`}>
            <img
              src={article.coverImage}
              alt={article.title}
              className="w-full h-full object-cover editorial-img-hover"
              loading="lazy"
            />
          </Link>
        </div>

        <div className="sm:col-span-8 space-y-1.5">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-editorial-muted font-sans">
            {showCategory && (
              <Link 
                to={`/category/${article.categoryId}`}
                className="font-medium text-editorial-accent hover:underline"
              >
                {article.categoryName}
              </Link>
            )}
            <span>•</span>
            <span>{article.readingTime} min</span>
            <span>•</span>
            <span>{formatShortDate(article.publishedAt)}</span>
          </div>

          <Link to={`/article/${article.slug}`} className="block">
            <h3 className="font-serif text-lg md:text-xl font-normal text-editorial-dark group-hover:text-editorial-accent transition-colors leading-snug">
              {article.title}
            </h3>
          </Link>

          <p className="font-sans text-xs text-editorial-muted line-clamp-2 leading-relaxed">
            {article.excerpt}
          </p>

          <div className="text-[11px] text-editorial-muted font-sans pt-1">
            Words by <span className="text-editorial-dark font-medium">{article.author.name}</span>
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'compact') {
    return (
      <article className="group py-3.5 border-b border-editorial-border last:border-b-0">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-editorial-muted font-sans mb-1">
          <span className="font-medium text-editorial-accent">{article.categoryName}</span>
          <span>•</span>
          <span>{article.readingTime} min</span>
        </div>
        <Link to={`/article/${article.slug}`} className="block">
          <h4 className="font-serif text-base font-normal text-editorial-dark group-hover:text-editorial-accent transition-colors leading-snug">
            {article.title}
          </h4>
        </Link>
        <p className="text-[11px] text-editorial-muted font-sans mt-1">
          By {article.author.name}
        </p>
      </article>
    );
  }

  // Default Standard card
  return (
    <article className="group space-y-3">
      <div className="overflow-hidden aspect-[16/10] bg-parchment-200">
        <Link to={`/article/${article.slug}`}>
          <img
            src={article.coverImage}
            alt={article.title}
            className="w-full h-full object-cover editorial-img-hover"
            loading="lazy"
          />
        </Link>
      </div>

      <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-editorial-muted font-sans">
        <div className="flex items-center gap-2">
          {showCategory && (
            <Link 
              to={`/category/${article.categoryId}`}
              className="font-medium text-editorial-accent hover:underline"
            >
              {article.categoryName}
            </Link>
          )}
          <span>•</span>
          <span>{article.readingTime} min read</span>
        </div>

        <button
          onClick={handleToggleBookmark}
          className={`p-1 hover:text-editorial-dark transition-colors ${
            isBookmarked ? 'text-editorial-accent' : 'text-editorial-muted'
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-editorial-accent' : ''}`} />
        </button>
      </div>

      <Link to={`/article/${article.slug}`} className="block">
        <h3 className="font-serif text-xl font-normal text-editorial-dark group-hover:text-editorial-accent transition-colors leading-snug">
          {article.title}
        </h3>
      </Link>

      <p className="font-sans text-xs text-editorial-muted line-clamp-2 leading-relaxed">
        {article.excerpt}
      </p>

      <div className="text-[11px] text-editorial-muted font-sans pt-1">
        By <span className="text-editorial-dark font-medium">{article.author.name}</span>
      </div>
    </article>
  );
};

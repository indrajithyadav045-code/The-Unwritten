import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { Category, Article } from '../types';
import { storage } from '../lib/storage';
import { SeoHead } from '../components/common/SeoHead';

export const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);

  useEffect(() => {
    setCategories(storage.getCategories());
    storage.getPublishedArticles().then(setArticles);
  }, []);

  return (
    <>
      <SeoHead
        title="Editorial Desks & Pillars — The Unwritten"
        description="Explore the core intellectual desks of The Unwritten: Technology & AI, Science & Innovation, Cinema & Filmmaking, Culture & Society, Ideas & Perspectives, and Engineering."
        keywords={["The Unwritten categories", "editorial desks", "technology desk", "cinema desk", "philosophical essays", "slow journalism pillars"]}
        canonicalUrl="https://the-unwrittens.vercel.app/categories"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 md:py-16 space-y-12">
        {/* Header */}
        <div className="border-b border-editorial-border pb-8 text-center max-w-3xl mx-auto">
          <p className="text-[11px] uppercase tracking-widest text-editorial-accent font-sans font-semibold mb-2">
            The Eight Editorial Desks
          </p>
          <h1 className="font-display text-3xl md:text-5xl text-editorial-dark font-medium">
            Curated Categories & Archives
          </h1>
          <p className="font-serif italic text-base md:text-lg text-editorial-muted mt-3">
            Each discipline represents a distinct lens through which our contributing scholars, essayists, and critics interrogate the human condition.
          </p>
        </div>

        {/* 7 Dedicated Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {categories.map((cat, idx) => {
            const catArticles = articles.filter(a => a.categoryId === cat.id);
            return (
              <div
                key={cat.id}
                className="group border border-editorial-border bg-white overflow-hidden rounded-sm hover:border-editorial-dark transition-colors flex flex-col justify-between"
              >
                {/* Cover Image */}
                <div className="relative aspect-[16/8] overflow-hidden bg-parchment-200">
                  <img
                    src={cat.coverImage}
                    alt={cat.name}
                    className="w-full h-full object-cover editorial-img-hover"
                  />
                  <div className="absolute top-4 left-4 bg-editorial-dark/80 backdrop-blur-sm text-parchment-50 text-[10px] uppercase tracking-widest font-sans font-semibold px-2.5 py-1">
                    Volume 0{idx + 1}
                  </div>
                </div>

                <div className="p-6 md:p-8 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h2 className="font-serif text-2xl md:text-3xl text-editorial-dark font-normal group-hover:text-editorial-accent transition-colors">
                      {cat.name}
                    </h2>
                    <p className="font-serif italic text-xs md:text-sm text-editorial-accent">
                      &ldquo;{cat.editorialLead}&rdquo;
                    </p>
                    <p className="font-sans text-xs md:text-sm text-editorial-muted leading-relaxed pt-1">
                      {cat.description}
                    </p>
                  </div>

                  <div className="pt-6 border-t border-editorial-border flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider font-sans text-editorial-muted">
                      {catArticles.length} {catArticles.length === 1 ? 'Published Essay' : 'Published Essays'}
                    </span>
                    <Link
                      to={`/category/${cat.id}`}
                      className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-sans font-semibold text-editorial-dark group-hover:text-editorial-accent transition-colors"
                    >
                      <span>Explore Archive</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

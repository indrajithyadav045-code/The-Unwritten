import React from 'react';
import { SeoHead } from '../components/common/SeoHead';

export const TermsPage: React.FC = () => {
  return (
    <>
      <SeoHead
        title="Terms of Publication & Syndication — The Unwritten"
        description="Terms and conditions governing readership, editorial syndication, copyright protection, and intellectual property of The Unwritten."
        canonicalUrl="https://the-unwrittens.vercel.app/terms"
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-12 md:py-20 space-y-10 font-serif leading-relaxed text-editorial-charcoal">
        <header className="border-b border-editorial-border pb-8 text-center space-y-2">
          <p className="text-[11px] uppercase tracking-[0.25em] text-editorial-accent font-sans font-semibold">
            Intellectual Property & Reader Agreement
          </p>
          <h1 className="font-display text-3xl md:text-5xl text-editorial-dark font-medium">
            Terms of Publication & Syndication
          </h1>
          <p className="text-xs font-sans text-editorial-muted">
            Last Updated: November 2026
          </p>
        </header>

        <section className="space-y-4 text-base md:text-lg">
          <h2 className="font-serif text-2xl text-editorial-dark font-medium border-b border-editorial-border pb-2">
            1. Intellectual Copyright and Authorship
          </h2>
          <p className="dropcap">
            All original essays, translations, photographic portfolios, and editorial critiques published under <em>THE UNWRITTEN</em> banner are protected under international copyright treaties. Moral and economic rights remain shared between the individual contributing authors and THE UNWRITTEN Press.
          </p>
        </section>

        <section className="space-y-4 text-base md:text-lg">
          <h2 className="font-serif text-2xl text-editorial-dark font-medium border-b border-editorial-border pb-2">
            2. Academic Fair Use & Excerpting
          </h2>
          <p>
            You are warmly permitted to quote excerpts of up to 250 words for academic citations, book reviews, critical commentaries, and non-commercial educational instruction, provided clear attribution is given:
          </p>
          <blockquote className="my-4 pl-4 border-l-2 border-editorial-accent italic text-sm font-sans bg-parchment-100 p-3">
            &ldquo;[Author Name], &lsquo;[Article Title]&rsquo;, THE UNWRITTEN Press, [Publication Year], URL.&rdquo;
          </blockquote>
        </section>

        <section className="space-y-4 text-base md:text-lg">
          <h2 className="font-serif text-2xl text-editorial-dark font-medium border-b border-editorial-border pb-2">
            3. Commercial Syndication & Translation Licenses
          </h2>
          <p className="font-sans text-xs md:text-sm text-editorial-muted">
            Reprinting entire articles in print anthologies, syndicated periodicals, or translated volumes requires prior written consent from our syndication desk. Please direct inquiries to <span className="font-mono text-editorial-dark font-semibold">syndication@theunwritten.press</span>.
          </p>
        </section>

        <section className="space-y-4 text-base md:text-lg">
          <h2 className="font-serif text-2xl text-editorial-dark font-medium border-b border-editorial-border pb-2">
            4. Reader Conduct and Civility
          </h2>
          <p className="font-sans text-xs md:text-sm text-editorial-muted">
            We preserve a forum dedicated to courteous intellectual exchange. Letters to the editor containing harassment, hate speech, or bad-faith misrepresentation will not be answered or syndicated.
          </p>
        </section>
      </div>
    </>
  );
};

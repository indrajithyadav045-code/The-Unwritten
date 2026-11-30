import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Coffee, Feather, Shield, Compass, BookOpen, Heart } from 'lucide-react';
import { AUTHORS } from '../lib/initialData';
import { SeoHead } from '../components/common/SeoHead';
import { BuyMeACoffeeModal } from '../components/common/BuyMeACoffeeModal';

export const AboutPage: React.FC = () => {
  const [isCoffeeOpen, setIsCoffeeOpen] = useState(false);

  return (
    <>
      <SeoHead
        title="Our Manifesto & Editorial Ethos — The Unwritten"
        description="The story, mission, and philosophy behind The Unwritten: an independent publication committed to slow journalism, intellectual depth, and aesthetic dignity."
        canonicalUrl="https://the-unwrittens.vercel.app/about"
        keywords={["The Unwritten manifesto", "slow journalism philosophy", "independent journalism mission", "editorial ethos"]}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 md:py-20 space-y-16">
        
        {/* Header Title */}
        <header className="text-center space-y-4 border-b border-editorial-border pb-10">
          <p className="text-[11px] uppercase tracking-[0.25em] text-editorial-accent font-sans font-semibold">
            Our Foundation & Manifesto
          </p>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-editorial-dark font-normal">
            Every Thought Deserves a Story
          </h1>
          <p className="font-serif italic text-lg sm:text-2xl text-editorial-muted max-w-2xl mx-auto leading-relaxed">
            &ldquo;In a world addicted to instantaneous token cascades and ephemeral hot takes, we hold open a quiet sanctuary for deliberate contemplation.&rdquo;
          </p>
        </header>

        {/* Section 1: The Core Problem */}
        <section className="space-y-6 font-serif text-lg leading-relaxed text-editorial-charcoal">
          <h2 className="font-serif text-2xl md:text-3xl text-editorial-dark font-medium border-b border-editorial-border/60 pb-3">
            I. The Crisis of Algorithmic Velocity
          </h2>
          <p className="dropcap">
            The contemporary internet has optimized for velocity at the deliberate expense of depth. Headlines are calibrated not to inform or illuminate, but to agitate the amygdala; essays are condensed into frictionless bullet points; and synthetic language models churn out billions of grammatically immaculate yet spiritually hollow paragraphs every hour.
          </p>
          <p>
            When publication becomes frictionless, discrimination becomes paramount. What is missing from modern intellectual discourse is not more information—it is the courageous refusal to rush to an unexamined conclusion.
          </p>
          <blockquote className="my-8 pl-6 border-l-2 border-editorial-accent italic text-xl md:text-2xl text-editorial-dark">
            &ldquo;We do not measure our success by monthly page impressions or programmatic click-through rates. We measure it by the depth of thought an essay evokes thirty days after it is read.&rdquo;
          </blockquote>
        </section>

        {/* Section 2: The Three Pillars */}
        <section className="space-y-8">
          <h2 className="font-serif text-2xl md:text-3xl text-editorial-dark font-medium border-b border-editorial-border/60 pb-3">
            II. The Three Editorial Pillars
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-white border border-editorial-border rounded-sm space-y-3">
              <div className="w-10 h-10 rounded-full bg-parchment-200 flex items-center justify-center text-editorial-accent">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl font-medium text-editorial-dark">
                Slow Journalism
              </h3>
              <p className="font-sans text-xs text-editorial-muted leading-relaxed">
                We grant our contributing essayists weeks and months—not hours—to draft, verify, consult historical archives, and revise every paragraph until it holds enduring weight.
              </p>
            </div>

            <div className="p-6 bg-white border border-editorial-border rounded-sm space-y-3">
              <div className="w-10 h-10 rounded-full bg-parchment-200 flex items-center justify-center text-editorial-accent">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl font-medium text-editorial-dark">
                Fierce Independence
              </h3>
              <p className="font-sans text-xs text-editorial-muted leading-relaxed">
                We accept no corporate sponsorships, native advertorial placements, or invasive data broker scripts. Our only allegiance is to our readers and the integrity of the work.
              </p>
            </div>

            <div className="p-6 bg-white border border-editorial-border rounded-sm space-y-3">
              <div className="w-10 h-10 rounded-full bg-parchment-200 flex items-center justify-center text-editorial-accent">
                <Feather className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl font-medium text-editorial-dark">
                Aesthetic Restraint
              </h3>
              <p className="font-sans text-xs text-editorial-muted leading-relaxed">
                Typography matters. Whitespace is not empty space; it is breathing room. We treat digital reading as an art form deserving of the same reverence as fine letterpress bookmaking.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Editorial Board */}
        <section className="space-y-8">
          <h2 className="font-serif text-2xl md:text-3xl text-editorial-dark font-medium border-b border-editorial-border/60 pb-3">
            III. The Editorial Board
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {AUTHORS.map(author => (
              <div key={author.id} className="p-6 bg-white border border-editorial-border rounded-sm flex items-start gap-4">
                <img
                  src={author.avatar}
                  alt={author.name}
                  className="w-16 h-16 rounded-full object-cover object-[center_20%] border border-editorial-border flex-shrink-0"
                />
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-lg font-medium text-editorial-dark">
                      {author.name}
                    </h3>
                    {author.isFounder && (
                      <Link to="/founder" className="text-[10px] uppercase font-sans font-semibold px-2 py-0.5 bg-editorial-accent text-white rounded-sm hover:bg-editorial-dark transition-colors">
                        View Founder Profile →
                      </Link>
                    )}
                  </div>
                  <p className="text-xs uppercase tracking-wider font-sans text-editorial-accent font-semibold">
                    {author.role}
                  </p>
                  <p className="font-sans text-xs text-editorial-muted leading-relaxed pt-1">
                    {author.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Support Us CTA Card */}
        <section className="p-8 md:p-10 bg-[#21201D] text-[#FCFAF7] border border-editorial-border text-center space-y-4 rounded-sm">
          <Heart className="w-8 h-8 text-editorial-accent mx-auto" />
          <h3 className="font-display text-2xl md:text-3xl text-white font-medium">
            Join the Circle of Independent Patrons
          </h3>
          <p className="font-serif italic text-sm md:text-base text-parchment-200 max-w-xl mx-auto leading-relaxed">
            By backing THE UNWRITTEN with the price of a single coffee each month, you ensure that honest inquiry remains uncompromised and accessible to all.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => setIsCoffeeOpen(true)}
              className="px-6 py-3 bg-editorial-accent text-white text-xs uppercase tracking-wider font-sans font-semibold hover:bg-white hover:text-editorial-dark transition-colors inline-flex items-center justify-center gap-2"
            >
              <Coffee className="w-4 h-4" />
              <span>Buy Us a Coffee ($5)</span>
            </button>
            <Link
              to="/contact"
              className="px-6 py-3 border border-parchment-300 text-parchment-100 text-xs uppercase tracking-wider font-sans font-medium text-center hover:bg-white/10 transition-colors"
            >
              Send Letter to the Editors
            </Link>
          </div>
        </section>

      </div>

      <BuyMeACoffeeModal isOpen={isCoffeeOpen} onClose={() => setIsCoffeeOpen(false)} />
    </>
  );
};

import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Coffee, ExternalLink, Heart, CheckCircle2, ShieldCheck, HelpCircle, ArrowRight } from 'lucide-react';
import { storage } from '../lib/storage';
import { SeoHead } from '../components/common/SeoHead';

export const SupportUsPage: React.FC = () => {
  const settings = storage.getSettings();
  const buyMeACoffeeUrl = settings.buyMeACoffeeUrl || 'https://buymeacoffee.com/indrajit.yadav';

  const [selectedCount, setSelectedCount] = useState<number>(3);
  const [customAmount, setCustomAmount] = useState<string>('');

  const handleSupport = (count: number) => {
    confetti({
      particleCount: 75,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#A64B2A', '#171615', '#D9D2C5'],
    });

    setTimeout(() => {
      window.open(buyMeACoffeeUrl, '_blank', 'noopener,noreferrer');
    }, 300);
  };

  return (
    <>
      <SeoHead
        title="Patronage & Reader Support — The Unwritten"
        description="Support independent slow journalism, investigative dispatches, and long-form essays. Sponsor writers directly without advertisements or paywalls."
        canonicalUrl="https://the-unwrittens.vercel.app/support-us"
        keywords={["The Unwritten patronage", "support independent journalism", "buy me a coffee Indrajit Yadav", "reader funded journalism"]}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 md:py-20 space-y-16">
        
        {/* Masthead Header */}
        <header className="text-center space-y-4 border-b border-editorial-border pb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-editorial-sepia text-editorial-accent mb-2">
            <Coffee className="w-7 h-7" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-editorial-accent font-sans font-semibold">
            The Patronage Guild
          </p>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-editorial-dark font-normal">
            Sponsor Independent Journalism
          </h1>
          <p className="font-serif italic text-lg sm:text-2xl text-editorial-muted max-w-2xl mx-auto leading-relaxed">
            &ldquo;When literature and journalism are funded directly by readers, the writer’s only loyalty is to truth, beauty, and craft.&rdquo;
          </p>
        </header>

        {/* Why Support Matters */}
        <section className="space-y-6 font-serif text-lg leading-relaxed text-editorial-charcoal">
          <h2 className="font-serif text-2xl md:text-3xl text-editorial-dark font-medium border-b border-editorial-border/60 pb-3">
            Why We Never Use Paywalls or Ad Trackers
          </h2>
          <p className="dropcap">
            The mainstream internet has settled upon two deeply flawed financial models: paywalls that lock away human knowledge behind predatory subscriptions, or programmatic ad networks that surveil your browsing behavior, selling micro-increments of your attention to the highest bidder.
          </p>
          <p>
            At <em>THE UNWRITTEN</em>, all our essays remain open to every student, thinker, and reader on Earth. We can maintain this posture because of readers like you who recognize that quality writing has tangible value and choose to back our writers through Buy Me a Coffee.
          </p>
        </section>

        {/* Tier Cards / Contribution Options */}
        <section className="space-y-6">
          <h2 className="font-serif text-2xl md:text-3xl text-editorial-dark font-medium border-b border-editorial-border/60 pb-3">
            Choose Your Patron Tier
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Tier 1 */}
            <div className="p-6 bg-white border border-editorial-border rounded-sm space-y-4 hover:border-editorial-dark transition-colors flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider font-sans font-semibold text-editorial-muted">
                    Single Dispatch
                  </span>
                  <Coffee className="w-4 h-4 text-editorial-accent" />
                </div>
                <div className="text-3xl font-display font-medium text-editorial-dark">
                  $5 <span className="text-xs font-sans font-normal text-editorial-muted">/ 1 coffee</span>
                </div>
                <p className="text-xs font-sans text-editorial-muted leading-relaxed">
                  Funds the espresso that fuels a midnight revision session for an upcoming philosophical essay.
                </p>
              </div>

              <button
                onClick={() => handleSupport(1)}
                className="w-full py-2.5 bg-editorial-dark text-parchment-50 font-sans text-xs uppercase tracking-wider font-medium hover:bg-editorial-accent transition-colors flex items-center justify-center gap-1.5 shadow-sm"
              >
                <span>Support $5</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
              </button>
            </div>

            {/* Tier 2 (Recommended) */}
            <div className="p-6 bg-[#21201D] text-[#FCFAF7] border-2 border-editorial-accent rounded-sm space-y-4 shadow-lg flex flex-col justify-between relative">
              <div className="absolute -top-3 right-4 px-2 py-0.5 bg-editorial-accent text-white text-[10px] uppercase tracking-widest font-sans font-bold">
                Most Popular
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider font-sans font-semibold text-parchment-300">
                    Monthly Fellow
                  </span>
                  <Coffee className="w-4 h-4 text-editorial-accent" />
                </div>
                <div className="text-3xl font-display font-medium text-white">
                  $15 <span className="text-xs font-sans font-normal text-parchment-300">/ 3 coffees</span>
                </div>
                <p className="text-xs font-sans text-parchment-300 leading-relaxed">
                  Underwrites archival license fees, research database access, and specialized translation honorariums.
                </p>
              </div>

              <button
                onClick={() => handleSupport(3)}
                className="w-full py-3 bg-editorial-accent text-white font-sans text-xs uppercase tracking-wider font-semibold hover:bg-white hover:text-editorial-dark transition-colors flex items-center justify-center gap-1.5 shadow-md"
              >
                <span>Support $15 on BMC</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Tier 3 */}
            <div className="p-6 bg-white border border-editorial-border rounded-sm space-y-4 hover:border-editorial-dark transition-colors flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider font-sans font-semibold text-editorial-muted">
                    Founding Patron
                  </span>
                  <Coffee className="w-4 h-4 text-editorial-accent" />
                </div>
                <div className="text-3xl font-display font-medium text-editorial-dark">
                  $50 <span className="text-xs font-sans font-normal text-editorial-muted">/ 10 coffees</span>
                </div>
                <p className="text-xs font-sans text-editorial-muted leading-relaxed">
                  Directly finances on-location investigative cultural dispatches and long-form documentary photography.
                </p>
              </div>

              <button
                onClick={() => handleSupport(10)}
                className="w-full py-2.5 bg-editorial-dark text-parchment-50 font-sans text-xs uppercase tracking-wider font-medium hover:bg-editorial-accent transition-colors flex items-center justify-center gap-1.5 shadow-sm"
              >
                <span>Support $50</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
              </button>
            </div>

          </div>
        </section>

        {/* Financial Transparency */}
        <section className="p-8 bg-white border border-editorial-border rounded-sm space-y-6">
          <h2 className="font-serif text-2xl text-editorial-dark font-medium border-b border-editorial-border pb-2">
            How Contributions Are Allocated
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs font-sans">
            <div className="space-y-1.5">
              <div className="text-2xl font-display font-semibold text-editorial-accent">70%</div>
              <div className="font-semibold text-editorial-dark">Writer & Artist Honorariums</div>
              <p className="text-editorial-muted">Direct compensation for our essayists, translators, and illustrators.</p>
            </div>
            <div className="space-y-1.5">
              <div className="text-2xl font-display font-semibold text-editorial-accent">20%</div>
              <div className="font-semibold text-editorial-dark">Research & Archival Access</div>
              <p className="text-editorial-muted">Licensing historical photography, academic journals, and field travel.</p>
            </div>
            <div className="space-y-1.5">
              <div className="text-2xl font-display font-semibold text-editorial-accent">10%</div>
              <div className="font-semibold text-editorial-dark">Hosting & Infrastructure</div>
              <p className="text-editorial-muted">Vercel, Supabase, domain registration, and zero-tracker delivery.</p>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="space-y-6">
          <h2 className="font-serif text-2xl md:text-3xl text-editorial-dark font-medium border-b border-editorial-border/60 pb-3">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4 font-sans text-xs divide-y divide-editorial-border">
            <div className="pt-4 first:pt-0 space-y-1">
              <h4 className="font-semibold text-editorial-dark text-sm">
                Is my payment secure?
              </h4>
              <p className="text-editorial-muted leading-relaxed">
                Yes. All transactions are processed through Buy Me a Coffee using industry-standard encrypted Stripe gateways. We never see or store your payment credentials.
              </p>
            </div>
            <div className="pt-4 space-y-1">
              <h4 className="font-semibold text-editorial-dark text-sm">
                Can I support with an alternative payment method?
              </h4>
              <p className="text-editorial-muted leading-relaxed">
                Buy Me a Coffee natively supports Apple Pay, Google Pay, standard credit/debit cards, and PayPal.
              </p>
            </div>
            <div className="pt-4 space-y-1">
              <h4 className="font-semibold text-editorial-dark text-sm">
                Can I submit a one-time contribution instead of recurring?
              </h4>
              <p className="text-editorial-muted leading-relaxed">
                Yes! Every coffee tier on Buy Me a Coffee can be given as a one-off gift or repeated as you see fit.
              </p>
            </div>
          </div>
        </section>

      </div>
    </>
  );
};

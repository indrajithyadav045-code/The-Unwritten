import React from 'react';
import { SeoHead } from '../components/common/SeoHead';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <>
      <SeoHead
        title="Privacy Policy & Data Sovereignty — The Unwritten"
        description="Our commitment to digital privacy, zero tracking scripts, reader data protection, and transparent editorial ethics."
        canonicalUrl="https://the-unwrittens.vercel.app/privacy-policy"
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-12 md:py-20 space-y-10 font-serif leading-relaxed text-editorial-charcoal">
        <header className="border-b border-editorial-border pb-8 text-center space-y-2">
          <p className="text-[11px] uppercase tracking-[0.25em] text-editorial-accent font-sans font-semibold">
            Legal & Ethical Standards
          </p>
          <h1 className="font-display text-3xl md:text-5xl text-editorial-dark font-medium">
            Privacy Policy
          </h1>
          <p className="text-xs font-sans text-editorial-muted">
            Effective Date: November 2026 • Revised for European & Global Data Sovereignty
          </p>
        </header>

        <section className="space-y-4 text-base md:text-lg">
          <h2 className="font-serif text-2xl text-editorial-dark font-medium border-b border-editorial-border pb-2">
            1. Our Fundamental Philosophy on Privacy
          </h2>
          <p className="dropcap">
            At <em>THE UNWRITTEN</em>, we believe reading is a sacred, private act of consciousness. What you read, how long you linger upon a sentence, and where you navigate should never be monetized, profiled, or traded across real-time bidding auction brokers.
          </p>
          <p>
            We do not install invasive third-party tracking pixels (such as Meta Pixel, TikTok Pixel, or behavioral retargeting cookies).
          </p>
        </section>

        <section className="space-y-4 text-base md:text-lg">
          <h2 className="font-serif text-2xl text-editorial-dark font-medium border-b border-editorial-border pb-2">
            2. Information We Collect and Retain
          </h2>
          <div className="space-y-3 font-sans text-xs md:text-sm text-editorial-muted">
            <p>
              <strong className="text-editorial-dark">Newsletter Subscriptions:</strong> If you elect to subscribe to our weekly Sunday Dispatch, we store solely your email address and registration timestamp. You may unsubscribe with a single click at any time.
            </p>
            <p>
              <strong className="text-editorial-dark">Correspondence & Submissions:</strong> When you send a letter or pitch via our contact form, we store your name, email, and letter content solely to evaluate your submission.
            </p>
            <p>
              <strong className="text-editorial-dark">Local Preferences:</strong> Your bookmarks, reading font size, and paper theme selections are stored entirely in your device’s local browser storage (LocalStorage) and are never transmitted to our servers.
            </p>
          </div>
        </section>

        <section className="space-y-4 text-base md:text-lg">
          <h2 className="font-serif text-2xl text-editorial-dark font-medium border-b border-editorial-border pb-2">
            3. Third-Party Integrations
          </h2>
          <p className="font-sans text-xs md:text-sm text-editorial-muted">
            Our only external service integrations are <strong>Buy Me a Coffee</strong> (which handles patronage payments via secure PCI-compliant Stripe infrastructure) and our backend database (Supabase/PostgreSQL). We never sell or exchange subscriber registries.
          </p>
        </section>

        <section className="space-y-4 text-base md:text-lg">
          <h2 className="font-serif text-2xl text-editorial-dark font-medium border-b border-editorial-border pb-2">
            4. Contacting the Data Protection Officer
          </h2>
          <p className="font-sans text-xs md:text-sm text-editorial-muted">
            If you wish to review, correct, or request the immediate deletion of your email address from our subscriber records, please contact:
            <br />
            <span className="font-mono text-editorial-dark font-semibold">privacy@theunwritten.press</span>
          </p>
        </section>
      </div>
    </>
  );
};

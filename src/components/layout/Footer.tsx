import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Coffee, ArrowUp, Github, Mail, Linkedin, Instagram, Globe, ExternalLink } from 'lucide-react';
import { CATEGORIES } from '../../lib/initialData';
import { BuyMeACoffeeModal } from '../common/BuyMeACoffeeModal';
import { NewsletterCard } from '../common/NewsletterCard';

export const Footer: React.FC = () => {
  const [isCoffeeOpen, setIsCoffeeOpen] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#171615] text-[#FCFAF7] border-t border-editorial-border pt-16 pb-12 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Top Newsletter Card Section */}
        <div className="mb-16 pb-16 border-b border-editorial-muted/30">
          <NewsletterCard variant="banner" source="Footer Newsletter Section" />
        </div>

        {/* 4-Column Editorial Directory */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-16 border-b border-editorial-muted/30">
          
          {/* Brand & Manifesto */}
          <div className="lg:col-span-4 space-y-4">
            <h2 className="font-display text-2xl tracking-[0.16em] uppercase text-white font-bold">
              THE UNWRITTEN
            </h2>
            <p className="font-serif italic text-parchment-200 text-sm">
              &ldquo;Every thought deserves a story.&rdquo;
            </p>
            
            {/* Founder Credit Tag */}
            <div className="p-3.5 bg-[#21201D] border border-editorial-muted/30 rounded-sm">
              <p className="text-xs text-parchment-200 font-serif leading-snug">
                An independent publication founded by{' '}
                <Link to="/founder" className="text-white font-semibold underline hover:text-editorial-accent transition-colors">
                  Indrajit Yadav
                </Link>
                .
              </p>
              <p className="text-[11px] text-parchment-400 font-sans mt-1">
                Engineering student, technology enthusiast & aspiring filmmaker.
              </p>
            </div>

            <p className="text-xs text-parchment-300 leading-relaxed font-sans pr-4">
              Committed to slow journalism, philosophical inquiry, analog arts, and the human consequences of technological change. Unfunded by venture capital, unswayed by algorithms.
            </p>

            <div className="pt-2">
              <button
                onClick={() => setIsCoffeeOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-editorial-accent text-white text-xs uppercase tracking-wider font-medium hover:bg-white hover:text-editorial-dark transition-colors"
              >
                <Coffee className="w-3.5 h-3.5" />
                <span>Support on Buy Me a Coffee</span>
              </button>
            </div>
          </div>

          {/* Section 1: Categories */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs uppercase tracking-widest text-parchment-300 font-semibold">
              Editorial Desks
            </h3>
            <ul className="space-y-2 text-xs text-parchment-200">
              {CATEGORIES.map(cat => (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.id}`}
                    className="hover:text-white transition-colors hover:underline"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/categories" className="text-editorial-accent hover:underline font-medium">
                  → Browse All Archives
                </Link>
              </li>
            </ul>
          </div>

          {/* Section 2: Publication Pages */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs uppercase tracking-widest text-parchment-300 font-semibold">
              The Publication
            </h3>
            <ul className="space-y-2 text-xs text-parchment-200">
              <li>
                <Link to="/founder" className="text-white font-semibold hover:text-editorial-accent transition-colors flex items-center gap-1.5">
                  <span>Founder Profile (Indrajit Yadav)</span>
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  Our Mission & Philosophy
                </Link>
              </li>
              <li>
                <Link to="/support-us" className="hover:text-white transition-colors">
                  Patronage & Buy Me a Coffee
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact, Letters & Pitches
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy & Ethics
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  Terms & Syndication Rights
                </Link>
              </li>
            </ul>
          </div>

          {/* Section 3: Founder & Official Presence */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs uppercase tracking-widest text-parchment-300 font-semibold">
              Presence & Founder
            </h3>
            <div className="flex flex-col space-y-2 text-xs text-parchment-200">
              <a
                href="https://indrajityadav.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-white transition-colors font-medium"
              >
                <Globe className="w-3.5 h-3.5 text-editorial-accent" />
                <span>Founder Portfolio</span>
              </a>
              <a
                href="https://www.linkedin.com/in/indrajit-yadav-m"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Linkedin className="w-3.5 h-3.5 text-[#0A66C2]" />
                <span>LinkedIn</span>
              </a>
              <a
                href="https://instagram.com/indrajit.dir"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Instagram className="w-3.5 h-3.5 text-[#E4405F]" />
                <span>@indrajit.dir</span>
              </a>
              <a
                href="https://github.com/indrajithyadav045-code"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Github className="w-3.5 h-3.5" />
                <span>GitHub</span>
              </a>
              <a
                href="mailto:nexarivo.studio@gmail.com"
                className="flex items-center gap-2 hover:text-white transition-colors text-[11px]"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>nexarivo.studio@gmail.com</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Baseline Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-parchment-300 gap-4">
          <p>
            An independent publication founded by <Link to="/founder" className="text-white hover:underline font-medium">Indrajit Yadav</Link>. © {new Date().getFullYear()} THE UNWRITTEN Press. All rights reserved.
          </p>

          <div className="flex items-center gap-6">
            <Link to="/founder" className="hover:text-white transition-colors">
              Founder
            </Link>
            <Link to="/privacy-policy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1.5 hover:text-white transition-colors uppercase tracking-wider font-semibold"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <BuyMeACoffeeModal isOpen={isCoffeeOpen} onClose={() => setIsCoffeeOpen(false)} />
    </footer>
  );
};

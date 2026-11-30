import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Linkedin, Github, Instagram, Globe, Mail, 
  ExternalLink, Sparkles, BookOpen, Film, Cpu, Compass, PenTool 
} from 'lucide-react';
import { Article, Author } from '../types';
import { storage } from '../lib/storage';
import { ArticleCard } from '../components/common/ArticleCard';
import { SeoHead } from '../components/common/SeoHead';
import { BuyMeACoffeeModal } from '../components/common/BuyMeACoffeeModal';

export const FounderPage: React.FC = () => {
  const [founder, setFounder] = useState<Author | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [isCoffeeOpen, setIsCoffeeOpen] = useState(false);

  useEffect(() => {
    const authors = storage.getAuthors();
    const indrajit = authors.find(a => a.isFounder) || authors[0];
    setFounder(indrajit);

    storage.getPublishedArticles().then(all => {
      // Find articles authored by founder
      const byFounder = all.filter(a => a.author.name === indrajit.name || a.author.id === indrajit.id);
      setArticles(byFounder);
    });
  }, []);

  if (!founder) return null;

  const identities = [
    { title: 'Engineering Student', icon: Cpu, desc: 'Systems architecture, computational fundamentals, and rigorous problem solving.' },
    { title: 'Artificial Intelligence Enthusiast', icon: Sparkles, desc: 'Exploring transformer models, cognitive philosophy, and human-AI synthesis.' },
    { title: 'Technology Explorer', icon: Compass, desc: 'Tracking emerging frontiers, decentralized networks, and digital sovereignty.' },
    { title: 'Aspiring Filmmaker', icon: Film, desc: 'Crafting visual rhythm, photochemical aesthetics, and temporal narrative.' },
    { title: 'Creative Writer', icon: PenTool, desc: 'Independent cultural criticism, slow journalism, and long-form philosophical essays.' },
  ];

  return (
    <>
      <SeoHead
        title="Indrajit Yadav — Founder & Editor-in-Chief | The Unwritten"
        description="Profile and published essays of Indrajit Yadav: engineering student, technology enthusiast, aspiring filmmaker, and founder of The Unwritten."
        canonicalUrl="https://the-unwrittens.vercel.app/founder"
        ogImage="https://the-unwrittens.vercel.app/founder-indrajit.jpg"
        ogImageAlt="Indrajit Yadav — Founder of The Unwritten"
        type="profile"
        keywords={["Indrajit Yadav", "The Unwritten founder", "Indrajit Yadav essays", "filmmaker", "technology enthusiast"]}
        profileData={{
          name: "Indrajit Yadav",
          jobTitle: "Founder & Editor-in-Chief",
          image: "https://the-unwrittens.vercel.app/founder-indrajit.jpg",
          sameAs: [
            "https://www.buymeacoffee.com/indrajit.yadav",
            "https://instagram.com/indrajit.dir"
          ]
        }}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-12 md:py-20 space-y-16">
        
        {/* Founder Hero Card */}
        <div className="bg-white border border-editorial-border p-6 md:p-12 rounded-sm shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            
            {/* Portrait Image */}
            <div className="md:col-span-5 space-y-3">
              <div className="aspect-[4/5] overflow-hidden bg-parchment-200 border border-editorial-border rounded-sm relative group">
                <img
                  src={founder.avatar || '/founder-indrajit.jpg'}
                  alt={founder.name}
                  className="w-full h-full object-cover object-[center_20%] editorial-img-hover"
                />
                <div className="absolute bottom-3 left-3 bg-editorial-dark/90 backdrop-blur-sm text-parchment-50 px-3 py-1 text-[10px] uppercase font-sans tracking-widest font-semibold">
                  Founder & Editor-in-Chief
                </div>
              </div>
            </div>

            {/* Biography & Titles */}
            <div className="md:col-span-7 space-y-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.25em] text-editorial-accent font-sans font-semibold mb-1">
                  Publication Leadership
                </p>
                <h1 className="font-display text-3xl sm:text-4xl md:text-5xl text-editorial-dark font-medium">
                  {founder.name}
                </h1>
                <p className="font-serif italic text-base sm:text-lg text-editorial-muted mt-1">
                  Founder & Editor-in-Chief, THE UNWRITTEN
                </p>
              </div>

              <p className="font-serif text-base md:text-lg text-editorial-charcoal leading-relaxed">
                Indrajit Yadav is an engineering student, technology enthusiast, and aspiring filmmaker with a passion for artificial intelligence, storytelling, cinema, and creative exploration.
              </p>

              <p className="font-sans text-xs md:text-sm text-editorial-muted leading-relaxed">
                He founded <strong>THE UNWRITTEN</strong> as an independent digital publication to explore ideas, share knowledge, document perspectives, and create meaningful conversations around technology, culture, creativity, and society. His vision is to build a platform where curiosity meets creativity and every perspective gets an opportunity to be heard.
              </p>

              {/* Direct Links & Social Presence */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  href="https://indrajityadav.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-sans font-medium bg-editorial-dark text-parchment-50 hover:bg-editorial-accent transition-colors"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Personal Portfolio</span>
                  <ExternalLink className="w-3 h-3 opacity-70" />
                </a>

                <a
                  href="https://www.linkedin.com/in/indrajit-yadav-m"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-sans font-medium border border-editorial-border bg-white text-editorial-dark hover:border-editorial-dark transition-colors"
                >
                  <Linkedin className="w-3.5 h-3.5 text-[#0A66C2]" />
                  <span>LinkedIn</span>
                </a>

                <a
                  href="https://github.com/indrajithyadav045-code"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-sans font-medium border border-editorial-border bg-white text-editorial-dark hover:border-editorial-dark transition-colors"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>GitHub</span>
                </a>

                <a
                  href="https://instagram.com/indrajit.dir"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-sans font-medium border border-editorial-border bg-white text-editorial-dark hover:border-editorial-dark transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5 text-[#E4405F]" />
                  <span>@indrajit.dir</span>
                </a>

                <a
                  href={`mailto:${founder.email}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-sans font-medium border border-editorial-border bg-white text-editorial-dark hover:border-editorial-dark transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email Founder</span>
                </a>

                <a href="https://www.buymeacoffee.com/indrajit.yadav" target="_blank" rel="noopener noreferrer">
                  <img
                    src="https://img.buymeacoffee.com/button-api/?text=Buy Me A Coffe&emoji=☕&slug=indrajit.yadav&button_colour=FFDD00&font_colour=000000&font_family=Comic&outline_colour=000000&coffee_colour=ffffff"
                    alt="Buy me a coffee"
                  />
                </a>
              </div>

            </div>

          </div>
        </div>

        {/* Professional Identities Grid */}
        <section className="space-y-6">
          <div className="border-b border-editorial-border pb-3">
            <span className="text-[11px] uppercase tracking-widest text-editorial-accent font-sans font-semibold">
              Areas of Practice & Exploration
            </span>
            <h2 className="font-display text-2xl md:text-3xl text-editorial-dark font-medium mt-1">
              Professional Identity & Disciplines
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {identities.map((item) => {
              const IconComp = item.icon;
              return (
                <div key={item.title} className="p-5 bg-white border border-editorial-border rounded-sm space-y-2">
                  <div className="w-9 h-9 rounded-full bg-parchment-200 text-editorial-accent flex items-center justify-center">
                    <IconComp className="w-4 h-4" />
                  </div>
                  <h3 className="font-serif text-lg font-medium text-editorial-dark">
                    {item.title}
                  </h3>
                  <p className="font-sans text-xs text-editorial-muted leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Published Articles by Indrajit Yadav */}
        <section className="space-y-6">
          <div className="border-b border-editorial-border pb-3 flex items-center justify-between">
            <div>
              <span className="text-[11px] uppercase tracking-widest text-editorial-accent font-sans font-semibold">
                Curated Bibliography
              </span>
              <h2 className="font-display text-2xl md:text-3xl text-editorial-dark font-medium mt-1">
                Articles & Essays by Indrajit Yadav
              </h2>
            </div>
            <span className="text-xs font-sans text-editorial-muted">
              {articles.length} {articles.length === 1 ? 'Essay' : 'Essays'}
            </span>
          </div>

          {articles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} variant="standard" />
              ))}
            </div>
          ) : (
            <div className="py-12 text-center bg-white border border-editorial-border p-6 rounded-sm">
              <p className="font-serif italic text-sm text-editorial-muted">
                Inaugural essays by Indrajit Yadav are currently in final preparation and will be published shortly.
              </p>
            </div>
          )}
        </section>

      </div>

      <BuyMeACoffeeModal isOpen={isCoffeeOpen} onClose={() => setIsCoffeeOpen(false)} />
    </>
  );
};

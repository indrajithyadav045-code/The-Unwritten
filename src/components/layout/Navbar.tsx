import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Coffee, Menu, X, User } from 'lucide-react';
import { CATEGORIES } from '../../lib/initialData';
import { SearchModal } from '../common/SearchModal';
import { BuyMeACoffeeModal } from '../common/BuyMeACoffeeModal';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCoffeeOpen, setIsCoffeeOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const currentDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  return (
    <header className="border-b border-editorial-border bg-[#FAF7F2] sticky top-0 z-40 transition-colors">
      {/* Top Bar: Date, Founder Link, Tagline, Quick Links */}
      <div className="border-b border-editorial-border/60 py-1 px-4 sm:px-8 text-[11px] font-sans text-editorial-muted flex items-center justify-between">
        <div className="hidden md:flex items-center gap-4">
          <span>{currentDate}</span>
          <span className="text-editorial-border">•</span>
          <span className="italic font-serif">Independent Journal of Arts, Thought & Technology</span>
          <span className="text-editorial-border">•</span>
          <Link to="/founder" className="hover:text-editorial-dark font-medium transition-colors">
            Founded by Indrajit Yadav
          </Link>
        </div>

        <div className="flex items-center gap-4 ml-auto">
          <Link to="/about" className="hover:text-editorial-dark transition-colors">
            Manifesto
          </Link>
          <span>•</span>
          <Link to="/founder" className="hover:text-editorial-dark transition-colors font-medium flex items-center gap-1">
            <User className="w-3 h-3 text-editorial-accent" />
            <span>Founder</span>
          </Link>
          <span>•</span>
          <Link to="/support-us" className="text-editorial-accent hover:underline font-medium">
            Support
          </Link>
        </div>
      </div>

      {/* Main Masthead Header */}
      <div className="py-3.5 md:py-4 px-4 sm:px-8 flex items-center justify-between border-b border-editorial-border">
        {/* Left Action / Search Button */}
        <div className="flex items-center gap-3 w-1/3">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="flex items-center gap-2 text-xs font-sans uppercase tracking-wider text-editorial-muted hover:text-editorial-dark transition-colors py-1 px-2 border border-transparent hover:border-editorial-border rounded-sm"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Search</span>
          </button>
        </div>

        {/* Brand Centerpiece */}
        <div className="text-center w-auto">
          <Link to="/" className="inline-block group">
            <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-[0.16em] text-editorial-dark uppercase transition-opacity group-hover:opacity-90">
              THE UNWRITTEN
            </h1>
            <p className="font-serif italic text-xs text-editorial-muted tracking-wide mt-0.5">
              Every thought deserves a story.
            </p>
          </Link>
        </div>

        {/* Right Actions: Buy Me Coffee + Mobile Menu */}
        <div className="flex items-center justify-end gap-2.5 w-1/3">
          <button
            onClick={() => setIsCoffeeOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs uppercase tracking-wider font-sans font-medium text-parchment-50 bg-editorial-dark hover:bg-editorial-accent transition-colors shadow-sm"
          >
            <Coffee className="w-3.5 h-3.5 text-parchment-100" />
            <span>Support</span>
          </button>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1.5 text-editorial-dark md:hidden hover:bg-parchment-200/50 rounded-sm"
            aria-label="Toggle Navigation Menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Primary Category Navigation Bar */}
      <nav className="hidden md:block py-1.5 px-4 sm:px-8 overflow-x-auto no-scrollbar">
        <ul className="flex items-center justify-center gap-6 lg:gap-8 text-xs font-sans uppercase tracking-widest text-editorial-muted whitespace-nowrap">
          <li>
            <Link
              to="/"
              className={`hover:text-editorial-dark pb-1 transition-colors ${
                location.pathname === '/' ? 'text-editorial-dark font-bold border-b border-editorial-dark' : ''
              }`}
            >
              Dispatch
            </Link>
          </li>
          <li>
            <Link
              to="/articles"
              className={`hover:text-editorial-dark pb-1 transition-colors ${
                location.pathname === '/articles' ? 'text-editorial-dark font-bold border-b border-editorial-dark' : ''
              }`}
            >
              All Articles
            </Link>
          </li>
          {CATEGORIES.map(cat => (
            <li key={cat.id}>
              <Link
                to={`/category/${cat.id}`}
                className={`hover:text-editorial-dark pb-1 transition-colors ${
                  location.pathname === `/category/${cat.id}`
                    ? 'text-editorial-dark font-bold border-b border-editorial-dark'
                    : ''
                }`}
              >
                {cat.name.replace(' & ', ' / ')}
              </Link>
            </li>
          ))}
          <li>
            <Link
              to="/founder"
              className={`hover:text-editorial-dark pb-1 transition-colors font-medium ${
                location.pathname === '/founder'
                  ? 'text-editorial-dark font-bold border-b border-editorial-dark'
                  : ''
              }`}
            >
              Founder
            </Link>
          </li>
          <li>
            <Link
              to="/categories"
              className={`text-editorial-accent hover:underline pb-1 transition-colors ${
                location.pathname === '/categories' ? 'font-bold' : ''
              }`}
            >
              Archives
            </Link>
          </li>
        </ul>
      </nav>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-b border-editorial-border bg-[#FCFAF7] p-6 space-y-6 animate-fade-in">
          <div className="space-y-1">
            <p className="text-[10px] uppercase tracking-widest text-editorial-muted font-sans font-semibold">
              Primary Navigation
            </p>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                to="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2 text-sm font-sans font-medium text-editorial-dark hover:text-editorial-accent"
              >
                Frontpage
              </Link>
              <Link
                to="/articles"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2 text-sm font-sans font-medium text-editorial-dark hover:text-editorial-accent"
              >
                All Articles
              </Link>
              <Link
                to="/founder"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2 text-sm font-sans font-bold text-editorial-accent hover:underline"
              >
                Founder (Indrajit)
              </Link>
              <Link
                to="/categories"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2 text-sm font-sans font-medium text-editorial-dark hover:text-editorial-accent"
              >
                All Categories
              </Link>
              <Link
                to="/about"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2 text-sm font-sans font-medium text-editorial-dark hover:text-editorial-accent"
              >
                About The Journal
              </Link>
              <Link
                to="/support-us"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2 text-sm font-sans font-medium text-editorial-accent font-semibold"
              >
                Support Us (Coffee)
              </Link>
              <Link
                to="/contact"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2 text-sm font-sans font-medium text-editorial-dark hover:text-editorial-accent"
              >
                Letters & Pitches
              </Link>
            </div>
          </div>

          <div className="pt-4 border-t border-editorial-border space-y-2">
            <p className="text-[10px] uppercase tracking-widest text-editorial-muted font-sans font-semibold">
              Editorial Categories
            </p>
            <div className="flex flex-col space-y-2">
              {CATEGORIES.map(cat => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.id}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-xs font-sans text-editorial-muted hover:text-editorial-dark"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-editorial-border flex items-center justify-between">
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsSearchOpen(true);
              }}
              className="flex items-center gap-2 text-xs font-sans uppercase tracking-wider text-editorial-muted hover:text-editorial-dark"
            >
              <Search className="w-4 h-4" />
              <span>Search Database</span>
            </button>
          </div>
        </div>
      )}

      {/* Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Buy Me a Coffee Modal */}
      <BuyMeACoffeeModal isOpen={isCoffeeOpen} onClose={() => setIsCoffeeOpen(false)} />
    </header>
  );
};

import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Coffee, Heart, ExternalLink, X, Check } from 'lucide-react';
import { storage } from '../../lib/storage';

interface BuyMeACoffeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  articleTitle?: string;
}

export const BuyMeACoffeeModal: React.FC<BuyMeACoffeeModalProps> = ({
  isOpen,
  onClose,
  articleTitle,
}) => {
  const settings = storage.getSettings();
  const [selectedTiers, setSelectedTiers] = useState<number>(1);
  const [patronNote, setPatronNote] = useState<string>('');
  const [isCopied, setIsCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const coffeeAmount = selectedTiers * (settings.coffeePrice || 5);
  const buyMeACoffeeUrl = settings.buyMeACoffeeUrl || 'https://buymeacoffee.com/indrajit.yadav';

  const handleCelebrate = () => {
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#171615', '#A64B2A', '#8B6A2B', '#E7E2D8'],
    });
  };

  const handleDirectRedirect = () => {
    handleCelebrate();
    setTimeout(() => {
      window.open(buyMeACoffeeUrl, '_blank', 'noopener,noreferrer');
    }, 350);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-editorial-dark/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="relative w-full max-w-lg bg-[#FCFAF7] border border-editorial-border shadow-2xl p-6 md:p-8 rounded-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-editorial-muted hover:text-editorial-dark transition-colors"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-editorial-sepia text-editorial-accent mb-3">
            <Coffee className="w-6 h-6" />
          </div>
          <p className="text-xs uppercase tracking-widest text-editorial-muted font-sans mb-1 font-semibold">
            Patronage & Editorial Independence
          </p>
          <h2 className="text-2xl md:text-3xl font-display font-medium text-editorial-dark">
            Support THE UNWRITTEN
          </h2>
          {articleTitle && (
            <p className="text-xs text-editorial-muted mt-2 italic max-w-md mx-auto truncate">
              Inspired by: &ldquo;{articleTitle}&rdquo;
            </p>
          )}
        </div>

        <p className="text-sm text-editorial-muted text-center font-sans leading-relaxed mb-6">
          We operate free from corporate sponsors, paywalls, and intrusive advertising trackers. 
          Every contribution directly finances deep investigative research, original essays, and honest long-form cultural critique.
        </p>

        {/* Coffee Selector Tiers */}
        <div className="mb-6">
          <label className="block text-xs uppercase tracking-wider text-editorial-muted font-sans font-semibold mb-3 text-center">
            Select Your Contribution
          </label>
          <div className="grid grid-cols-4 gap-2.5">
            {[1, 3, 5, 10].map((count) => {
              const amount = count * settings.coffeePrice;
              const isSelected = selectedTiers === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => setSelectedTiers(count)}
                  className={`p-3 text-center border transition-all ${
                    isSelected
                      ? 'border-editorial-dark bg-editorial-dark text-parchment-50 shadow-sm'
                      : 'border-editorial-border bg-white text-editorial-dark hover:border-editorial-muted'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Coffee className={`w-3.5 h-3.5 ${isSelected ? 'text-parchment-100' : 'text-editorial-accent'}`} />
                    <span className="text-xs font-mono font-medium">×{count}</span>
                  </div>
                  <div className="text-sm font-semibold">${amount}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Note / Message */}
        <div className="mb-6">
          <label className="block text-xs uppercase tracking-wider text-editorial-muted font-sans font-semibold mb-2">
            Optional Note for the Editorial Board
          </label>
          <input
            type="text"
            value={patronNote}
            onChange={(e) => setPatronNote(e.target.value)}
            placeholder="Share what moved you or an idea you wish to see explored..."
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-editorial-border text-editorial-dark placeholder:text-editorial-muted/60 focus:outline-none focus:border-editorial-dark"
          />
        </div>

        {/* Primary CTA Button */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={handleDirectRedirect}
            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-editorial-dark text-parchment-50 font-sans text-sm font-medium tracking-wide uppercase hover:bg-editorial-accent transition-colors shadow-sm"
          >
            <Coffee className="w-4 h-4" />
            <span>Support with ${coffeeAmount} on Buy Me a Coffee</span>
            <ExternalLink className="w-3.5 h-3.5 ml-1 opacity-70" />
          </button>

          <p className="text-[11px] text-center text-editorial-muted font-sans">
            Secure external checkout powered by{' '}
            <a 
              href={buyMeACoffeeUrl}
              target="_blank" 
              rel="noopener noreferrer" 
              className="underline hover:text-editorial-dark font-medium"
            >
              Buy Me a Coffee
            </a>
            . Transparent and privacy-respecting.
          </p>
        </div>
      </div>
    </div>
  );
};

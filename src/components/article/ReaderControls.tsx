import React from 'react';
import { Type, Moon, Sun, BookOpen } from 'lucide-react';

interface ReaderControlsProps {
  fontSize: 'sm' | 'base' | 'lg';
  setFontSize: (size: 'sm' | 'base' | 'lg') => void;
  readingTheme: 'parchment' | 'pure-white' | 'charcoal';
  setReadingTheme: (theme: 'parchment' | 'pure-white' | 'charcoal') => void;
}

export const ReaderControls: React.FC<ReaderControlsProps> = ({
  fontSize,
  setFontSize,
  readingTheme,
  setReadingTheme,
}) => {
  return (
    <div className="flex items-center justify-between py-3 px-4 bg-white border border-editorial-border font-sans text-xs">
      {/* Font Size Selector */}
      <div className="flex items-center gap-2">
        <span className="text-editorial-muted uppercase tracking-wider text-[11px] font-medium hidden sm:inline">
          Type Size:
        </span>
        <div className="flex items-center border border-editorial-border">
          <button
            onClick={() => setFontSize('sm')}
            className={`px-2.5 py-1 text-xs transition-colors ${
              fontSize === 'sm' ? 'bg-editorial-dark text-parchment-50' : 'text-editorial-dark hover:bg-parchment-100'
            }`}
            title="Small text"
          >
            A-
          </button>
          <button
            onClick={() => setFontSize('base')}
            className={`px-2.5 py-1 text-xs border-x border-editorial-border transition-colors ${
              fontSize === 'base' ? 'bg-editorial-dark text-parchment-50' : 'text-editorial-dark hover:bg-parchment-100'
            }`}
            title="Standard text"
          >
            A
          </button>
          <button
            onClick={() => setFontSize('lg')}
            className={`px-2.5 py-1 text-xs font-semibold transition-colors ${
              fontSize === 'lg' ? 'bg-editorial-dark text-parchment-50' : 'text-editorial-dark hover:bg-parchment-100'
            }`}
            title="Large comfortable text"
          >
            A+
          </button>
        </div>
      </div>

      {/* Reading Background Palette */}
      <div className="flex items-center gap-2">
        <span className="text-editorial-muted uppercase tracking-wider text-[11px] font-medium hidden sm:inline">
          Paper Tone:
        </span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setReadingTheme('parchment')}
            className={`w-5 h-5 rounded-full border bg-[#FAF7F2] transition-transform ${
              readingTheme === 'parchment' ? 'scale-110 ring-2 ring-editorial-dark' : 'border-editorial-border'
            }`}
            title="Parchment (Warm Editorial)"
          />
          <button
            onClick={() => setReadingTheme('pure-white')}
            className={`w-5 h-5 rounded-full border bg-white transition-transform ${
              readingTheme === 'pure-white' ? 'scale-110 ring-2 ring-editorial-dark' : 'border-editorial-border'
            }`}
            title="Pure White"
          />
          <button
            onClick={() => setReadingTheme('charcoal')}
            className={`w-5 h-5 rounded-full border bg-[#1E1E1C] transition-transform ${
              readingTheme === 'charcoal' ? 'scale-110 ring-2 ring-editorial-accent' : 'border-editorial-border'
            }`}
            title="Night Charcoal"
          />
        </div>
      </div>
    </div>
  );
};

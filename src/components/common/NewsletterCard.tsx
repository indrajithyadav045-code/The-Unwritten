import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Mail, CheckCircle, ArrowRight, Loader2 } from 'lucide-react';
import { storage } from '../../lib/storage';

interface NewsletterCardProps {
  variant?: 'inline' | 'card' | 'minimal' | 'banner';
  source?: string;
}

export const NewsletterCard: React.FC<NewsletterCardProps> = ({
  variant = 'card',
  source = 'Editorial Newsletter Section',
}) => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus('loading');
    try {
      const res = await storage.addSubscriber(email, source);
      if (res.success) {
        setStatus('success');
        setMessage(res.message);
        setEmail('');
        confetti({
          particleCount: 50,
          spread: 50,
          origin: { y: 0.7 },
          colors: ['#171615', '#A64B2A', '#D9D2C5'],
        });
      } else {
        setStatus('error');
        setMessage(res.message);
      }
    } catch {
      setStatus('error');
      setMessage('A temporary error occurred. Please try again.');
    }
  };

  if (variant === 'minimal') {
    return (
      <form onSubmit={handleSubmit} className="w-full">
        <div className="flex border border-editorial-border focus-within:border-editorial-dark bg-white">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address..."
            disabled={status === 'loading' || status === 'success'}
            className="w-full px-3.5 py-2.5 text-xs font-sans text-editorial-dark placeholder:text-editorial-muted/60 bg-transparent focus:outline-none"
            required
          />
          <button
            type="submit"
            disabled={status === 'loading' || status === 'success'}
            className="px-4 py-2.5 bg-editorial-dark text-parchment-50 text-xs uppercase tracking-wider font-sans font-medium hover:bg-editorial-accent transition-colors flex items-center justify-center flex-shrink-0"
          >
            {status === 'loading' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : status === 'success' ? (
              <CheckCircle className="w-3.5 h-3.5" />
            ) : (
              'Join'
            )}
          </button>
        </div>
        {message && (
          <p className={`text-[11px] mt-1.5 ${status === 'error' ? 'text-red-600' : 'text-emerald-700'}`}>
            {message}
          </p>
        )}
      </form>
    );
  }

  return (
    <div className={`relative overflow-hidden border border-editorial-border ${
      variant === 'banner' ? 'bg-[#21201D] text-[#FCFAF7] p-8 md:p-12' : 'bg-white p-6 md:p-10'
    }`}>
      <div className="max-w-xl mx-auto text-center">
        <div className="inline-flex items-center justify-center w-10 h-10 rounded-full mb-4 bg-parchment-200/50 text-editorial-dark">
          <Mail className="w-5 h-5" />
        </div>
        
        <p className="text-xs uppercase tracking-widest font-sans font-semibold mb-2 text-editorial-accent">
          The Sunday Dispatch
        </p>

        <h3 className={`text-2xl md:text-3xl font-display font-medium mb-3 ${
          variant === 'banner' ? 'text-white' : 'text-editorial-dark'
        }`}>
          Reflections Delivered Without Clutter
        </h3>

        <p className={`text-sm font-sans leading-relaxed mb-6 ${
          variant === 'banner' ? 'text-parchment-200' : 'text-editorial-muted'
        }`}>
          Once a week, we curate one singular essay, three recommended books, and a quiet meditation on art, science, or culture. No marketing algorithms, no spam.
        </p>

        {status === 'success' ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-sm text-sm font-sans flex items-center justify-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{message}</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your preferred email address..."
              disabled={status === 'loading'}
              required
              className="flex-1 px-4 py-3 text-sm font-sans bg-parchment-50 border border-editorial-border text-editorial-dark placeholder:text-editorial-muted/60 focus:outline-none focus:border-editorial-dark"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="px-6 py-3 bg-editorial-dark text-parchment-50 font-sans text-xs uppercase tracking-wider font-medium hover:bg-editorial-accent transition-colors flex items-center justify-center gap-2 whitespace-nowrap shadow-sm"
            >
              {status === 'loading' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Subscribing...</span>
                </>
              ) : (
                <>
                  <span>Subscribe</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        )}

        {status === 'error' && (
          <p className="text-xs text-red-500 mt-2 font-sans">{message}</p>
        )}

        <p className="text-[11px] text-editorial-muted/80 mt-4 font-sans">
          Join over 14,000 discerning thinkers. Free forever. Unsubscribe with one click anytime.
        </p>
      </div>
    </div>
  );
};

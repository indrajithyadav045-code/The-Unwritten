import React, { useState } from 'react';
import { Share2, Copy, Check, Twitter, Linkedin, Facebook } from 'lucide-react';
import { copyToClipboard } from '../../lib/utils';

interface ShareButtonProps {
  title: string;
  url?: string;
  className?: string;
}

export const ShareButton: React.FC<ShareButtonProps> = ({ title, url, className = '' }) => {
  const [copied, setCopied] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const shareUrl = url || window.location.href;

  const handleCopy = async () => {
    const success = await copyToClipboard(shareUrl);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          url: shareUrl,
        });
      } catch {
        // User cancelled or share failed
      }
    } else {
      setShowDropdown(!showDropdown);
    }
  };

  const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `"${title}" via @theunwritten`
  )}&url=${encodeURIComponent(shareUrl)}`;

  const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    shareUrl
  )}`;

  return (
    <div className={`relative inline-block ${className}`}>
      <div className="flex items-center gap-1.5">
        <button
          onClick={handleNativeShare}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-sans uppercase tracking-wider text-editorial-dark border border-editorial-border hover:border-editorial-dark bg-white transition-colors"
          title="Share this essay"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Share</span>
        </button>

        <button
          onClick={handleCopy}
          className="p-2 text-xs font-sans text-editorial-dark border border-editorial-border hover:border-editorial-dark bg-white transition-colors"
          title={copied ? 'Link Copied!' : 'Copy Link'}
        >
          {copied ? (
            <span className="flex items-center gap-1 text-emerald-700">
              <Check className="w-3.5 h-3.5" />
            </span>
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-48 bg-white border border-editorial-border shadow-lg p-2 z-30 space-y-1">
          <a
            href={tweetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 text-xs font-sans text-editorial-dark hover:bg-parchment-100 transition-colors"
          >
            <Twitter className="w-3.5 h-3.5" />
            <span>Share on Twitter / X</span>
          </a>
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 text-xs font-sans text-editorial-dark hover:bg-parchment-100 transition-colors"
          >
            <Linkedin className="w-3.5 h-3.5" />
            <span>Share on LinkedIn</span>
          </a>
          <button
            onClick={handleCopy}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-sans text-editorial-dark hover:bg-parchment-100 transition-colors text-left"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{copied ? 'Copied to Clipboard' : 'Copy Direct Link'}</span>
          </button>
        </div>
      )}
    </div>
  );
};

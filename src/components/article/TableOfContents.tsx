import React, { useState, useEffect } from 'react';
import { AlignLeft, ChevronDown, ChevronRight } from 'lucide-react';

interface TocItem {
  id: string;
  text: string;
  level: number;
}

interface TableOfContentsProps {
  content: string;
}

export const TableOfContents: React.FC<TableOfContentsProps> = ({ content }) => {
  const [headings, setHeadings] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  useEffect(() => {
    // Parse markdown headers (## and ###)
    const lines = content.split('\n');
    const items: TocItem[] = [];

    lines.forEach(line => {
      const match = line.match(/^(#{2,3})\s+(.*)$/);
      if (match) {
        const level = match[1].length;
        const text = match[2].trim().replace(/\*|_|`/g, '');
        const id = text
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s+/g, '-');
        items.push({ id, text, level });
      }
    });

    setHeadings(items);
  }, [content]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-80px 0px -60% 0px' }
    );

    headings.forEach((heading) => {
      const el = document.getElementById(heading.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length < 2) return null;

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -90;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <nav className="p-4 md:p-5 border border-editorial-border bg-white rounded-sm my-6 font-sans">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between text-xs uppercase tracking-widest text-editorial-dark font-semibold pb-2 border-b border-editorial-border"
      >
        <span className="flex items-center gap-2">
          <AlignLeft className="w-3.5 h-3.5 text-editorial-accent" />
          Table of Contents
        </span>
        {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
      </button>

      {isExpanded && (
        <ul className="mt-3 space-y-2 text-xs">
          {headings.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li
                key={item.id}
                style={{ paddingLeft: `${(item.level - 2) * 14}px` }}
              >
                <button
                  type="button"
                  onClick={() => scrollToHeading(item.id)}
                  className={`text-left transition-colors hover:text-editorial-accent leading-relaxed ${
                    isActive
                      ? 'text-editorial-accent font-semibold'
                      : 'text-editorial-muted'
                  }`}
                >
                  {item.text}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </nav>
  );
};

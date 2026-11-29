import React from 'react';

interface MarkdownRendererProps {
  content: string;
  fontSize?: 'sm' | 'base' | 'lg';
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, fontSize = 'base' }) => {
  // Parse markdown lines into structured elements
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeBuffer: string[] = [];
  let codeLang = '';
  let inList = false;
  let listItems: string[] = [];
  let isOrderedList = false;

  const flushList = () => {
    if (listItems.length > 0) {
      if (isOrderedList) {
        elements.push(
          <ol key={`ol-${elements.length}`} className="my-6 space-y-2 list-decimal list-inside text-editorial-muted font-sans pl-2">
            {listItems.map((item, idx) => (
              <li key={idx} className="leading-relaxed">
                <span className="text-editorial-dark" dangerouslySetInnerHTML={{ __html: formatInline(item) }} />
              </li>
            ))}
          </ol>
        );
      } else {
        elements.push(
          <ul key={`ul-${elements.length}`} className="my-6 space-y-2 list-disc list-inside text-editorial-muted font-sans pl-2">
            {listItems.map((item, idx) => (
              <li key={idx} className="leading-relaxed">
                <span className="text-editorial-dark" dangerouslySetInnerHTML={{ __html: formatInline(item) }} />
              </li>
            ))}
          </ul>
        );
      }
      listItems = [];
      inList = false;
    }
  };

  const formatInline = (text: string): string => {
    return text
      // Bold
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-editorial-dark">$1</strong>')
      // Italic
      .replace(/\*(.*?)\*/g, '<em class="italic font-serif">$1</em>')
      // Code
      .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 font-mono text-xs bg-parchment-200 text-editorial-dark rounded-sm">$1</code>');
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Code block
    if (line.startsWith('```')) {
      if (inCodeBlock) {
        // End code block
        elements.push(
          <div key={`code-${elements.length}`} className="my-8 rounded-sm bg-[#1E1E1C] text-parchment-100 p-5 font-mono text-xs md:text-sm overflow-x-auto border border-editorial-border shadow-inner">
            {codeLang && (
              <div className="text-[10px] uppercase tracking-widest text-parchment-400 mb-2 font-sans select-none border-b border-editorial-muted/30 pb-1">
                {codeLang}
              </div>
            )}
            <pre className="leading-relaxed">
              <code>{codeBuffer.join('\n')}</code>
            </pre>
          </div>
        );
        codeBuffer = [];
        inCodeBlock = false;
        codeLang = '';
      } else {
        flushList();
        inCodeBlock = true;
        codeLang = line.replace('```', '').trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeBuffer.push(line);
      continue;
    }

    // Unordered list
    if (line.match(/^[-*]\s+/)) {
      if (!inList || isOrderedList) {
        flushList();
        inList = true;
        isOrderedList = false;
      }
      listItems.push(line.replace(/^[-*]\s+/, ''));
      continue;
    }

    // Ordered list
    if (line.match(/^\d+\.\s+/)) {
      if (!inList || !isOrderedList) {
        flushList();
        inList = true;
        isOrderedList = true;
      }
      listItems.push(line.replace(/^\d+\.\s+/, ''));
      continue;
    }

    flushList();

    // Empty line
    if (!line.trim()) {
      continue;
    }

    // Headings (H2)
    if (line.startsWith('## ')) {
      const text = line.replace('## ', '').trim();
      const id = text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
      elements.push(
        <h2
          id={id}
          key={`h2-${elements.length}`}
          className="font-serif text-2xl md:text-3xl text-editorial-dark font-medium mt-12 mb-4 pt-6 border-t border-editorial-border/60 scroll-mt-24"
        >
          {text}
        </h2>
      );
      continue;
    }

    // Headings (H3)
    if (line.startsWith('### ')) {
      const text = line.replace('### ', '').trim();
      const id = text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
      elements.push(
        <h3
          id={id}
          key={`h3-${elements.length}`}
          className="font-serif text-xl md:text-2xl text-editorial-dark font-normal mt-8 mb-3 scroll-mt-24"
        >
          {text}
        </h3>
      );
      continue;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      const quoteText = line.replace('> ', '').trim();
      elements.push(
        <blockquote
          key={`quote-${elements.length}`}
          className="my-8 pl-6 border-l-2 border-editorial-accent italic font-serif text-xl md:text-2xl text-editorial-dark/90 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: formatInline(quoteText) }}
        />
      );
      continue;
    }

    // Standard paragraph with Dropcap on the first paragraph
    const isFirstParagraph = elements.length === 0;
    const sizeClasses = {
      sm: 'text-base leading-relaxed',
      base: 'text-lg md:text-xl leading-[1.85]',
      lg: 'text-xl md:text-2xl leading-[1.95]',
    }[fontSize];

    elements.push(
      <p
        key={`p-${elements.length}`}
        className={`my-6 font-serif text-editorial-charcoal ${sizeClasses} ${isFirstParagraph ? 'dropcap' : ''}`}
        dangerouslySetInnerHTML={{ __html: formatInline(line) }}
      />
    );
  }

  flushList();

  return <div className="editorial-prose">{elements}</div>;
};

import React, { useEffect } from 'react';
import { SeoMetadata } from '../../types';

interface SeoHeadProps {
  title?: string;
  description?: string;
  ogImage?: string;
  canonicalUrl?: string;
  type?: 'website' | 'article';
  articleData?: {
    publishedTime?: string;
    modifiedTime?: string;
    authorName?: string;
    section?: string;
    tags?: string[];
  };
  seo?: SeoMetadata;
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  title = 'THE UNWRITTEN — Every thought deserves a story',
  description = 'A premium independent digital publication exploring technology, art, cinema, science, philosophy, and human culture.',
  ogImage = 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1600&q=80',
  canonicalUrl,
  type = 'website',
  articleData,
  seo,
}) => {
  const finalTitle = seo?.metaTitle || (title.includes('THE UNWRITTEN') ? title : `${title} — THE UNWRITTEN`);
  const finalDescription = seo?.metaDescription || description;
  const finalOgImage = seo?.ogImage || ogImage;
  const finalUrl = seo?.canonicalUrl || canonicalUrl || window.location.href;

  useEffect(() => {
    // Document Title
    document.title = finalTitle;

    // Helper to set or create meta tag
    const setMetaTag = (attribute: string, attrValue: string, content: string) => {
      let meta = document.querySelector(`meta[${attribute}="${attrValue}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attribute, attrValue);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    setMetaTag('name', 'description', finalDescription);
    setMetaTag('property', 'og:title', finalTitle);
    setMetaTag('property', 'og:description', finalDescription);
    setMetaTag('property', 'og:image', finalOgImage);
    setMetaTag('property', 'og:url', finalUrl);
    setMetaTag('property', 'og:type', type);
    setMetaTag('name', 'twitter:title', finalTitle);
    setMetaTag('name', 'twitter:description', finalDescription);
    setMetaTag('name', 'twitter:image', finalOgImage);
    setMetaTag('name', 'twitter:card', 'summary_large_image');

    // Canonical link
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', finalUrl);

    // JSON-LD Structured Data
    const existingScript = document.getElementById('json-ld-structured-data');
    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement('script');
    script.id = 'json-ld-structured-data';
    script.type = 'application/ld+json';

    let jsonLd: Record<string, unknown>;

    if (type === 'article' && articleData) {
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'NewsArticle',
        headline: finalTitle,
        description: finalDescription,
        image: [finalOgImage],
        datePublished: articleData.publishedTime,
        dateModified: articleData.modifiedTime || articleData.publishedTime,
        author: [{
          '@type': 'Person',
          name: articleData.authorName || 'THE UNWRITTEN Editorial Board',
        }],
        publisher: {
          '@type': 'Organization',
          name: 'THE UNWRITTEN',
          logo: {
            '@type': 'ImageObject',
            url: 'https://theunwritten.press/favicon.svg',
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': finalUrl,
        },
        articleSection: articleData.section,
        keywords: articleData.tags?.join(', '),
      };
    } else {
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Periodical',
        name: 'THE UNWRITTEN',
        description: finalDescription,
        url: 'https://theunwritten.press',
        publisher: {
          '@type': 'Organization',
          name: 'THE UNWRITTEN Press',
          url: 'https://theunwritten.press',
        },
      };
    }

    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);

    return () => {
      // Cleanup if needed
    };
  }, [finalTitle, finalDescription, finalOgImage, finalUrl, type, articleData, seo]);

  return null;
};

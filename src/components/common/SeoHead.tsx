import React, { useEffect } from 'react';
import { SeoMetadata } from '../../types';

export const SITE_ORIGIN = 'https://the-unwrittens.vercel.app';
export const DEFAULT_OG_IMAGE = 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1600&q=80';

export interface SeoHeadProps {
  title?: string;
  description?: string;
  keywords?: string | string[];
  ogImage?: string;
  ogImageAlt?: string;
  canonicalUrl?: string;
  type?: 'website' | 'article' | 'profile';
  noindex?: boolean;
  articleData?: {
    publishedTime?: string;
    modifiedTime?: string;
    authorName?: string;
    authorUrl?: string;
    section?: string;
    tags?: string[];
  };
  profileData?: {
    name?: string;
    jobTitle?: string;
    image?: string;
    sameAs?: string[];
  };
  seo?: SeoMetadata;
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  title = 'The Unwritten | Independent Digital Publication',
  description = 'The Unwritten is an independent digital publication dedicated to slow journalism, philosophical inquiry, technology news, cinema, and cultural criticism.',
  keywords,
  ogImage = DEFAULT_OG_IMAGE,
  ogImageAlt,
  canonicalUrl,
  type = 'website',
  noindex = false,
  articleData,
  profileData,
  seo,
}) => {
  // Format title
  const finalTitle = seo?.metaTitle || title;
  const finalDescription = seo?.metaDescription || description;
  const finalOgImage = seo?.ogImage || ogImage;
  const finalOgImageAlt = ogImageAlt || finalTitle;

  // Build absolute canonical URL
  let resolvedUrl = canonicalUrl || seo?.canonicalUrl || '';
  if (!resolvedUrl && typeof window !== 'undefined') {
    resolvedUrl = `${SITE_ORIGIN}${window.location.pathname}`;
  } else if (resolvedUrl && !resolvedUrl.startsWith('http')) {
    resolvedUrl = `${SITE_ORIGIN}${resolvedUrl.startsWith('/') ? '' : '/'}${resolvedUrl}`;
  }

  // Format keywords string
  const keywordsString = Array.isArray(keywords)
    ? keywords.join(', ')
    : keywords || 'The Unwritten, The Unwritten News, Latest News, independent digital publication, slow journalism, technology news, culture essays, philosophical analysis, film critiques, science journalism, long-form journalism';

  useEffect(() => {
    // 1. Document Title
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

    // 2. Primary Meta Tags
    setMetaTag('name', 'description', finalDescription);
    setMetaTag('name', 'keywords', keywordsString);
    setMetaTag('name', 'author', articleData?.authorName || 'The Unwritten Editorial Board');

    // 3. Robots Meta Tag (Excludes admin, login, search pages; Allows indexing of public pages)
    if (noindex) {
      setMetaTag('name', 'robots', 'noindex, nofollow');
    } else {
      setMetaTag('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    }

    // 4. Canonical Link Tag
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', resolvedUrl);

    // 5. Open Graph Meta Tags
    setMetaTag('property', 'og:site_name', 'The Unwritten');
    setMetaTag('property', 'og:locale', 'en_US');
    setMetaTag('property', 'og:title', finalTitle);
    setMetaTag('property', 'og:description', finalDescription);
    setMetaTag('property', 'og:image', finalOgImage);
    setMetaTag('property', 'og:image:alt', finalOgImageAlt);
    setMetaTag('property', 'og:url', resolvedUrl);
    setMetaTag('property', 'og:type', type === 'article' ? 'article' : (type === 'profile' ? 'profile' : 'website'));

    if (type === 'article' && articleData) {
      if (articleData.publishedTime) {
        setMetaTag('property', 'article:published_time', articleData.publishedTime);
      }
      if (articleData.modifiedTime || articleData.publishedTime) {
        setMetaTag('property', 'article:modified_time', articleData.modifiedTime || articleData.publishedTime!);
      }
      if (articleData.authorName) {
        setMetaTag('property', 'article:author', articleData.authorName);
      }
      if (articleData.section) {
        setMetaTag('property', 'article:section', articleData.section);
      }
      if (articleData.tags && articleData.tags.length > 0) {
        setMetaTag('property', 'article:tag', articleData.tags.join(', '));
      }
    }

    // 6. Twitter Card Meta Tags
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:site', '@theunwritten');
    setMetaTag('name', 'twitter:title', finalTitle);
    setMetaTag('name', 'twitter:description', finalDescription);
    setMetaTag('name', 'twitter:image', finalOgImage);
    setMetaTag('name', 'twitter:image:alt', finalOgImageAlt);

    // 7. Google Site Verification (if configured via env)
    const verificationToken = (import.meta as any).env?.VITE_GOOGLE_SITE_VERIFICATION;
    if (verificationToken) {
      setMetaTag('name', 'google-site-verification', verificationToken);
    }

    // 8. Structured Data (JSON-LD)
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
        datePublished: articleData.publishedTime || new Date().toISOString(),
        dateModified: articleData.modifiedTime || articleData.publishedTime || new Date().toISOString(),
        author: [{
          '@type': 'Person',
          name: articleData.authorName || 'The Unwritten Editorial Board',
          url: articleData.authorUrl || `${SITE_ORIGIN}/founder`,
        }],
        publisher: {
          '@type': 'NewsMediaOrganization',
          name: 'The Unwritten',
          url: SITE_ORIGIN,
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_ORIGIN}/favicon.svg`,
            caption: 'The Unwritten Logo',
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': resolvedUrl,
        },
        articleSection: articleData.section || 'General',
        keywords: articleData.tags?.join(', ') || keywordsString,
        inLanguage: 'en-US',
      };
    } else if (type === 'profile' && profileData) {
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        mainEntity: {
          '@type': 'Person',
          name: profileData.name || 'Indrajit Yadav',
          jobTitle: profileData.jobTitle || 'Founder & Editor-in-Chief',
          url: resolvedUrl,
          image: profileData.image || `${SITE_ORIGIN}/founder-indrajit.jpg`,
          worksFor: {
            '@type': 'NewsMediaOrganization',
            name: 'The Unwritten',
            url: SITE_ORIGIN,
          },
          sameAs: profileData.sameAs || [
            'https://www.buymeacoffee.com/indrajit.yadav',
            'https://instagram.com/indrajit.dir',
          ],
        },
      };
    } else {
      // Organization + WebSite structured data
      jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': `${SITE_ORIGIN}/#website`,
            url: `${SITE_ORIGIN}/`,
            name: 'The Unwritten',
            alternateName: ['The Unwritten News', 'The Unwritten Seven', 'The Unwritten Press'],
            description: finalDescription,
            publisher: {
              '@id': `${SITE_ORIGIN}/#organization`,
            },
            potentialAction: {
              '@type': 'SearchAction',
              target: {
                '@type': 'EntryPoint',
                urlTemplate: `${SITE_ORIGIN}/search?q={search_term_string}`,
              },
              'query-input': 'required name=search_term_string',
            },
            inLanguage: 'en-US',
          },
          {
            '@type': 'NewsMediaOrganization',
            '@id': `${SITE_ORIGIN}/#organization`,
            name: 'The Unwritten',
            url: `${SITE_ORIGIN}/`,
            logo: {
              '@type': 'ImageObject',
              url: `${SITE_ORIGIN}/favicon.svg`,
              caption: 'The Unwritten Logo',
            },
            founder: {
              '@type': 'Person',
              name: 'Indrajit Yadav',
              jobTitle: 'Founder & Editor-in-Chief',
              url: `${SITE_ORIGIN}/founder`,
              image: `${SITE_ORIGIN}/founder-indrajit.jpg`,
              sameAs: [
                'https://www.buymeacoffee.com/indrajit.yadav',
                'https://instagram.com/indrajit.dir',
              ],
            },
            publishingPrinciples: `${SITE_ORIGIN}/about`,
            sameAs: [
              SITE_ORIGIN,
            ],
          },
        ],
      };
    }

    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);

    return () => {
      // cleanup on unmount
    };
  }, [finalTitle, finalDescription, finalOgImage, finalOgImageAlt, resolvedUrl, type, noindex, keywordsString, articleData, profileData, seo]);

  return null;
};

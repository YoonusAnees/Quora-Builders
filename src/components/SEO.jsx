import { useEffect } from 'react';
import { COMPANY } from '../config/company';

export default function SEO({
  title,
  description,
  canonical,
  type = "website",
  image = "Modern Architectural Sync.webp",
  schema = null,
  noIndex = false
}) {
  const fullTitle = title
    ? (title.includes('Quora Builder') ? title : `${title} | Quora Builders`)
    : `Quora Builders | Building Construction & Engineering in Kandy, Sri Lanka`;

  const metaDescription = description || COMPANY.description;

  // Ensure clean canonical URL pointing strictly to https://quorabuilders.com
  const cleanCanonical = canonical
    ? (canonical === '/' ? '/' : (canonical.startsWith('/') ? canonical : `/${canonical}`))
    : (typeof window !== 'undefined' ? (window.location.pathname === '/' ? '/' : window.location.pathname) : '/');

  const canonicalUrl = `${COMPANY.url}${cleanCanonical}`;

  useEffect(() => {
    // 1. Update Title
    document.title = fullTitle;

    // Helper function to update or create meta tags
    const updateMetaTag = (selector, attributeName, attributeValue, content) => {
      let element = document.querySelector(selector);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attributeName, attributeValue);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    // 2. Standard Meta Tags
    updateMetaTag('meta[name="description"]', 'name', 'description', metaDescription);
    updateMetaTag(
      'meta[name="robots"]',
      'name',
      'robots',
      noIndex
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
    updateMetaTag('meta[name="geo.region"]', 'name', 'geo.region', 'LK-2');
    updateMetaTag('meta[name="geo.placename"]', 'name', 'geo.placename', 'Kandy, Sri Lanka');

    // 3. Open Graph Meta Tags
    updateMetaTag('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    updateMetaTag('meta[property="og:description"]', 'property', 'og:description', metaDescription);
    updateMetaTag('meta[property="og:type"]', 'property', 'og:type', type);
    updateMetaTag('meta[property="og:locale"]', 'property', 'og:locale', 'en_LK');
    updateMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    updateMetaTag('meta[property="og:image"]', 'property', 'og:image', image);
    updateMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', 'Quora Builders');

    // 4. Twitter Card Meta Tags
    updateMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    updateMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    updateMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', metaDescription);
    updateMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', image);

    // 5. Canonical Link
    let canonicalElement = document.querySelector('link[rel="canonical"]');
    if (!canonicalElement) {
      canonicalElement = document.createElement('link');
      canonicalElement.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalElement);
    }
    canonicalElement.setAttribute('href', canonicalUrl);

    // 6. JSON-LD Schema
    const scriptId = 'qb-jsonld-schema';
    let scriptElement = document.getElementById(scriptId);

    if (schema) {
      const schemasToInject = Array.isArray(schema) ? schema : [schema];
      if (!scriptElement) {
        scriptElement = document.createElement('script');
        scriptElement.id = scriptId;
        scriptElement.type = 'application/ld+json';
        document.head.appendChild(scriptElement);
      }
      scriptElement.textContent = JSON.stringify(schemasToInject);
    } else if (scriptElement) {
      scriptElement.remove();
    }
  }, [fullTitle, metaDescription, canonicalUrl, type, image, schema, noIndex]);

  // React 19 native document metadata hoisting
  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:type" content={type} />
      <meta property="og:locale" content="en_LK" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={image} />
      <meta property="og:site_name" content="Quora Builders" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={image} />

      {/* Canonical */}
      <link rel="canonical" href={canonicalUrl} />

      {/* Structured Data Script Tag */}
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(Array.isArray(schema) ? schema : [schema])
          }}
        />
      )}
    </>
  );
}

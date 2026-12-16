const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim();
const META_PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID?.trim();

let initialized = false;
let delegationAttached = false;

function injectGoogleTag(measurementId) {
  if (
    !measurementId ||
    document.querySelector(
      `script[src*="googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}"]`
    )
  ) {
    return;
  }

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }
  window.gtag('js', new Date());
  window.gtag('config', measurementId, { send_page_view: false });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
}

function injectMetaPixel(pixelId) {
  if (!pixelId || typeof window.fbq === 'function') {
    return;
  }

  !(function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    t = b.createElement(e);
    t.async = true;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

  window.fbq('init', pixelId);
}

export function trackContactEvent(channel, label) {
  if (typeof window === 'undefined') return;

  const eventLabel = label || window.location.pathname;

  if (GA_ID && typeof window.gtag === 'function') {
    window.gtag('event', 'generate_lead', {
      event_category: 'contact',
      event_label: eventLabel,
      method: channel,
      transport_type: 'beacon',
    });
  }

  if (META_PIXEL_ID && typeof window.fbq === 'function') {
    window.fbq('track', 'Contact', {
      content_name: channel,
      content_category: eventLabel,
    });
  }
}

function attachContactClickDelegation() {
  if (typeof document === 'undefined' || delegationAttached) return;
  delegationAttached = true;

  document.addEventListener(
    'click',
    (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const anchor = target?.closest('a[href]');
      if (!anchor) return;

      const href = (anchor.getAttribute('href') || '').trim();
      const normalized = href.toLowerCase();

      if (normalized.startsWith('tel:')) {
        trackContactEvent('phone_call', href);
        return;
      }

      if (
        normalized.includes('wa.me/') ||
        normalized.includes('api.whatsapp.com/') ||
        normalized.startsWith('whatsapp:')
      ) {
        trackContactEvent('whatsapp_click', href);
      }
    },
    { capture: true }
  );
}

export function initAnalytics() {
  if (typeof window === 'undefined' || initialized) return;
  initialized = true;

  if (GA_ID) {
    injectGoogleTag(GA_ID);
  }
  if (META_PIXEL_ID) {
    injectMetaPixel(META_PIXEL_ID);
  }

  attachContactClickDelegation();
}

export function trackPageView(path) {
  if (typeof window === 'undefined') return;

  if (GA_ID && typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_path: path,
      page_title: document.title,
    });
  }

  if (META_PIXEL_ID && typeof window.fbq === 'function') {
    if (window.__META_PIXEL_INITIAL_PAGEVIEW_FIRED__) {
      window.__META_PIXEL_INITIAL_PAGEVIEW_FIRED__ = false;
      return;
    }
    window.fbq('track', 'PageView');
  }
}

export function trackLeadEvent(source = 'website', details = {}) {
  if (typeof window === 'undefined') return;

  if (GA_ID && typeof window.gtag === 'function') {
    window.gtag('event', 'generate_lead', {
      event_category: 'engagement',
      event_label: source,
      ...details,
      transport_type: 'beacon',
    });
  }

  if (META_PIXEL_ID && typeof window.fbq === 'function') {
    window.fbq('track', 'Lead', {
      content_name: source,
      ...details,
    });
  }
}

(() => {
  const measurementId = 'G-QRXZ5P920F';

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() {
    window.dataLayer.push(arguments);
  };

  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    send_page_view: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  const googleTag = document.createElement('script');
  googleTag.async = true;
  googleTag.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.appendChild(googleTag);

  // Meta Pixel (Facebook and Instagram ads). Runs only on the live domain, so local tests and previews never reach Meta.
  // autoConfig is off: only the events below are sent, never form contents, names, emails or phone numbers.
  const metaPixelId = '436683906153713';
  const liveHosts = new Set(['prmbcleaning.com', 'www.prmbcleaning.com']);
  const metaEnabled = liveHosts.has((window.location || {}).hostname);

  if (metaEnabled && !window.fbq) {
    const fbq = function fbq() {
      if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
      else fbq.queue.push(arguments);
    };
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];
    window.fbq = fbq;
    if (!window._fbq) window._fbq = fbq;

    const metaTag = document.createElement('script');
    metaTag.async = true;
    metaTag.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(metaTag);

    window.fbq('set', 'autoConfig', false, metaPixelId);
    window.fbq('init', metaPixelId);
    window.fbq('track', 'PageView');
  }

  const sendMeta = (name, parameters = {}) => {
    if (metaEnabled && typeof window.fbq === 'function') window.fbq('track', name, parameters);
  };

  const sendEvent = (name, parameters = {}) => {
    window.gtag('event', name, {
      transport_type: 'beacon',
      ...parameters
    });
  };

  window.prmbTrackLead = (method, service) => {
    sendEvent('generate_lead', {
      method,
      service: service || 'not_specified'
    });
    sendMeta('Lead', { content_name: method, content_category: service || 'not_specified' });
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href]');
      if (!link) return;

      const href = link.getAttribute('href') || '';
      if (href.startsWith('tel:')) {
        sendEvent('click_to_call', { link_url: href });
        sendMeta('Contact', { content_name: 'call' });
      } else if (href.startsWith('sms:')) {
        sendEvent('click_to_text', { link_url: href.split('?')[0] });
        sendMeta('Contact', { content_name: 'text' });
      } else if (href.startsWith('mailto:')) {
        sendEvent('click_to_email', { link_url: href.split('?')[0] });
        sendMeta('Contact', { content_name: 'email' });
      }
    });
  });
})();

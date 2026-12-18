'use client';

import { useEffect } from 'react';
import { track } from '@/lib/analytics';
import { vehicles } from '@/lib/data/vehicles';

/**
 * One sitewide click listener for the three contact CTAs, so every button —
 * server-rendered or not, current or added later — reports the same GA4
 * event shape without wiring onClick into each component:
 *
 *   click_phone       any  <a href="tel:…">
 *   click_line        any  link to LINE (lin.ee / line.me)
 *   click_test_drive  any  link to /test-drive (incl. "ขอใบเสนอราคา")
 *
 * Params on every event:
 *   page_path     page the click happened on
 *   cta_location  header / footer / sticky_mobile_bar / section id / main
 *   cta_text      the button's visible label
 *   model         vehicle slug from the page URL or the link's ?model=, or "none"
 */
type CtaEvent = 'click_phone' | 'click_line' | 'click_test_drive';

function classify(href: string): CtaEvent | null {
  if (href.startsWith('tel:')) return 'click_phone';
  if (/^https?:\/\/(lin\.ee|line\.me|page\.line\.me)\//i.test(href)) return 'click_line';
  if (/^(https?:\/\/[^/]*wulingjtgroup\.com)?\/test-drive(\?|#|$)/i.test(href)) return 'click_test_drive';
  return null;
}

function location(el: Element): string {
  const tagged = el.closest('[data-cta-location]');
  if (tagged) return tagged.getAttribute('data-cta-location') || 'unknown';
  if (el.closest('header')) return 'header';
  if (el.closest('footer')) return 'footer';
  const section = el.closest('section[id], div[id]');
  if (section?.id) return section.id;
  return 'main';
}

function modelFor(href: string): string {
  const fromPath = window.location.pathname.match(/^\/models\/([^/?#]+)/)?.[1];
  if (fromPath) return fromPath;
  try {
    const name = new URL(href, window.location.origin).searchParams.get('model');
    if (name) return vehicles.find((v) => v.name === name || v.shortName === name)?.slug || name;
  } catch {
    /* non-URL href (tel:) */
  }
  return 'none';
}

export default function CtaTracker() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const a = (e.target as Element | null)?.closest?.('a[href]');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      const event = classify(href);
      if (!event) return;
      track(event, {
        page_path: window.location.pathname,
        cta_location: location(a),
        cta_text: (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60),
        model: modelFor(href),
      });
    }
    // Capture phase: fires before Next's <Link> navigation swaps the page.
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return null;
}

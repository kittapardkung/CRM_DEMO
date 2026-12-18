'use client';

import Link from 'next/link';
import { dealer } from '@/lib/data/dealer';

/** Mobile-only sticky CTA bar (master prompt §4 / §36): โทร | LINE/ติดต่อ | ทดลองขับ. */
export default function StickyMobileBar() {
  return (
    <div
      className="om-mob"
      data-cta-location="sticky_mobile_bar"
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 70,
        background: 'var(--color-bg)',
        borderTop: '1px solid var(--color-text)',
        padding: 'var(--space-2)',
        gap: 'var(--space-2)',
        display: 'none',
      }}
    >
      <a href={dealer.phoneHref} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
        โทร
      </a>
      <a href={dealer.lineUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
        LINE
      </a>
      <Link href="/test-drive" className="btn btn-primary" style={{ flex: 1.2, justifyContent: 'center' }}>
        ทดลองขับ
      </Link>
    </div>
  );
}

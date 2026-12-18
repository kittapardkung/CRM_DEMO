'use client';

import { CSSProperties, ReactNode } from 'react';
import { dealer } from '@/lib/data/dealer';

/** Phone CTA link. click_phone is reported by the sitewide CtaTracker. */
export default function PhoneLink({ className, style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <a href={dealer.phoneHref} className={className} style={style}>
      {children}
    </a>
  );
}

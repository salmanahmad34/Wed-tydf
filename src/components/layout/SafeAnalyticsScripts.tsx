'use client';

import React from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';

/**
 * Loads Google Analytics 4 and GTM only on public marketing/informational routes.
 * Strictly skips private invite links (?guest=), OAuth callbacks (?code=), and host studio routes.
 */
export function SafeAnalyticsScripts() {
  const pathname = usePathname() || '/';
  const isPrivateRoute = /^\/(invite|auth|dashboard|editor)(\/|$)/.test(pathname);
  if (isPrivateRoute) return null;

  const gaId = process.env.NEXT_PUBLIC_GA_ID || 'G-KZN895KCFM';

  return (
    <>
      <Script
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
      />
      <Script
        id="google-analytics"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${gaId}', {
              page_location: window.location.origin + window.location.pathname,
              page_path: window.location.pathname,
            });
          `,
        }}
      />
      <Script
        id="google-tag-manager"
        strategy="afterInteractive"
        src="https://www.googletagmanager.com/gtm.js?id=GTM-MMTKVDD8"
      />
    </>
  );
}

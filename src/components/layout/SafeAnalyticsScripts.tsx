'use client';

import React, { useEffect, useRef } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import {
  META_PIXEL_ID,
  isMetaPixelAllowedPath,
  isPublicMarketingPath,
  trackMetaPageView,
} from '@/lib/meta-pixel';

/**
 * Loads Google Analytics 4 / GTM on public marketing pages and Meta Pixel on
 * marketing + host checkout routes, while strictly excluding private guest
 * invitation URLs (/invite/[slug], /[slug]) and OAuth callback routes (/auth/*).
 */
export function SafeAnalyticsScripts() {
  const pathname = usePathname() || '/';
  const allowGa = isPublicMarketingPath(pathname);
  const allowMetaPixel = Boolean(META_PIXEL_ID) && isMetaPixelAllowedPath(pathname);
  const lastTrackedPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!allowMetaPixel) return;
    // Initial PageView is fired by the inline bootstrap; fire subsequent SPA navigations here
    if (lastTrackedPathRef.current === null) {
      lastTrackedPathRef.current = pathname;
      return;
    }
    if (lastTrackedPathRef.current !== pathname) {
      lastTrackedPathRef.current = pathname;
      trackMetaPageView();
    }
  }, [pathname, allowMetaPixel]);

  if (!allowGa && !allowMetaPixel) return null;

  const gaId = process.env.NEXT_PUBLIC_GA_ID || 'G-KZN895KCFM';

  return (
    <>
      {allowGa && (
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
      )}

      {allowMetaPixel && (
        <>
          <Script
            id="meta-pixel"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                !function(f,b,e,v,n,t,s)
                {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.disablePushState=true;
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '${META_PIXEL_ID}');
                fbq('track', 'PageView');
              `,
            }}
          />
          <noscript>
            <img
              height="1"
              width="1"
              style={{ display: 'none' }}
              src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        </>
      )}
    </>
  );
}

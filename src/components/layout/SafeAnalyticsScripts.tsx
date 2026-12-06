'use client';

import React, { useEffect, useRef } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import {
  META_PIXEL_ID,
  isMetaPixelAllowedPath,
  isPublicMarketingPath,
  trackMetaCompleteRegistration,
  trackMetaPageView,
} from '@/lib/meta-pixel';

const rawGaId = (process.env.NEXT_PUBLIC_GA_ID || 'G-KZN895KCFM').trim();
const SAFE_GA_ID = /^G-[A-Z0-9]{4,20}$/i.test(rawGaId) ? rawGaId : '';

const rawGtmId = (process.env.NEXT_PUBLIC_GTM_ID || '').trim();
const SAFE_GTM_ID = /^GTM-[A-Z0-9]{4,16}$/i.test(rawGtmId) ? rawGtmId : '';

/**
 * Loads Google Analytics 4 on public marketing pages and Meta Pixel (with autoConfig disabled)
 * on marketing + host checkout routes, while strictly excluding private guest
 * invitation URLs (/invite/[slug], /[slug]) and OAuth callback routes (/auth/*).
 */
export function SafeAnalyticsScripts() {
  const pathname = usePathname() || '/';
  const allowGa = Boolean(SAFE_GA_ID) && isPublicMarketingPath(pathname);
  const allowMetaPixel = Boolean(META_PIXEL_ID) && isMetaPixelAllowedPath(pathname);
  const lastTrackedPathRef = useRef<string | null>(null);

  // Enforce GA4 opt-out flag dynamically on SPA navigation onto non-public routes
  useEffect(() => {
    if (typeof window === 'undefined' || !SAFE_GA_ID) return;
    (window as unknown as Record<string, unknown>)[`ga-disable-${SAFE_GA_ID}`] = !allowGa;
  }, [allowGa]);

  useEffect(() => {
    if (!allowMetaPixel) return;
    try {
      if (
        typeof window !== 'undefined' &&
        window.sessionStorage.getItem('ev_pending_oauth_signup') === '1'
      ) {
        window.sessionStorage.removeItem('ev_pending_oauth_signup');
        setTimeout(() => trackMetaCompleteRegistration('google'), 600);
      }
    } catch {
      // Ignore storage access errors
    }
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

  return (
    <>
      {allowGa && (
        <>
          <Script
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${SAFE_GA_ID}`}
          />
          <Script
            id="google-analytics"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                (function(){
                  var ref = document.referrer || '';
                  try {
                    if (ref) {
                      var u = new URL(ref);
                      if (u.origin === window.location.origin && /^\\/(invite|auth)(\\/|$)/.test(u.pathname)) {
                        ref = '';
                      } else if (u.origin === window.location.origin) {
                        ref = u.origin + u.pathname;
                      }
                    }
                  } catch (e) { ref = ''; }
                  gtag('config', '${SAFE_GA_ID}', {
                    send_page_view: true,
                    page_location: window.location.origin + window.location.pathname,
                    page_path: window.location.pathname,
                    page_referrer: ref
                  });
                })();
              `,
            }}
          />
          {SAFE_GTM_ID && (
            <Script
              id="google-tag-manager"
              strategy="afterInteractive"
              src={`https://www.googletagmanager.com/gtm.js?id=${SAFE_GTM_ID}`}
            />
          )}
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
                fbq('set', 'autoConfig', false, '${META_PIXEL_ID}');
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

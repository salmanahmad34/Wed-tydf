'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { INITIAL_DEMO_INVITATION } from '@/lib/data-service';
import { GuestWithRsvp } from '@/types/database';
import EnvelopeExperience from '@/components/envelope/EnvelopeExperience';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';

export default function DemoPage() {
  const demoGuest: GuestWithRsvp = {
    id: 'demo-sample-guest',
    invitation_id: INITIAL_DEMO_INVITATION.id,
    guest_name: 'Honored Guest & Family',
    unique_token: 'demo-guest',
    max_allowed_guests: 2,
    created_at: new Date().toISOString(),
  };

  return (
    <Suspense
      fallback={
        <div className="w-full min-h-screen flex flex-col items-center justify-center bg-[#FAF8F5] paper-texture">
          <Loader2 className="w-8 h-8 animate-spin text-[#C5A059] mb-3" />
          <span className="font-serif italic text-stone-600 text-sm">
            Opening 3D royal invitation demo...
          </span>
        </div>
      }
    >
      <div className="fixed inset-0 w-full h-[100dvh] flex flex-col bg-[#1A110B] overflow-hidden overscroll-none">
        {/* Top Conversion Bar on /demo so sample viewers never hit a dead end */}
        <div className="h-12 px-3 sm:px-5 bg-[#291418] border-b border-[#C9A84C]/35 flex items-center justify-between gap-2 shrink-0 z-[80]">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FAF7F2]/90 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#C9A84C]" />
            <span>Back</span>
          </Link>

          <Link
            href="/login?mode=signup&next=%2Fdashboard%3Fnew%3Dtrue%26theme%3Dtuscan-sunset"
            className="button-shine px-3.5 py-1.5 rounded-full bg-[#C9A84C] hover:bg-[#B8963B] text-white text-[11px] font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <span>Create This Card &bull; ₹99</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <main className="w-full flex-1 min-h-0 overflow-hidden overscroll-none relative">
          <EnvelopeExperience
            invitation={INITIAL_DEMO_INVITATION}
            guest={demoGuest}
            isPreview={true}
          />
        </main>
      </div>
    </Suspense>
  );
}

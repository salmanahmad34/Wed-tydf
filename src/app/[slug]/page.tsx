import React from 'react';
import { getServerGuestByToken, getServerInvitationBySlug } from '@/lib/server-invite';
import InviteClientView from '@/components/invitation/InviteClientView';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: { slug: string };
  searchParams?: { guest?: string | string[] };
}

export default async function DirectCoupleInvitePage({ params, searchParams }: PageProps) {
  const slug = params?.slug || 'mir-weds-falak';
  const rawGuest = searchParams?.guest;
  const guestToken = Array.isArray(rawGuest) ? rawGuest[0] : rawGuest || null;

  const invitation = await getServerInvitationBySlug(slug);

  if (!invitation) {
    return (
      <div className="w-full min-h-screen flex flex-col items-center justify-center bg-[#FAF8F5] p-6 text-center">
        <h2 className="font-serif text-3xl text-stone-800 mb-2">Invitation Not Found</h2>
        <p className="font-sans text-sm text-stone-600 max-w-sm mb-6">
          This invitation link might have expired or the slug is incorrect.
        </p>
        <a
          href="/"
          rel="noreferrer"
          className="px-6 py-2.5 rounded-full bg-stone-900 text-white font-sans text-xs font-semibold uppercase tracking-wider"
        >
          Return Home
        </a>
      </div>
    );
  }

  const guest = guestToken ? await getServerGuestByToken(guestToken, invitation.id) : null;

  return <InviteClientView invitation={invitation} guest={guest} />;
}

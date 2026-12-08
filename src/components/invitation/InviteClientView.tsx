'use client';

import React from 'react';
import { GuestWithRsvp, Invitation } from '@/types/database';
import EnvelopeExperience from '@/components/envelope/EnvelopeExperience';

interface InviteClientViewProps {
  invitation: Invitation;
  guest: GuestWithRsvp | null;
}

export default function InviteClientView({ invitation, guest }: InviteClientViewProps) {
  return (
    <main className="w-full h-[100dvh] overflow-hidden overscroll-none">
      <EnvelopeExperience
        invitation={invitation}
        guest={guest}
        autoPlayAudio={true}
      />
    </main>
  );
}

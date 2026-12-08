import React from 'react';

/**
 * Overrides root src/app/loading.tsx so direct couple invite links NEVER flash
 * the Eternal Vowz website logo before opening the invitation.
 */
export default function DirectInviteLoading() {
  return <div className="fixed inset-0 bg-[#1A110B]" aria-hidden="true" />;
}

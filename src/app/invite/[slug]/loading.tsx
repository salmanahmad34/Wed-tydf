import React from 'react';

/**
 * Overrides root src/app/loading.tsx so private wedding card links NEVER flash
 * the Eternal Vowz website logo before opening the couple's invitation.
 */
export default function InviteLoading() {
  return <div className="fixed inset-0 bg-[#1A110B]" aria-hidden="true" />;
}

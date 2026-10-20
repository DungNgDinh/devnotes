'use client';

import { useState } from 'react';

export default function ShareButton({ title }: { title: string }) {
  const [label, setLabel] = useState('Share');

  async function handleShare() {
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // user cancelled the native share sheet — no fallback needed
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setLabel('Link copied!');
      setTimeout(() => setLabel('Share'), 1800);
    } catch {
      // clipboard access denied — nothing else we can do
    }
  }

  return (
    <button type="button" onClick={handleShare} className="share-btn">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
        <line x1="8.6" y1="13.5" x2="15.4" y2="17.5" /><line x1="15.4" y1="6.5" x2="8.6" y2="10.5" />
      </svg>
      {label}
    </button>
  );
}

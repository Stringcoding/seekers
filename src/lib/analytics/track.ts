// src/lib/analytics/track.ts
'use client';

import { sendGAEvent } from '@next/third-parties/google';

/**
 * Safely send an event to Google Analytics from the client.
 * Will not crash if the GA tag isn't loaded (e.g., ad blockers).
 */
export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean | undefined>
) {
  try {
    sendGAEvent('event', eventName, params || {});
    // Optional: log in development to verify
    if (process.env.NODE_ENV === 'development') {
      console.log(`[GA4 Event] ${eventName}`, params);
    }
  } catch (error) {
    console.warn('Failed to send GA event', error);
  }
}

/**
 * Local browser preference for first-visit Help; safely falls back when storage access is blocked.
 */
export const HELP_KEY = 'strudel-sous:help-dismissed';
/** Returns whether the onboarding guide should appear. Restricted or unavailable localStorage defaults to showing Help instead of breaking startup. */
export function firstVisit(): boolean {
  try {
    return localStorage.getItem(HELP_KEY) !== 'yes';
  } catch {
    return true;
  }
}

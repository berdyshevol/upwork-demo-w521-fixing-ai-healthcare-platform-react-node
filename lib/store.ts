// Session-local submission store. No database — new submissions live in
// localStorage for the browser session and are merged with the seeded history.

import type { Submission } from "./types";

const STORE_KEY = "triage_submissions";

export function getSessionSubmissions(): Submission[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as Submission[]) : [];
  } catch {
    return [];
  }
}

export function addSubmission(submission: Submission): void {
  const current = getSessionSubmissions();
  window.localStorage.setItem(STORE_KEY, JSON.stringify([submission, ...current]));
}

// Bring-Your-Own-Key config. Persisted as a single JSON blob under localStorage
// key "byok". The visitor's key never leaves their browser.

export type RealProvider = "anthropic" | "openai" | "google";
export type Provider = RealProvider | "mock";

export type Byok = {
  provider: Provider;
  apiKey: string;
  model: string;
};

export const BYOK_KEY = "byok";

// First model of each list is the default.
export const PROVIDER_MODELS: Record<RealProvider, string[]> = {
  anthropic: ["claude-haiku-4-5", "claude-sonnet-4-6", "claude-opus-4-7"],
  openai: ["gpt-4o-mini", "gpt-4o", "o1-mini"],
  google: ["gemini-2.0-flash", "gemini-2.5-pro"],
};

export const PROVIDER_LABELS: Record<RealProvider, string> = {
  anthropic: "Anthropic",
  openai: "OpenAI",
  google: "Google",
};

export function getByok(): Byok | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(BYOK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Byok>;
    if (!parsed?.provider || !parsed?.apiKey || !parsed?.model) return null;
    return parsed as Byok;
  } catch {
    return null;
  }
}

export function saveByok(byok: Byok): void {
  window.localStorage.setItem(BYOK_KEY, JSON.stringify(byok));
}

export function clearByok(): void {
  window.localStorage.removeItem(BYOK_KEY);
}

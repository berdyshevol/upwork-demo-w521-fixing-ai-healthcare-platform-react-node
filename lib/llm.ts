// Resolves a Vercel AI SDK model instance from the visitor's BYOK config.
// Each provider factory takes the visitor's key so the call goes
// browser -> provider directly, never through this app's server.

import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import type { Byok } from "./byok";

export function getModel(byok: Byok) {
  const apiKey = byok.apiKey;

  switch (byok.provider) {
    case "anthropic":
      return createAnthropic({
        apiKey,
        dangerouslyAllowBrowser: true,
        // Allow the direct browser -> Anthropic call in the demo.
        headers: { "anthropic-dangerous-direct-browser-access": "true" },
      } as never)(byok.model);
    case "openai":
      return createOpenAI({ apiKey, dangerouslyAllowBrowser: true } as never)(byok.model);
    case "google":
      return createGoogleGenerativeAI({ apiKey, dangerouslyAllowBrowser: true } as never)(byok.model);
    default:
      throw new Error(`Unsupported provider: ${byok.provider}`);
  }
}

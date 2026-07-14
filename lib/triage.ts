// The resilience layer the client's platform is missing: every triage call is
// wrapped in a timeout, retried once on failure, and degrades to a safe
// fallback message instead of crashing or blanking the screen.

import { generateObject } from "ai";
import { z } from "zod";
import { getByok, type Byok } from "./byok";
import { getModel } from "./llm";
import type { TriageResult } from "./types";

export type { TriageResult } from "./types";

export type TriageOutcome =
  | { ok: true; result: TriageResult }
  | { ok: false; message: string };

const TIMEOUT_MS = 12_000;
const MOCK_DELAY_MS = 600;

export const FALLBACK_MESSAGE =
  "Automated triage is temporarily unavailable, even after an automatic retry. " +
  "If your symptoms are severe, worsening, or life-threatening, call your local emergency number now. " +
  "Otherwise, please try again in a moment or contact your primary care provider.";

const triageSchema = z.object({
  urgencyLevel: z.enum(["Low", "Medium", "High", "Emergency"]),
  category: z.string(),
  recommendation: z.string(),
});

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Triage request timed out")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

// Deterministic canned triage for demo/test mode — no API key, no network.
function mockTriage(symptoms: string): TriageResult {
  const s = symptoms.toLowerCase();
  const emergency = [
    "chest pain",
    "chest pressure",
    "shortness of breath",
    "can't breathe",
    "cannot breathe",
    "difficulty breathing",
    "stroke",
    "severe bleeding",
    "unconscious",
    "numbness",
  ];
  const high = ["high fever", "severe", "fainting", "confusion", "vomiting blood", "worsening"];
  const low = ["mild", "cold", "runny nose", "sore throat", "cough", "sneez"];

  if (emergency.some((k) => s.includes(k))) {
    return {
      urgencyLevel: "Emergency",
      category: "Cardiac / Respiratory",
      recommendation:
        "These symptoms may be life-threatening. Call your local emergency number (e.g. 911) or go to the nearest emergency department now.",
    };
  }
  if (high.some((k) => s.includes(k))) {
    return {
      urgencyLevel: "High",
      category: "Acute illness",
      recommendation:
        "Seek same-day medical care — contact urgent care or your provider promptly. Go to the ER if symptoms worsen.",
    };
  }
  if (low.some((k) => s.includes(k))) {
    return {
      urgencyLevel: "Low",
      category: "Self-care / Primary care",
      recommendation:
        "Likely manageable with rest and fluids. Monitor your symptoms and contact your primary care provider if they persist.",
    };
  }
  return {
    urgencyLevel: "Medium",
    category: "General",
    recommendation:
      "Schedule a visit with your primary care provider within 24-48 hours. Seek urgent care if symptoms escalate.",
  };
}

async function attempt(symptoms: string, byok: Byok, simulateFailure: boolean): Promise<TriageResult> {
  if (simulateFailure) {
    throw new Error("Simulated API failure");
  }

  if (byok.provider === "mock") {
    await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));
    return mockTriage(symptoms);
  }

  const model = getModel(byok);
  const { object } = (await generateObject({
    model,
    schema: triageSchema,
    system:
      "You are a clinical symptom-intake triage assistant. Classify urgency and give a routing recommendation. You do not diagnose.",
    prompt:
      `Patient-reported symptoms: "${symptoms}". ` +
      "Return an urgencyLevel (Low/Medium/High/Emergency), a short category, and a one-sentence recommended next step.",
  } as never)) as { object: TriageResult };

  return object;
}

export async function runTriage(symptoms: string, simulateFailure: boolean): Promise<TriageOutcome> {
  const byok = getByok();
  if (!byok) {
    return {
      ok: false,
      message: "Add an API key in Settings (or enable demo mode) to run triage.",
    };
  }

  try {
    const result = await withTimeout(attempt(symptoms, byok, simulateFailure), TIMEOUT_MS);
    return { ok: true, result };
  } catch {
    // Retry once before degrading.
    try {
      const result = await withTimeout(attempt(symptoms, byok, simulateFailure), TIMEOUT_MS);
      return { ok: true, result };
    } catch {
      return { ok: false, message: FALLBACK_MESSAGE };
    }
  }
}

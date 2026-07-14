"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getByok, saveByok } from "@/lib/byok";
import { runTriage } from "@/lib/triage";
import { addSubmission } from "@/lib/store";
import type { TriageResult } from "@/lib/types";
import UrgencyBadge from "@/components/UrgencyBadge";

const QUICK_SYMPTOMS = [
  "Chest pain",
  "Shortness of breath",
  "Fever",
  "Headache",
  "Cough",
  "Abdominal pain",
  "Dizziness",
  "Rash",
];

export default function IntakePage() {
  const [hasKey, setHasKey] = useState(false);
  const [symptoms, setSymptoms] = useState("");
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TriageResult | null>(null);
  const [fallback, setFallback] = useState<string | null>(null);
  const [validation, setValidation] = useState<string | null>(null);

  useEffect(() => {
    setHasKey(!!getByok());
  }, []);

  function addQuick(symptom: string) {
    setSymptoms((prev) =>
      prev.trim() ? `${prev.replace(/\s*,?\s*$/, "")}, ${symptom.toLowerCase()}` : symptom,
    );
  }

  function enableDemoMode() {
    saveByok({ provider: "mock", apiKey: "demo", model: "mock" });
    setHasKey(true);
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!symptoms.trim()) {
      setValidation("Please describe your symptoms first.");
      return;
    }
    setValidation(null);
    setResult(null);
    setFallback(null);
    setLoading(true);

    const outcome = await runTriage(symptoms.trim(), simulateFailure);

    setLoading(false);
    if (outcome.ok) {
      setResult(outcome.result);
      addSubmission({
        id: crypto.randomUUID(),
        symptoms: symptoms.trim(),
        urgencyLevel: outcome.result.urgencyLevel,
        category: outcome.result.category,
        recommendation: outcome.result.recommendation,
        createdAt: new Date().toISOString(),
      });
    } else {
      setFallback(outcome.message);
    }
  }

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Symptom Intake Triage</h1>
        <p className="text-sm text-slate-600">
          Describe your symptoms and get a triage summary — urgency level, likely category, and a recommended
          next step. This demo highlights the resilience layer: request timeout, retry-once, and a graceful
          fallback if the AI call fails.
        </p>
      </section>

      <p
        data-testid="disclaimer"
        className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
      >
        <strong>Triage aid for demonstration only.</strong> This is not a medical diagnosis and is not a
        substitute for professional medical advice. In an emergency, call your local emergency number.
      </p>

      <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="space-y-2">
          <label htmlFor="symptoms" className="block text-sm font-medium text-slate-700">
            Your symptoms
          </label>
          <textarea
            id="symptoms"
            data-testid="symptoms-input"
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            rows={4}
            placeholder="e.g. Sharp chest pain for the last hour, feeling short of breath and dizzy"
            className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
          />
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium uppercase tracking-wide text-slate-500">
            Quick-select common symptoms
          </span>
          <div className="flex flex-wrap gap-2">
            {QUICK_SYMPTOMS.map((symptom) => (
              <button
                key={symptom}
                type="button"
                data-testid="quick-symptom"
                onClick={() => addQuick(symptom)}
                className="rounded-full border border-slate-300 bg-slate-50 px-3 py-1 text-xs text-slate-700 transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800"
              >
                {symptom}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            data-testid="simulate-failure-toggle"
            checked={simulateFailure}
            onChange={(e) => setSimulateFailure(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
          />
          Simulate API failure (to demo graceful degradation)
        </label>

        {validation && <p className="text-sm text-red-600">{validation}</p>}

        <button
          type="submit"
          data-testid="submit-btn"
          disabled={!hasKey || loading}
          className="inline-flex w-full items-center justify-center rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {loading ? "Analyzing symptoms…" : "Get triage assessment"}
        </button>

        {!hasKey && (
          <div
            data-testid="byok-hint"
            className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600"
          >
            Choose a provider and paste your API key in{" "}
            <Link href="/settings" className="font-medium text-teal-700 underline">
              Settings
            </Link>{" "}
            to enable live AI.{" "}
            <button
              type="button"
              data-testid="enable-demo"
              onClick={enableDemoMode}
              className="font-medium text-teal-700 underline"
            >
              Or try demo mode
            </button>{" "}
            with a deterministic mock model — no key needed.
          </div>
        )}
      </form>

      {loading && (
        <div
          data-testid="loading"
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm"
        >
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-teal-500 border-t-transparent" />
          Analyzing symptoms and assessing urgency…
        </div>
      )}

      {result && !loading && (
        <section
          data-testid="result-panel"
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Triage summary</h2>
            <UrgencyBadge level={result.urgencyLevel} testId="urgency-level" />
          </div>
          <dl className="grid gap-3 text-sm">
            <div>
              <dt className="font-medium text-slate-500">Likely category</dt>
              <dd data-testid="category" className="text-slate-900">
                {result.category}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500">Recommended next step</dt>
              <dd data-testid="recommendation" className="text-slate-900">
                {result.recommendation}
              </dd>
            </div>
          </dl>
        </section>
      )}

      {fallback && !loading && (
        <section
          data-testid="fallback-message"
          role="alert"
          className="space-y-2 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-900 shadow-sm"
        >
          <h2 className="text-base font-semibold">Triage temporarily unavailable</h2>
          <p>{fallback}</p>
        </section>
      )}
    </div>
  );
}

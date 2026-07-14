"use client";

import { useEffect, useState } from "react";
import {
  clearByok,
  getByok,
  saveByok,
  PROVIDER_LABELS,
  PROVIDER_MODELS,
  type RealProvider,
} from "@/lib/byok";

export default function SettingsPage() {
  const [provider, setProvider] = useState<RealProvider>("anthropic");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState<string>(PROVIDER_MODELS.anthropic[0]);
  const [status, setStatus] = useState<"idle" | "saved" | "cleared">("idle");

  useEffect(() => {
    const existing = getByok();
    if (existing && existing.provider !== "mock") {
      setProvider(existing.provider);
      setApiKey(existing.apiKey);
      setModel(existing.model);
    }
  }, []);

  function onProviderChange(next: RealProvider) {
    setProvider(next);
    setModel(PROVIDER_MODELS[next][0]);
    setStatus("idle");
  }

  function onSave() {
    saveByok({ provider, apiKey, model });
    setStatus("saved");
  }

  function onClear() {
    clearByok();
    setProvider("anthropic");
    setApiKey("");
    setModel(PROVIDER_MODELS.anthropic[0]);
    setStatus("cleared");
  }

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Settings — Bring Your Own Key</h1>
        <p className="text-sm text-slate-600">
          Pick a provider and paste your own API key. It is stored only in this browser&apos;s localStorage and
          used to call the provider directly — this demo never bills anyone but you, and never stores or logs
          your key.
        </p>
      </section>

      <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="space-y-1.5">
          <label htmlFor="provider" className="block text-sm font-medium text-slate-700">
            Provider
          </label>
          <select
            id="provider"
            data-testid="provider-select"
            value={provider}
            onChange={(e) => onProviderChange(e.target.value as RealProvider)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
          >
            <option value="anthropic">Anthropic</option>
            <option value="openai">OpenAI</option>
            <option value="google">Google</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="apikey" data-testid="apikey-label" className="block text-sm font-medium text-slate-700">
            {PROVIDER_LABELS[provider]} API key
          </label>
          <input
            id="apikey"
            data-testid="apikey-input"
            type="password"
            value={apiKey}
            onChange={(e) => {
              setApiKey(e.target.value);
              setStatus("idle");
            }}
            placeholder={`Paste your ${PROVIDER_LABELS[provider]} API key`}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="model" className="block text-sm font-medium text-slate-700">
            Model
          </label>
          <select
            id="model"
            data-testid="model-select"
            value={model}
            onChange={(e) => {
              setModel(e.target.value);
              setStatus("idle");
            }}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
          >
            {PROVIDER_MODELS[provider].map((m, index) => (
              <option key={m} value={m}>
                {m}
                {index === 0 ? " (default)" : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-testid="save-btn"
            onClick={onSave}
            className="inline-flex items-center justify-center rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
          >
            Save
          </button>
          <button
            type="button"
            data-testid="clear-btn"
            onClick={onClear}
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            Clear
          </button>
          {status === "saved" && <span className="text-sm text-teal-700">Saved to this browser.</span>}
          {status === "cleared" && <span className="text-sm text-slate-500">Key cleared.</span>}
        </div>
      </div>

      <p className="text-xs text-slate-400">
        Non-AI parts of the demo (history, navigation, the intake form UI) work fully without a key. Only the
        live triage assessment needs a provider key or demo mode.
      </p>
    </div>
  );
}

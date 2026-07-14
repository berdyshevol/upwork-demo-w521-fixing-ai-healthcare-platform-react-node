"use client";

import { useEffect, useState } from "react";
import seed from "@/seed.json";
import { getSessionSubmissions } from "@/lib/store";
import type { Submission } from "@/lib/types";
import UrgencyBadge from "@/components/UrgencyBadge";

const seededSubmissions = seed as Submission[];

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export default function HistoryPage() {
  // Server render and first client render show the seeded entries (no hydration
  // mismatch); the effect then prepends any session submissions from this browser.
  const [items, setItems] = useState<Submission[]>(seededSubmissions);

  useEffect(() => {
    setItems([...getSessionSubmissions(), ...seededSubmissions]);
  }, []);

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Submission history</h1>
        <p className="text-sm text-slate-600">
          Read-only list of triage submissions for this session — seeded examples plus anything you submit on
          the intake form. Held in memory for the session; no database, no login.
        </p>
      </section>

      <ul className="space-y-4">
        {items.map((item) => (
          <li
            key={item.id}
            data-testid="history-item"
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-slate-900">{item.symptoms}</p>
              <UrgencyBadge level={item.urgencyLevel} />
            </div>
            <dl className="grid gap-1 text-sm text-slate-600">
              <div className="flex gap-2">
                <dt className="font-medium text-slate-500">Category:</dt>
                <dd>{item.category}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="font-medium text-slate-500">Next step:</dt>
                <dd>{item.recommendation}</dd>
              </div>
            </dl>
            <p className="text-xs text-slate-400">{formatDate(item.createdAt)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

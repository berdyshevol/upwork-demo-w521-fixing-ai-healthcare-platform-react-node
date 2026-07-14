import type { UrgencyLevel } from "@/lib/types";

const STYLES: Record<UrgencyLevel, string> = {
  Low: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Medium: "bg-amber-100 text-amber-800 border-amber-200",
  High: "bg-orange-100 text-orange-800 border-orange-200",
  Emergency: "bg-red-100 text-red-800 border-red-200",
};

export default function UrgencyBadge({
  level,
  testId,
}: {
  level: UrgencyLevel;
  testId?: string;
}) {
  return (
    <span
      data-testid={testId}
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${STYLES[level]}`}
    >
      {level}
    </span>
  );
}

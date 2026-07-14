import "./globals.css";
import type { Metadata } from "next";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "AI Symptom Intake Triage Assistant",
  description:
    "A resilient AI triage intake demo — Next.js + Vercel AI SDK (BYOK) with request timeout, retry, and graceful degradation.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <Header />
        <main className="mx-auto w-full max-w-3xl px-4 py-6 sm:py-10">{children}</main>
        <footer className="mx-auto w-full max-w-3xl px-4 pb-10 text-xs text-slate-400">
          Demo only — not a medical device. Built to showcase resilient AI integration for healthcare intake.
        </footer>
      </body>
    </html>
  );
}

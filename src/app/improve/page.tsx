import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Header } from "@/components/header";
import { QuestionWorkflow } from "@/components/question-workflow";
import { liveAiAccessMode } from "@/lib/live-ai-config";

export const metadata: Metadata = {
  title: "Improve a Question | Ask Marham Better Demo",
  description: "Try the synthetic-only Ask Marham Better question improvement workflow in demo or restricted Live AI mode. Unofficial prototype; no information is submitted to a doctor or stored.",
};

async function ConfiguredWorkflow() {
  await connection();
  return <QuestionWorkflow liveAiAccess={liveAiAccessMode()} />;
}

export default function ImprovePage() {
  return <div className="min-h-screen bg-[#f7faf9] text-[#173834]"><Header workflow /><main><Suspense fallback={<p className="mx-auto max-w-5xl px-5 py-10 text-[#58746a]">Loading the question workflow...</p>}><ConfiguredWorkflow /></Suspense></main><footer className="border-t border-[#dcebe7] bg-white px-5 py-7 text-center text-sm leading-6 text-[#58746a]">Unofficial prototype · Not affiliated with Marham · Not medical advice</footer></div>;
}

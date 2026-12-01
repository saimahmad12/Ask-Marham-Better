import type { Metadata } from "next";
import { Header } from "@/components/header";
import { ExperimentWorkflow } from "@/components/experiment-workflow";

export const metadata: Metadata = {
  title: "Usability Experiment | Ask Marham Better",
  description: "Facilitator-led, synthetic-only comparison of original and previously generated patient questions. No participant response is transmitted or automatically stored.",
};

export default function ExperimentPage() {
  return <div className="min-h-screen bg-[#f7faf9] text-[#173834]"><Header workflow /><main><ExperimentWorkflow /></main><footer className="border-t border-[#dcebe7] bg-white px-5 py-7 text-center text-sm leading-6 text-[#58746a]">Unofficial prototype · Synthetic scenarios only · No information sent to a doctor or Marham</footer></div>;
}

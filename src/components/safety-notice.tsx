import { ShieldAlert } from "lucide-react";

export function SafetyNotice({ live }: { live: boolean }) {
  return (
    <aside className="flex gap-3 rounded-2xl border border-[#d4e8df] bg-[#f1f8f4] p-4 text-sm leading-6 text-[#355b51]" aria-label="Safety and privacy notice">
      <ShieldAlert className="mt-0.5 shrink-0 text-[#087d72]" size={20} aria-hidden="true" />
      <p><strong>Use synthetic information only.</strong> {live ? "Live mode sends the question to Google's Gemini API for processing. Do not enter real patient information." : "Demo mode keeps the question in this browser and makes no external AI request."} This unofficial prototype does not save or submit questions to doctors or Marham, provide medical advice, or support medical emergencies.</p>
    </aside>
  );
}

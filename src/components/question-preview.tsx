import { Check, Copy } from "lucide-react";
import type { QuestionLanguage } from "@/lib/question-types";
import { directionFor } from "@/lib/question-types";

interface QuestionPreviewProps {
  value: string;
  language: QuestionLanguage;
  mode: "live" | "demo";
  confirmed: boolean;
  copied: boolean;
  copyError: string;
  submitted: boolean;
  onChange: (value: string) => void;
  onConfirm: (checked: boolean) => void;
  onCopy: () => void;
}

export function QuestionPreview({ value, language, mode, confirmed, copied, copyError, submitted, onChange, onConfirm, onCopy }: QuestionPreviewProps) {
  return (
    <section aria-labelledby="preview-heading" className="rounded-2xl border border-[#d8e8e3] bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="preview-heading" className="text-xl font-semibold text-[#173e39]">Doctor-facing preview</h2><span className="rounded-full bg-[#e8f6ef] px-3 py-1 text-xs font-bold text-[#087d72]">{mode === "live" ? "Live AI response" : "Demo response"}</span></div>
      <p className="mt-2 text-sm leading-6 text-[#627b72]">Edit the final wording before copying it. Only information you supplied or confirmed should appear here.</p>
      <label htmlFor="final-question" className="mt-5 block text-sm font-semibold text-[#35584f]">Final question</label>
      <textarea id="final-question" dir={directionFor(language)} lang={language === "urdu" ? "ur" : "en"} value={value} onChange={(event) => onChange(event.target.value)} rows={13} className="mt-2 w-full resize-y rounded-xl border border-[#b9d9cc] bg-[#f7fcf9] p-4 text-base leading-7 text-[#173e39] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087d72]" />
      <div className="mt-3 flex flex-wrap items-center gap-3"><button type="button" onClick={onCopy} disabled={!value.trim()} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#b9d9cc] px-5 text-sm font-semibold text-[#087d72] hover:bg-[#f1f8f4] disabled:opacity-50"><Copy size={16} aria-hidden="true" />{copied ? "Copied" : "Copy question"}</button>{copied && <span role="status" className="inline-flex items-center gap-1 text-sm text-[#23735c]"><Check size={16} aria-hidden="true" />Copied to clipboard</span>}</div>
      {copyError && <p role="alert" className="mt-2 text-sm text-[#ad433c]">{copyError}</p>}
      <label className="mt-7 flex cursor-pointer items-start gap-3 rounded-xl border border-[#d8e8e3] p-4 text-sm leading-6 text-[#315b50]"><input type="checkbox" checked={confirmed} onChange={(event) => onConfirm(event.target.checked)} className="mt-1 h-4 w-4 accent-[#087d72]" /><span>I have reviewed this question and confirm it preserves the patient&apos;s intended meaning.</span></label>
      {submitted && <div role="status" className="mt-5 rounded-xl border border-[#b7dec7] bg-[#edf9f0] p-4 text-sm leading-6 text-[#275c42]"><strong>Simulation complete.</strong> No information was sent to a doctor or to Marham. You can copy the question to use outside this prototype.</div>}
    </section>
  );
}

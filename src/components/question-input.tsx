import type { QuestionLanguage } from "@/lib/question-types";
import { directionFor } from "@/lib/question-types";

interface QuestionInputProps {
  value: string;
  language: QuestionLanguage;
  error: string;
  disabled: boolean;
  onChange: (value: string) => void;
  onLanguageChange: (language: QuestionLanguage) => void;
  onClear: () => void;
}

export function QuestionInput({ value, language, error, disabled, onChange, onLanguageChange, onClear }: QuestionInputProps) {
  return (
    <div className="rounded-2xl border border-[#d8e8e3] bg-white p-5 sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><label htmlFor="patient-question" className="text-lg font-semibold text-[#173e39]">Describe your concern</label><p id="question-help" className="mt-1 text-sm text-[#627b72]">Write naturally. The examples below are fictional.</p></div>
        <div><label htmlFor="question-language" className="block text-sm font-semibold text-[#385e54]">Language</label><select id="question-language" value={language} disabled={disabled} onChange={(event) => onLanguageChange(event.target.value as QuestionLanguage)} className="mt-1 min-h-11 rounded-xl border border-[#c6dcd3] bg-white px-3 text-base text-[#173e39] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087d72]"><option value="english">English</option><option value="roman-urdu">Roman Urdu</option><option value="urdu">اردو (Urdu)</option></select></div>
      </div>
      <textarea id="patient-question" lang={language === "urdu" ? "ur" : language === "roman-urdu" ? "ur-Latn" : "en"} dir={language === "urdu" ? directionFor(language) : "auto"} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value.slice(0, 1500))} maxLength={1500} rows={8} aria-describedby={`question-help question-count${error ? " question-error" : ""}`} aria-invalid={Boolean(error)} placeholder={language === "urdu" ? "اپنا سوال یہاں لکھیں..." : "Write your question here..."} className="mt-5 w-full resize-y rounded-xl border border-[#bfcfc9] bg-[#fcfefd] p-4 text-base leading-7 text-[#173e39] placeholder:text-[#748a82] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087d72]" />
      <div className="mt-2 flex items-center justify-between gap-3 text-sm"><button type="button" onClick={onClear} disabled={disabled} className="font-semibold text-[#087d72] underline-offset-4 hover:underline disabled:opacity-50">Clear question</button><span id="question-count" className="text-[#617a71]">{value.length} / 1500 characters</span></div>
      {error && <p id="question-error" role="alert" className="mt-3 text-sm font-semibold text-[#ad433c]">{error}</p>}
    </div>
  );
}

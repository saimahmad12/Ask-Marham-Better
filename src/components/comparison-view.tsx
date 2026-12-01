import type { QuestionLanguage } from "@/lib/question-types";
import { directionFor } from "@/lib/question-types";

export function ComparisonView({ original, improved, language, mode }: { original: string; improved: string; language: QuestionLanguage; mode: "live" | "demo" }) {
  return (
    <section aria-labelledby="comparison-heading">
      <h2 id="comparison-heading" className="text-lg font-semibold text-[#173e39]">Original and improved</h2>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#d8e8e3] bg-white p-5"><h3 className="text-sm font-bold uppercase tracking-wide text-[#58746a]">Original question</h3><p dir={directionFor(language)} lang={language === "urdu" ? "ur" : "en"} className="mt-3 whitespace-pre-wrap break-words text-base leading-7 text-[#26473e]">{original}</p></div>
        <div className="rounded-2xl border border-[#b9dfcf] bg-[#f1faf5] p-5"><h3 className="text-sm font-bold uppercase tracking-wide text-[#087d72]">Improved question · {mode === "live" ? "Live AI" : "Demo"} response</h3><p dir={directionFor(language)} lang={language === "urdu" ? "ur" : "en"} className="mt-3 whitespace-pre-wrap break-words text-base leading-7 text-[#26473e]">{improved}</p></div>
      </div>
    </section>
  );
}

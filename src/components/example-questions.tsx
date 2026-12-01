import type { ExampleQuestion } from "@/lib/question-types";
import { directionFor } from "@/lib/question-types";

export function ExampleQuestions({ examples, disabled, onSelect }: { examples: ExampleQuestion[]; disabled: boolean; onSelect: (example: ExampleQuestion) => void }) {
  return (
    <section aria-labelledby="examples-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 id="examples-heading" className="text-lg font-semibold text-[#173e39]">Try a fictional example</h2><span className="text-sm text-[#60786f]">Only these examples have demo responses</span></div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {examples.map((example) => <button key={example.id} type="button" disabled={disabled} onClick={() => onSelect(example)} className="rounded-2xl border border-[#d8e8e3] bg-white p-4 text-left transition-colors hover:border-[#87c9b4] hover:bg-[#f4faf6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087d72] disabled:opacity-60"><span className="text-sm font-bold text-[#087d72]">{example.title}</span><span dir={directionFor(example.language)} lang={example.language === "urdu" ? "ur" : "en"} className="mt-2 block line-clamp-3 text-sm leading-6 text-[#536f64]">{example.text}</span></button>)}
      </div>
    </section>
  );
}

import type { ClarificationPrompt, QuestionLanguage } from "@/lib/question-types";
import { directionFor } from "@/lib/question-types";

export interface ClarificationAnswer { value: string; skipped: boolean }

interface ClarificationQuestionsProps {
  prompts: ClarificationPrompt[];
  answers: Record<string, ClarificationAnswer>;
  language: QuestionLanguage;
  onAnswer: (prompt: ClarificationPrompt, value: string) => void;
  onSkip: (prompt: ClarificationPrompt) => void;
  onSkipAll: () => void;
}

export function ClarificationQuestions({ prompts, answers, language, onAnswer, onSkip, onSkipAll }: ClarificationQuestionsProps) {
  if (!prompts.length) return null;
  return (
    <section aria-labelledby="clarification-heading" className="rounded-2xl border border-[#d8e8e3] bg-white p-5 sm:p-7">
      <h2 id="clarification-heading" className="text-xl font-semibold text-[#173e39]">Optional clarifications</h2>
      <p className="mt-2 text-sm leading-6 text-[#627b72]">These questions are optional. Answer only what you know, or skip them.</p>
      <button type="button" onClick={onSkipAll} className="mt-3 min-h-11 rounded-full border border-[#bdd8ce] px-4 text-sm font-semibold text-[#2b6254] hover:bg-[#f1f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087d72]">Skip all questions</button>
      <div className="mt-5 space-y-5">
        {prompts.slice(0, 3).map((prompt) => {
          const answer = answers[prompt.id] ?? { value: "", skipped: false };
          return <div key={prompt.id} className="border-t border-[#e4eee9] pt-5">
            <label htmlFor={`clarification-${prompt.id}`} dir={directionFor(language)} lang={language === "urdu" ? "ur" : language === "roman-urdu" ? "ur-Latn" : "en"} className="block text-sm font-semibold text-[#35584f]">{prompt.question}</label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row"><input id={`clarification-${prompt.id}`} value={answer.value} disabled={answer.skipped} dir={directionFor(language)} lang={language === "urdu" ? "ur" : language === "roman-urdu" ? "ur-Latn" : "en"} onChange={(event) => onAnswer(prompt, event.target.value)} placeholder={answer.skipped ? "Skipped" : "Optional answer"} className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#c9dad3] bg-[#fcfefd] px-3 text-base text-[#173e39] placeholder:text-[#73867e] disabled:bg-[#f1f4f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087d72]" /><button type="button" onClick={() => onSkip(prompt)} className="min-h-11 rounded-xl border border-[#c9dad3] px-4 text-sm font-semibold text-[#41665b] hover:bg-[#f1f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087d72]">{answer.skipped ? "Answer instead" : "Skip"}</button></div>
          </div>;
        })}
      </div>
    </section>
  );
}

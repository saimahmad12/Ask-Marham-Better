import { Check } from "lucide-react";

const labels = ["Describe", "Improve", "Review"];

export function StepIndicator({ step }: { step: 1 | 2 | 3 }) {
  return (
    <nav aria-label="Question workflow progress" className="rounded-2xl border border-[#d8e8e3] bg-white p-4 sm:p-5">
      <ol className="grid grid-cols-3 gap-2 sm:gap-4">
        {labels.map((label, index) => {
          const number = (index + 1) as 1 | 2 | 3;
          return (
            <li key={label} aria-current={step === number ? "step" : undefined} className="flex flex-col items-center gap-2 text-center sm:flex-row sm:text-left">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${step >= number ? "bg-[#087d72] text-white" : "bg-[#edf4f1] text-[#637d75]"}`}>
                {step > number ? <Check size={17} aria-hidden="true" /> : number}
              </span>
              <span className={`text-sm font-semibold ${step === number ? "text-[#173e39]" : "text-[#71867e]"}`}>{label}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

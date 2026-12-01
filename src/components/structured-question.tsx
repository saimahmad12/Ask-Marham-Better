import type { QuestionField, QuestionLanguage, StructuredQuestionData } from "@/lib/question-types";
import { directionFor, fieldLabels, fieldOrder } from "@/lib/question-types";
import { medicationLabels, medicationOptions, relationshipLabels, relationshipOptions, type RefinementControls } from "@/lib/refinement-types";

interface StructuredQuestionProps {
  fields: StructuredQuestionData;
  language: QuestionLanguage;
  mode: "live" | "demo";
  controls: RefinementControls;
  onChange: (field: QuestionField, value: string) => void;
  onControlsChange: <K extends keyof RefinementControls>(key: K, value: RefinementControls[K]) => void;
}

const controlClass = "mt-1 min-h-11 w-full rounded-xl border border-[#c9dad3] bg-[#fcfefd] px-3 text-base text-[#173e39] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087d72]";

export function StructuredQuestion({ fields, language, mode, controls, onChange, onControlsChange }: StructuredQuestionProps) {
  return (
    <section className="rounded-2xl border border-[#d8e8e3] bg-white p-5 sm:p-7" aria-labelledby="structured-heading">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="structured-heading" className="text-xl font-semibold text-[#173e39]">Structured question</h2><span className="rounded-full bg-[#e8f6ef] px-3 py-1 text-xs font-bold text-[#087d72]">{mode === "live" ? "Live AI response" : "Demo response"}</span></div>
      <p className="mt-2 text-sm leading-6 text-[#627b72]">Review each field and correct anything that does not match your intended meaning. Blank fields show “Not provided.”</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {fieldOrder.filter((field) => field !== "patientRelationship" && field !== "medication").map((field) => {
          const long = field === "symptoms" || field === "absentSymptoms" || field === "relevantInformation" || field === "doctorQuestion";
          const id = `field-${field}`;
          return <div key={field} className={field === "doctorQuestion" ? "sm:col-span-2" : ""}>
            <label htmlFor={id} className="block text-sm font-semibold text-[#35584f]">{fieldLabels[field]}</label>
            {long ? <textarea id={id} rows={field === "doctorQuestion" ? 3 : 2} dir={directionFor(language)} lang={language === "urdu" ? "ur" : "en"} value={fields[field]} onChange={(event) => onChange(field, event.target.value)} placeholder="Not provided" className="mt-1 w-full resize-y rounded-xl border border-[#c9dad3] bg-[#fcfefd] px-3 py-2.5 text-base leading-6 text-[#173e39] placeholder:text-[#73867e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087d72]" /> : <input id={id} type="text" dir={directionFor(language)} lang={language === "urdu" ? "ur" : "en"} value={fields[field]} onChange={(event) => onChange(field, event.target.value)} placeholder="Not provided" className="mt-1 min-h-11 w-full rounded-xl border border-[#c9dad3] bg-[#fcfefd] px-3 text-base text-[#173e39] placeholder:text-[#73867e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087d72]" />}
          </div>;
        })}
        <div>
          <label htmlFor="field-patientRelationship" className="block text-sm font-semibold text-[#35584f]">Patient relationship</label>
          <select id="field-patientRelationship" value={controls.relationship} onChange={(event) => onControlsChange("relationship", event.target.value as RefinementControls["relationship"])} className={controlClass}>
            {relationshipOptions.map((option) => <option key={option} value={option}>{relationshipLabels[option]}</option>)}
          </select>
          {controls.relationship === "other" && <><label htmlFor="field-otherRelationship" className="mt-3 block text-sm font-semibold text-[#35584f]">Who is the patient?</label><input id="field-otherRelationship" value={controls.otherRelationship} onChange={(event) => onControlsChange("otherRelationship", event.target.value)} maxLength={100} placeholder="Relationship, if known" className={controlClass} /></>}
        </div>
        <div>
          <label htmlFor="field-maritalStatus" className="block text-sm font-semibold text-[#35584f]">Marital status (optional)</label>
          <input id="field-maritalStatus" value={controls.maritalStatus} onChange={(event) => onControlsChange("maritalStatus", event.target.value)} maxLength={100} placeholder="Not provided" dir={directionFor(language)} className={controlClass} />
          <p className="mt-1 text-xs leading-5 text-[#627b72]">Separate from who the question is about.</p>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="field-medicationStatus" className="block text-sm font-semibold text-[#35584f]">Medication already taken</label>
          <select id="field-medicationStatus" value={controls.medicationStatus} onChange={(event) => onControlsChange("medicationStatus", event.target.value as RefinementControls["medicationStatus"])} className={controlClass}>
            {medicationOptions.map((option) => <option key={option} value={option}>{medicationLabels[option]}</option>)}
          </select>
          {controls.medicationStatus === "taken" && <><label htmlFor="field-medicationDetails" className="mt-3 block text-sm font-semibold text-[#35584f]">Medication details taken</label><input id="field-medicationDetails" value={controls.medicationDetails} onChange={(event) => onControlsChange("medicationDetails", event.target.value)} maxLength={300} placeholder="Name, dose, and timing only if known" dir={directionFor(language)} className={controlClass} /></>}
        </div>
      </div>
    </section>
  );
}

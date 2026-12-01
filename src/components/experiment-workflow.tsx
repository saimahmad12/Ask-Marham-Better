"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Copy, Download, FlaskConical } from "lucide-react";
import { experimentScenarios } from "@/lib/experiment-scenarios";
import { directionFor } from "@/lib/question-types";

type ParticipantType = "patient" | "caregiver" | "doctor";
type QuestionKind = "choice" | "text";

interface FeedbackQuestion {
  id: string;
  prompt: string;
  kind: QuestionKind;
  options?: string[];
}

interface ExperimentResponse {
  number: number;
  scenario: string;
  language: string;
  participantType: ParticipantType;
  versionA: "original" | "ai-assisted";
  versionB: "original" | "ai-assisted";
  answers: Record<string, string>;
}

const patientQuestions: FeedbackQuestion[] = [
  { id: "prefer_to_share", prompt: "Which version would you prefer to share?", kind: "choice", options: ["A", "B", "Either", "Not sure"] },
  { id: "easier_to_understand", prompt: "Which version is easier to understand?", kind: "choice", options: ["A", "B", "About the same", "Not sure"] },
  { id: "meaning_preserved", prompt: "Is the original meaning preserved?", kind: "choice", options: ["Yes", "Partly", "No", "Not sure"] },
  { id: "usefulness_1_to_5", prompt: "How useful is this feature on a scale of 1 to 5?", kind: "choice", options: ["1", "2", "3", "4", "5"] },
  { id: "concerns_or_improvements", prompt: "What concerns or improvements do you have?", kind: "text" },
];

const doctorQuestions: FeedbackQuestion[] = [
  { id: "communicates_more_clearly", prompt: "Which question communicates the concern more clearly?", kind: "choice", options: ["A", "B", "About the same", "Not sure"] },
  { id: "fewer_clarifications", prompt: "Which question would require fewer clarification questions?", kind: "choice", options: ["A", "B", "About the same", "Not sure"] },
  { id: "changed_or_lost", prompt: "Has any important information been changed or lost?", kind: "choice", options: ["Yes", "No", "Not sure"] },
  { id: "still_missing", prompt: "What information is still missing?", kind: "text" },
  { id: "useful_in_workflow", prompt: "Would this feature be useful in your workflow?", kind: "choice", options: ["Yes", "Maybe", "No", "Not sure"] },
];

const exportColumns = ["number", "scenario", "language", "participantType", "versionA", "versionB", ...new Set([...patientQuestions, ...doctorQuestions].map((question) => question.id))];

function csvCell(value: string | number): string {
  const raw = String(value);
  const safe = /^[=+\-@\t\r]/u.test(raw.trimStart()) ? `'${raw}` : raw;
  return `"${safe.replaceAll('"', '""')}"`;
}

function toCsv(responses: ExperimentResponse[]): string {
  const rows = responses.map((response) => exportColumns.map((column) => {
    const value = column in response ? response[column as keyof Omit<ExperimentResponse, "answers">] : response.answers[column] ?? "";
    return csvCell(value);
  }).join(","));
  return `\uFEFF${[exportColumns.join(","), ...rows].join("\r\n")}`;
}

function downloadLocal(filename: string, content: string, mime: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function ExperimentWorkflow() {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [presentationNumber, setPresentationNumber] = useState(0);
  const [participantType, setParticipantType] = useState<ParticipantType | "">("");
  const [responses, setResponses] = useState<ExperimentResponse[]>([]);
  const [saved, setSaved] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const [message, setMessage] = useState("");
  const scenario = experimentScenarios[scenarioIndex];
  const originalFirst = presentationNumber % 2 === 0;
  const questionList = participantType === "doctor" ? doctorQuestions : patientQuestions;

  function changeScenario(index: number) {
    setScenarioIndex(index);
    setPresentationNumber((current) => current + 1);
    setSaved(false);
    setShowSources(false);
    setMessage("");
  }

  function nextComparison() {
    changeScenario((scenarioIndex + 1) % experimentScenarios.length);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function saveResponse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!participantType) return;
    const form = new FormData(event.currentTarget);
    const answers = Object.fromEntries(questionList.map((item) => [item.id, String(form.get(item.id) ?? "").trim()]));
    if (questionList.some((item) => item.kind === "choice" && !answers[item.id])) {
      setMessage("Please answer the choice questions before saving this response.");
      return;
    }
    setResponses((current) => [...current, {
      number: current.length + 1,
      scenario: scenario.id,
      language: scenario.language,
      participantType,
      versionA: originalFirst ? "original" : "ai-assisted",
      versionB: originalFirst ? "ai-assisted" : "original",
      answers,
    }]);
    setSaved(true);
    setMessage("Response added to this browser session. Export or copy it before closing the page.");
  }

  async function copyResponses() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(responses, null, 2));
      setMessage("Session responses copied as JSON.");
    } catch {
      setMessage("Clipboard access is unavailable. Download JSON or CSV instead.");
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="max-w-3xl">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.12em] text-[#087d72]"><FlaskConical size={17} aria-hidden="true" />Facilitator-led usability experiment</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#173e39] sm:text-4xl">Compare two ways to ask a doctor</h1>
        <p className="mt-3 text-base leading-7 text-[#58746a]">Show each participant the same fictional concern in two versions. Ask for their own view before revealing how the versions were prepared.</p>
      </div>

      <aside className="mt-7 rounded-2xl border border-[#c7dfd4] bg-[#f0f7f3] p-5 text-sm leading-6 text-[#315b50]" aria-label="Experiment privacy notice">
        <strong>Use synthetic scenarios only.</strong> One version is an original question; the other is a previously generated, reviewed Gemini response. This page makes no live AI call. Responses stay in browser memory until you explicitly copy or download them. Do not enter names, contact details, medical records, or real patient information.
      </aside>

      <div className="mt-8 grid gap-4 rounded-2xl border border-[#d8e8e3] bg-white p-5 sm:grid-cols-2 sm:p-7">
        <div><label htmlFor="participant-type" className="block text-sm font-semibold text-[#35584f]">Participant type</label><p className="mt-1 text-sm text-[#627b72]">The facilitator selects the participant&apos;s role.</p><select id="participant-type" value={participantType} onChange={(event) => { setParticipantType(event.target.value as ParticipantType | ""); setSaved(false); setShowSources(false); setMessage(""); }} className="mt-3 min-h-12 w-full rounded-xl border border-[#c9dad3] bg-white px-3 text-base text-[#173e39] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087d72]"><option value="">Select a role</option><option value="patient">Patient</option><option value="caregiver">Caregiver</option><option value="doctor">Doctor</option></select></div>
        <div><label htmlFor="scenario" className="block text-sm font-semibold text-[#35584f]">Synthetic scenario</label><p className="mt-1 text-sm text-[#627b72]">Both versions use the same facts and language.</p><select id="scenario" value={scenarioIndex} onChange={(event) => changeScenario(Number(event.target.value))} className="mt-3 min-h-12 w-full rounded-xl border border-[#c9dad3] bg-white px-3 text-base text-[#173e39] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087d72]">{experimentScenarios.map((item, index) => <option key={item.id} value={index}>{item.title}</option>)}</select></div>
      </div>

      <section className="mt-8" aria-labelledby="comparison-title">
        <div className="flex flex-wrap items-end justify-between gap-2"><div><h2 id="comparison-title" className="text-xl font-semibold text-[#173e39]">Question comparison</h2><p className="mt-1 text-sm leading-6 text-[#627b72]">Read both versions before answering. The order alternates with each new comparison.</p></div><span className="rounded-full bg-[#e8f6ef] px-3 py-1 text-xs font-bold text-[#087d72]">{scenario.language === "urdu" ? "Urdu" : scenario.language === "roman-urdu" ? "Roman Urdu" : "English"}</span></div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {(["A", "B"] as const).map((label) => {
            const isOriginal = label === "A" ? originalFirst : !originalFirst;
            return <article key={`${scenario.id}-${presentationNumber}-${label}`} className="min-w-0 rounded-2xl border border-[#d8e8e3] bg-white p-5 sm:p-6"><h3 className="text-sm font-bold uppercase tracking-[0.12em] text-[#087d72]">Version {label}</h3><p dir={directionFor(scenario.language)} lang={scenario.language === "urdu" ? "ur" : scenario.language === "roman-urdu" ? "ur-Latn" : "en"} className="mt-4 whitespace-pre-wrap break-words text-base leading-8 text-[#26473e]">{isOriginal ? scenario.original : scenario.improved}</p></article>;
          })}
        </div>
      </section>

      <form key={`${scenario.id}-${presentationNumber}-${participantType}`} onSubmit={saveResponse} onChange={() => { if (saved) setSaved(false); }} className="mt-8 rounded-2xl border border-[#d8e8e3] bg-white p-5 sm:p-7">
        <h2 className="text-xl font-semibold text-[#173e39]">Participant feedback</h2>
        <p className="mt-2 text-sm leading-6 text-[#627b72]">Choose what you think. Free-text answers are optional; leave out all personal or patient details.</p>
        {!participantType ? <p role="status" className="mt-6 rounded-xl bg-[#f0f7f3] p-4 text-sm text-[#315b50]">Select a participant type to see the questions.</p> : <>
          <div className="mt-6 space-y-6">{questionList.map((item, index) => item.kind === "text" ? <div key={item.id}><label htmlFor={item.id} className="block text-sm font-semibold text-[#35584f]">{index + 1}. {item.prompt}</label><textarea id={item.id} name={item.id} rows={3} maxLength={600} placeholder="Optional; no personal or patient details" className="mt-2 w-full resize-y rounded-xl border border-[#c9dad3] bg-[#fcfefd] p-3 text-base leading-7 text-[#173e39] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087d72]" /></div> : <fieldset key={item.id}><legend className="text-sm font-semibold text-[#35584f]">{index + 1}. {item.prompt}</legend><div className="mt-3 flex flex-wrap gap-2">{item.options?.map((option) => <label key={option} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#c9dad3] px-4 text-sm font-medium text-[#35584f] has-checked:border-[#087d72] has-checked:bg-[#e8f6ef] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#087d72]"><input type="radio" name={item.id} value={option} required className="accent-[#087d72]" />{option}</label>)}</div></fieldset>)}</div>
          <button type="submit" disabled={saved} className="mt-8 min-h-12 w-full rounded-full bg-[#087d72] px-6 font-semibold text-white hover:bg-[#06675e] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">{saved ? "Response added" : "Add response to this session"}</button>
        </>}
      </form>

      {message && <p role="status" className="mt-4 rounded-xl border border-[#c7dfd4] bg-[#f0faf5] p-4 text-sm leading-6 text-[#315b50]">{message}</p>}
      {saved && <div className="mt-5 flex flex-wrap items-center gap-3"><button type="button" onClick={() => setShowSources((current) => !current)} className="min-h-11 rounded-full border border-[#bdd8ce] px-5 text-sm font-semibold text-[#2b6254] hover:bg-white">{showSources ? "Hide sources" : "Reveal sources"}</button><button type="button" onClick={nextComparison} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#bdd8ce] px-5 text-sm font-semibold text-[#2b6254] hover:bg-white">Next comparison <ArrowRight size={16} aria-hidden="true" /></button>{showSources && <p className="w-full text-sm text-[#35584f]">Version A: {originalFirst ? "original" : "previously generated AI-assisted"}. Version B: {originalFirst ? "previously generated AI-assisted" : "original"}.</p>}</div>}

      <section className="mt-10 rounded-2xl border border-[#d8e8e3] bg-white p-5 sm:p-7" aria-labelledby="session-heading">
        <h2 id="session-heading" className="text-xl font-semibold text-[#173e39]">Local session responses</h2>
        <p className="mt-2 text-sm leading-6 text-[#627b72]">{responses.length} response{responses.length === 1 ? "" : "s"} added. Nothing is uploaded or stored after this page closes. Export before leaving.</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap"><button type="button" onClick={copyResponses} disabled={!responses.length} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#bdd8ce] px-5 text-sm font-semibold text-[#2b6254] hover:bg-[#f1f8f4] disabled:opacity-50"><Copy size={16} aria-hidden="true" />Copy JSON</button><button type="button" onClick={() => downloadLocal("ask-marham-experiment.json", JSON.stringify(responses, null, 2), "application/json")} disabled={!responses.length} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#bdd8ce] px-5 text-sm font-semibold text-[#2b6254] hover:bg-[#f1f8f4] disabled:opacity-50"><Download size={16} aria-hidden="true" />Download JSON</button><button type="button" onClick={() => downloadLocal("ask-marham-experiment.csv", toCsv(responses), "text/csv;charset=utf-8")} disabled={!responses.length} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#bdd8ce] px-5 text-sm font-semibold text-[#2b6254] hover:bg-[#f1f8f4] disabled:opacity-50"><Download size={16} aria-hidden="true" />Download CSV</button></div>
      </section>
    </div>
  );
}

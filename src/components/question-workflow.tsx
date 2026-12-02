"use client";

import { useState } from "react";
import { LoaderCircle, RotateCcw, Sparkles } from "lucide-react";
import { ClarificationQuestions, type ClarificationAnswer } from "./clarification-questions";
import { ComparisonView } from "./comparison-view";
import { ExampleQuestions } from "./example-questions";
import { QuestionInput } from "./question-input";
import { QuestionPreview } from "./question-preview";
import { SafetyNotice } from "./safety-notice";
import { StepIndicator } from "./step-indicator";
import { StructuredQuestion } from "./structured-question";
import { exampleQuestions, improveQuestionMock } from "@/lib/mock-question-service";
import { composeDoctorQuestion } from "@/lib/natural-question";
import { confirmedFields, inferRefinementControls, isMaritalStatusValue, isNoMedicationValue, type RefinementControls } from "@/lib/refinement-types";
import type { RefineRequest } from "@/lib/refine-schema";
import type {
  ClarificationPrompt, ExampleQuestion, ImprovementResult, QuestionField,
  QuestionLanguage, StructuredQuestionData,
} from "@/lib/question-types";

type Mode = "demo" | "live";
type LiveAiAccess = "off" | "local" | "reviewer";

export function QuestionWorkflow({ liveAiAccess }: { liveAiAccess: LiveAiAccess }) {
  const liveAiAvailable = liveAiAccess !== "off";
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [mode, setMode] = useState<Mode>("demo");
  const [reviewerCode, setReviewerCode] = useState("");
  const [reviewerError, setReviewerError] = useState("");
  const [language, setLanguage] = useState<QuestionLanguage>("english");
  const [question, setQuestion] = useState("");
  const [syntheticConfirmed, setSyntheticConfirmed] = useState(false);
  const [processedInput, setProcessedInput] = useState("");
  const [processedLanguage, setProcessedLanguage] = useState<QuestionLanguage>("english");
  const [processedMode, setProcessedMode] = useState<Mode>("demo");
  const [result, setResult] = useState<ImprovementResult | null>(null);
  const [fields, setFields] = useState<StructuredQuestionData | null>(null);
  const [controls, setControls] = useState<RefinementControls>({ relationship: "not-specified", otherRelationship: "", maritalStatus: "", medicationStatus: "not-specified", medicationDetails: "" });
  const [editedFields, setEditedFields] = useState<RefineRequest["editedFields"]>([]);
  const [generatedQuestion, setGeneratedQuestion] = useState("");
  const [draftNeedsGeneration, setDraftNeedsGeneration] = useState(false);
  const [refining, setRefining] = useState(false);
  const [refineError, setRefineError] = useState("");
  const [answers, setAnswers] = useState<Record<string, ClarificationAnswer>>({});
  const [finalQuestion, setFinalQuestion] = useState("");
  const [previewEdited, setPreviewEdited] = useState(false);
  const [reviewNotice, setReviewNotice] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const [error, setError] = useState("");
  const [serviceError, setServiceError] = useState("");
  const [demoUnavailable, setDemoUnavailable] = useState("");
  const [loading, setLoading] = useState(false);

  function reset() {
    setStep(1);
    setMode("demo");
    setReviewerCode("");
    setReviewerError("");
    setLanguage("english");
    setQuestion("");
    setSyntheticConfirmed(false);
    setProcessedInput("");
    setResult(null);
    setFields(null);
    setControls({ relationship: "not-specified", otherRelationship: "", maritalStatus: "", medicationStatus: "not-specified", medicationDetails: "" });
    setEditedFields([]);
    setGeneratedQuestion("");
    setDraftNeedsGeneration(false);
    setRefining(false);
    setRefineError("");
    setAnswers({});
    setFinalQuestion("");
    setPreviewEdited(false);
    setReviewNotice("");
    setConfirmed(false);
    setSubmitted(false);
    setCopied(false);
    setCopyError("");
    setError("");
    setServiceError("");
    setDemoUnavailable("");
  }

  function clearMessages() {
    setError("");
    setReviewerError("");
    setServiceError("");
    setDemoUnavailable("");
  }

  function selectExample(example: ExampleQuestion) {
    setQuestion(example.text);
    setLanguage(example.language);
    setSyntheticConfirmed(false);
    clearMessages();
  }

  async function improveLive(): Promise<ImprovementResult> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 38_000);
    try {
      const response = await fetch("/api/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(liveAiAccess === "reviewer" ? { "X-Reviewer-Code": reviewerCode } : {}) },
        body: JSON.stringify({ question, preferredLanguage: language, syntheticDataConfirmed: true }),
        cache: "no-store",
        signal: controller.signal,
      });
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message = typeof body === "object" && body !== null && "message" in body && typeof body.message === "string"
          ? body.message : "Live AI could not process this question. Please retry.";
        throw new Error(message);
      }
      if (typeof body !== "object" || body === null || !("mode" in body) || body.mode !== "live") {
        throw new Error("We could not read the AI response. Your question is still here; please retry.");
      }
      return body as ImprovementResult;
    } finally {
      clearTimeout(timeout);
    }
  }

  async function handleImprove() {
    if (mode === "live" && !liveAiAvailable) {
      setServiceError("Live AI is unavailable here. Select Demo mode to try a fictional example.");
      return;
    }
    if (!question.trim()) {
      setError("Please enter a question or select a fictional example.");
      return;
    }
    if (question.length > 1500) {
      setError("The question must be 1,500 characters or fewer.");
      return;
    }
    if (mode === "live" && !syntheticConfirmed) {
      setError("Confirm that this question contains synthetic information before using Live AI.");
      return;
    }
    if (mode === "live" && liveAiAccess === "reviewer" && !reviewerCode.trim()) {
      setReviewerError("Enter your reviewer access code before using Live AI.");
      return;
    }
    clearMessages();
    if (result && fields && question === processedInput && language === processedLanguage && mode === processedMode) {
      setStep(2);
      return;
    }

    setLoading(true);
    try {
      let next: ImprovementResult;
      if (mode === "demo") {
        const demo = await improveQuestionMock(question);
        if (demo.status === "unavailable") {
          setDemoUnavailable(demo.message);
          return;
        }
        next = {
          mode: "demo",
          fields: demo.fields,
          clarifications: demo.clarifications,
          improvedQuestion: demo.improvedQuestion,
        };
      } else {
        next = await improveLive();
      }
      setResult(next);
      setFields(next.fields);
      setControls(inferRefinementControls(next.fields, question));
      setProcessedInput(question);
      setProcessedLanguage(language);
      setProcessedMode(mode);
      setEditedFields([]);
      setGeneratedQuestion(next.improvedQuestion);
      setDraftNeedsGeneration(false);
      setRefineError("");
      setAnswers({});
      setFinalQuestion("");
      setPreviewEdited(false);
      setReviewNotice("");
      setConfirmed(false);
      setSubmitted(false);
      setCopied(false);
      setStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (cause) {
      setServiceError(cause instanceof Error && cause.name === "AbortError"
        ? "The live request took too long. Your question is still here; please retry."
        : cause instanceof TypeError ? "Could not connect to Live AI. Check your connection and retry."
          : cause instanceof Error ? cause.message : "Live AI is unavailable. Your question is still here; please retry.");
    } finally {
      setLoading(false);
    }
  }

  function changeField(field: QuestionField, value: string) {
    setFields((current) => current ? { ...current, [field]: value } : current);
    setEditedFields((current) => current.includes(field) ? current : [...current, field]);
    setDraftNeedsGeneration(true);
    setRefineError("");
    setPreviewEdited(false);
    setConfirmed(false);
    setSubmitted(false);
  }

  function changeControls<K extends keyof RefinementControls>(key: K, value: RefinementControls[K]) {
    setControls((current) => ({ ...current, [key]: value,
      ...(key === "relationship" && value !== "other" ? { otherRelationship: "" } : {}),
      ...(key === "medicationStatus" && value !== "taken" ? { medicationDetails: "" } : {}),
    }));
    setEditedFields((current) => current.includes(key) ? current : [...current, key]);
    setDraftNeedsGeneration(true);
    setRefineError("");
    setPreviewEdited(false);
    setConfirmed(false);
    setSubmitted(false);
  }

  function answerClarification(prompt: ClarificationPrompt, value: string) {
    setAnswers((current) => ({ ...current, [prompt.id]: { value, skipped: false } }));
    if (prompt.field === "patientRelationship") {
      const inferred = inferRefinementControls({ ...(fields as StructuredQuestionData), patientRelationship: value }, question);
      setControls((current) => ({ ...current, relationship: inferred.relationship, otherRelationship: inferred.otherRelationship,
        maritalStatus: inferred.maritalStatus || current.maritalStatus }));
    }
    if (prompt.field === "medication") {
      const inferred = inferRefinementControls({ ...(fields as StructuredQuestionData), medication: value }, question);
      setControls((current) => ({ ...current, medicationStatus: inferred.medicationStatus, medicationDetails: inferred.medicationDetails }));
    }
    changeField(prompt.field, value);
  }

  function toggleSkip(prompt: ClarificationPrompt) {
    const oldAnswer = answers[prompt.id] ?? { value: "", skipped: false };
    const skipping = !oldAnswer.skipped;
    setAnswers((current) => ({ ...current, [prompt.id]: { value: skipping ? "" : oldAnswer.value, skipped: skipping } }));
    if (skipping && fields?.[prompt.field] === oldAnswer.value) {
      if (prompt.field === "medication") setControls((current) => ({ ...current, medicationStatus: "not-specified", medicationDetails: "" }));
      if (prompt.field === "patientRelationship" && result) {
        const inferred = inferRefinementControls(result.fields, question);
        setControls((current) => ({ ...current, relationship: inferred.relationship, otherRelationship: inferred.otherRelationship }));
      }
      changeField(prompt.field, "");
    }
  }

  function skipAllClarifications() {
    if (!result) return;
    setFields((current) => {
      if (!current) return current;
      const next = { ...current };
      for (const prompt of result.clarifications) {
        const answer = answers[prompt.id];
        if (answer?.value && next[prompt.field] === answer.value) next[prompt.field] = "";
      }
      return next;
    });
    setAnswers(Object.fromEntries(result.clarifications.map((prompt) => [prompt.id, { value: "", skipped: true }])));
    if (result.clarifications.some((prompt) => prompt.field === "medication")) setControls((current) => ({ ...current, medicationStatus: "not-specified", medicationDetails: "" }));
    if (result.clarifications.some((prompt) => prompt.field === "patientRelationship")) {
      const inferred = inferRefinementControls(result.fields, question);
      setControls((current) => ({ ...current, relationship: inferred.relationship, otherRelationship: inferred.otherRelationship }));
    }
    setEditedFields((current) => [...new Set([...current, ...result.clarifications.map((prompt) => prompt.field)])]);
    setDraftNeedsGeneration(true);
    setRefineError("");
    setPreviewEdited(false);
    setConfirmed(false);
    setSubmitted(false);
  }

  async function generateFinalQuestion() {
    if (!fields || !result) return;
    if (controls.relationship === "other" && !controls.otherRelationship.trim()) { setRefineError("Describe the patient relationship or choose another option."); return; }
    if (controls.relationship === "other" && isMaritalStatusValue(controls.otherRelationship)) { setRefineError("Use the separate Marital status field for unmarried or married; choose who the patient is above."); return; }
    if (controls.medicationStatus === "taken" && !controls.medicationDetails.trim()) { setRefineError("Add medication details or choose a different medication status."); return; }
    if (controls.medicationStatus === "taken" && isNoMedicationValue(controls.medicationDetails)) { setRefineError("Choose No medication taken instead of entering 'no' as medication details."); return; }
    if (result.mode === "live" && liveAiAccess === "reviewer" && !reviewerCode.trim()) { setRefineError("Return to the first step and enter your reviewer access code."); return; }
    setRefining(true);
    setRefineError("");
    try {
      let draft: string;
      if (result.mode === "demo") {
        draft = composeDoctorQuestion(fields, language, controls);
      } else {
        if (!liveAiAvailable || !syntheticConfirmed) throw new Error("Confirm that the information is synthetic before using Live AI.");
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 38_000);
        try {
          const response = await fetch("/api/refine", {
            method: "POST", headers: { "Content-Type": "application/json", ...(liveAiAccess === "reviewer" ? { "X-Reviewer-Code": reviewerCode } : {}) }, cache: "no-store", signal: controller.signal,
            body: JSON.stringify({
              originalQuestion: question, confirmedInformation: { fields: confirmedFields(fields, controls), controls },
              editedFields, clarificationAnswers: result.clarifications.map((prompt) => ({
                field: prompt.field, question: prompt.question, answer: answers[prompt.id]?.value ?? "", skipped: answers[prompt.id]?.skipped ?? false,
              })),
              preferredLanguage: language, syntheticDataConfirmed: syntheticConfirmed,
            } satisfies RefineRequest),
          });
          const body: unknown = await response.json().catch(() => null);
          if (!response.ok) throw new Error(typeof body === "object" && body !== null && "message" in body && typeof body.message === "string" ? body.message : "Could not generate the final question. Please retry.");
          if (typeof body !== "object" || body === null || !("finalQuestion" in body) || typeof body.finalQuestion !== "string") throw new Error("Could not read the final question. Please retry.");
          draft = body.finalQuestion;
        } finally { clearTimeout(timeout); }
      }
      setGeneratedQuestion(draft);
      setDraftNeedsGeneration(false);
      setPreviewEdited(false);
      setFinalQuestion(draft);
      setReviewNotice(result.mode === "live" ? "Live AI draft generated from the information you confirmed. Check every detail." : "Demo draft generated locally from the fields you confirmed. Check every detail.");
      setConfirmed(false);
      setSubmitted(false);
    } catch (cause) {
      setRefineError(cause instanceof Error && cause.name === "AbortError" ? "The request took too long. Your edits are still here; please retry."
        : cause instanceof TypeError ? "Could not connect to Live AI. Your edits are still here; please retry."
          : cause instanceof Error ? cause.message : "The final question could not be generated. Please retry.");
    } finally { setRefining(false); }
  }

  function continueToReview() {
    if (!fields || !result || draftNeedsGeneration || refining || !generatedQuestion) return;
    if (!previewEdited) setFinalQuestion(generatedQuestion);
    setConfirmed(false);
    setStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function copyQuestion() {
    setCopyError("");
    try {
      await navigator.clipboard.writeText(finalQuestion);
      setCopied(true);
    } catch {
      setCopied(false);
      setCopyError("Clipboard access was unavailable. Please select and copy the final question manually.");
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="max-w-2xl">
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#087d72]">Interactive product prototype</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#173e39] sm:text-4xl">Prepare a clearer question for your doctor</h1>
        <p className="mt-3 text-base leading-7 text-[#58746a]">Review every detail before using the final question. This tool does not provide medical advice.</p>
      </div>
      <div className="mt-7"><StepIndicator step={step} /></div>

      {step === 1 && <fieldset className="mt-6 rounded-2xl border border-[#d8e8e3] bg-white p-5 sm:p-6">
        <legend className="px-1 text-base font-semibold text-[#173e39]">Processing mode</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={`flex cursor-pointer gap-3 rounded-xl border p-4 ${mode === "demo" ? "border-[#69b79e] bg-[#f0faf5]" : "border-[#d8e8e3]"}`}>
            <input type="radio" name="mode" value="demo" checked={mode === "demo"} disabled={loading} onChange={() => { setMode("demo"); clearMessages(); }} className="mt-1 accent-[#087d72]" />
            <span><strong className="block text-[#173e39]">Demo mode</strong><span className="mt-1 block text-sm leading-6 text-[#58746a]">Four predefined fictional responses. No external request.</span></span>
          </label>
          {liveAiAvailable && <label className={`flex cursor-pointer gap-3 rounded-xl border p-4 ${mode === "live" ? "border-[#69b79e] bg-[#f0faf5]" : "border-[#d8e8e3]"}`}>
            <input type="radio" name="mode" value="live" checked={mode === "live"} disabled={loading} onChange={() => { setMode("live"); setSyntheticConfirmed(false); clearMessages(); }} className="mt-1 accent-[#087d72]" />
            <span><strong className="block text-[#173e39]">{liveAiAccess === "reviewer" ? "Reviewer Live AI" : "Live AI mode"}</strong><span className="mt-1 block text-sm leading-6 text-[#58746a]">Sends synthetic text to Google Gemini for a structured response.</span></span>
          </label>}
        </div>
        {!liveAiAvailable && <p className="mt-3 text-sm text-[#58746a]">Public demo: only predefined fictional responses are available. Live AI is disabled.</p>}
      </fieldset>}

      <div className="mt-5"><SafetyNotice live={mode === "live"} /></div>

      {step === 1 && <div className="mt-8 space-y-7">
        {mode === "live" && liveAiAccess === "reviewer" && <div className="rounded-2xl border border-[#d8e8e3] bg-white p-5 sm:p-6">
          <label htmlFor="reviewer-code" className="block text-sm font-semibold text-[#173e39]">Reviewer access code</label>
          <input id="reviewer-code" type="password" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={128} value={reviewerCode}
            onChange={(event) => { setReviewerCode(event.target.value); setReviewerError(""); clearMessages(); }}
            aria-invalid={Boolean(reviewerError)} aria-describedby={reviewerError ? "reviewer-code-error" : "reviewer-code-help"}
            className="mt-2 min-h-12 w-full rounded-xl border border-[#bdd8ce] bg-white px-4 text-base text-[#173e39] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087d72]" />
          <p id="reviewer-code-help" className="mt-2 text-sm leading-6 text-[#58746a]">Ask the experiment facilitator for a code. It is kept only in this page and sent to this server to check access.</p>
          {reviewerError && <p id="reviewer-code-error" role="alert" className="mt-2 text-sm text-[#9b432b]">{reviewerError}</p>}
        </div>}
        <QuestionInput value={question} language={language} error={error} disabled={loading}
          onChange={(value) => { setQuestion(value); setSyntheticConfirmed(false); clearMessages(); }}
          onLanguageChange={(value) => { setLanguage(value); clearMessages(); }}
          onClear={() => { setQuestion(""); setSyntheticConfirmed(false); clearMessages(); }} />
        <ExampleQuestions examples={exampleQuestions} disabled={loading} onSelect={selectExample} />
        {mode === "live" && <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#c7dfd4] bg-white p-4 text-sm leading-6 text-[#315b50]">
          <input type="checkbox" checked={syntheticConfirmed} disabled={loading} onChange={(event) => { setSyntheticConfirmed(event.target.checked); setError(""); }} className="mt-1 h-4 w-4 accent-[#087d72]" />
          <span>I confirm this question contains fictional information only. I understand that Live AI sends it to Google Gemini for processing.</span>
        </label>}
        {demoUnavailable && <div role="status" className="rounded-2xl border border-[#e8d9b9] bg-[#fffaf0] p-4 text-sm leading-6 text-[#6d552c]"><strong>Demo response unavailable.</strong> {demoUnavailable}</div>}
        {serviceError && <div role="alert" className="rounded-2xl border border-[#e8d9b9] bg-[#fffaf0] p-4 text-sm leading-6 text-[#6d552c]"><strong>Live AI request failed.</strong> {serviceError}<button type="button" disabled={loading} onClick={handleImprove} className="mt-3 block min-h-10 rounded-full border border-[#b7cdbf] px-4 font-semibold hover:bg-white">Retry live request</button></div>}
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <button type="button" onClick={handleImprove} disabled={loading} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#087d72] px-6 font-semibold text-white hover:bg-[#06675e] disabled:cursor-wait disabled:opacity-70 sm:w-auto">{loading ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> : <Sparkles size={18} aria-hidden="true" />}{loading ? "Preparing your question..." : mode === "live" ? "Improve with Live AI" : "See demo improvement"}</button>
          <span role="status" className="text-sm text-[#627b72]">{loading ? mode === "live" ? "This can take up to 30 seconds. Your question stays on this page." : "Preparing the stored example..." : mode === "live" ? "Live AI · External processing" : "Demo mode · No external AI call"}</span>
        </div>
      </div>}

      {step === 2 && fields && result && <div className="mt-8 space-y-7">
        <ComparisonView original={question} improved={result.improvedQuestion} language={language} mode={result.mode} />
        <p className="text-sm leading-6 text-[#58746a]">The comparison above shows the first response. Generate a final question after making edits to include your corrections.</p>
        <StructuredQuestion fields={fields} controls={controls} language={language} mode={result.mode} onChange={changeField} onControlsChange={changeControls} />
        <ClarificationQuestions prompts={result.clarifications} answers={answers} language={language} onAnswer={answerClarification} onSkip={toggleSkip} onSkipAll={skipAllClarifications} />
        {refineError && <p role="alert" className="rounded-xl border border-[#e8d9b9] bg-[#fffaf0] p-4 text-sm leading-6 text-[#6d552c]">{refineError} Your edits are still here.</p>}
        <div className="rounded-2xl border border-[#c7dfd4] bg-[#f0f7f3] p-4 sm:p-5">
          <button type="button" onClick={generateFinalQuestion} disabled={refining} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#087d72] px-6 font-semibold text-white hover:bg-[#06675e] disabled:cursor-wait disabled:opacity-70 sm:w-auto">{refining && <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />}{refining ? "Generating final question..." : "Generate final question"}</button>
          <p role="status" className="mt-2 text-sm leading-6 text-[#41665b]">{refining ? "This can take up to 30 seconds. Your edits stay on this page." : result.mode === "live" ? "Clicking sends only confirmed synthetic information to Google Gemini. No request runs while you type." : "Demo mode generates a local draft without contacting Gemini."}</p>
          {draftNeedsGeneration && <p className="mt-2 text-sm font-semibold text-[#315b50]">Your edits are waiting to be included in a new final question.</p>}
          {!draftNeedsGeneration && generatedQuestion !== result.improvedQuestion && <p className="mt-2 text-sm font-semibold text-[#315b50]">Final draft is ready to review.</p>}
        </div>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between"><button type="button" onClick={() => setStep(1)} disabled={refining} className="min-h-12 rounded-full border border-[#bdd8ce] px-6 font-semibold text-[#2b6254] hover:bg-white">Back to question</button><button type="button" onClick={continueToReview} disabled={draftNeedsGeneration || refining || !generatedQuestion} className="min-h-12 rounded-full bg-[#087d72] px-6 font-semibold text-white hover:bg-[#06675e] disabled:cursor-not-allowed disabled:opacity-50">Continue to review</button></div>
      </div>}

      {step === 3 && result && <div className="mt-8 space-y-6">
        {reviewNotice && <p role="status" className="rounded-xl border border-[#c7dfd4] bg-[#f0faf5] p-4 text-sm text-[#315b50]">{reviewNotice}</p>}
        <QuestionPreview value={finalQuestion} language={language} mode={result.mode} confirmed={confirmed} copied={copied} copyError={copyError} submitted={submitted}
          onChange={(value) => { setFinalQuestion(value); setPreviewEdited(true); setReviewNotice(""); setConfirmed(false); setSubmitted(false); setCopied(false); setCopyError(""); }}
          onConfirm={setConfirmed} onCopy={copyQuestion} />
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"><button type="button" onClick={() => setStep(2)} className="min-h-12 rounded-full border border-[#bdd8ce] px-6 font-semibold text-[#2b6254] hover:bg-white">Back to improvements</button><button type="button" onClick={() => setSubmitted(true)} disabled={!confirmed || !finalQuestion.trim() || submitted} className="min-h-12 rounded-full bg-[#087d72] px-6 font-semibold text-white hover:bg-[#06675e] disabled:cursor-not-allowed disabled:opacity-50">Simulate submission</button><button type="button" onClick={reset} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-4 font-semibold text-[#2b6254] hover:bg-white"><RotateCcw size={17} aria-hidden="true" />Start over</button></div>
        {!confirmed && <p className="text-sm text-[#627b72]">Confirm the meaning above to enable the submission simulation.</p>}
      </div>}
    </div>
  );
}

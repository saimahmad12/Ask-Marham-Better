import { ClipboardList, HeartPulse, Languages, LockKeyhole, MessageCircleMore, Stethoscope } from "lucide-react";

const steps = [
  { icon: MessageCircleMore, title: "Start in your own words", description: "Describe the concern naturally in Roman Urdu, Urdu, or English." },
  { icon: ClipboardList, title: "Organize what matters", description: "Bring symptoms, timing, and the main question into a clear format." },
  { icon: Stethoscope, title: "Speak with your doctor", description: "Use the clearer question to guide a conversation with a qualified clinician." },
];

export default function Home() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#f7faf9] text-[#173834]">
      <header className="relative z-10 border-b border-[#dcebe7] bg-white/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
          <a href="#top" className="flex items-center gap-3 text-lg font-bold tracking-tight" aria-label="Ask Marham Better home">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#087d72] text-white"><HeartPulse aria-hidden="true" size={23} /></span>
            <span>Ask Marham <span className="text-[#087d72]">Better</span></span>
          </a>
          <nav aria-label="Main navigation" className="hidden items-center gap-8 text-sm font-medium text-[#46635f] md:flex">
            <a className="hover:text-[#087d72]" href="#how-it-works">How it works</a>
            <a className="hover:text-[#087d72]" href="#example">Example</a>
            <a className="hover:text-[#087d72]" href="#principles">Our approach</a>
          </nav>
          <a href="#example" className="hidden rounded-full border border-[#bfd9d3] px-5 py-2.5 text-sm font-semibold text-[#086d64] hover:bg-[#edf7f4] sm:inline-flex">View example</a>
        </div>
      </header>

      <main id="top">
        <section className="relative isolate">
          <div className="pointer-events-none absolute -right-32 -top-40 -z-10 h-[540px] w-[540px] rounded-full bg-[#d6f2e9] blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -left-48 -z-10 h-[420px] w-[420px] rounded-full bg-[#e3f4ef] blur-3xl" />
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-16 sm:px-8 sm:pt-20 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20 lg:px-12 lg:pb-28 lg:pt-24">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#c6e6da] bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#087d72] sm:text-sm"><span className="h-2 w-2 rounded-full bg-[#0aa88e]" />A communication prototype for Pakistan</span>
              <h1 className="mt-7 max-w-2xl text-4xl font-bold leading-[1.12] tracking-[-0.045em] text-[#113d38] sm:text-5xl lg:text-[4.25rem]">Your health question, <span className="text-[#087d72]">easier to explain.</span></h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-[#526b66] sm:text-xl">Finding the right words can be hard, especially when your thoughts come in more than one language. Ask Marham Better explores a simpler way to prepare a clear question for your doctor.</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a href="#example" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#087d72] px-7 py-3 font-semibold text-white shadow-[0_12px_30px_-15px_#087d72] hover:bg-[#06675e]">Explore the example</a>
                <a href="#how-it-works" className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#c8dcd7] bg-white px-7 py-3 font-semibold text-[#28534d] hover:bg-[#eef7f4]">How it works</a>
              </div>
              <p className="mt-6 max-w-lg text-sm leading-6 text-[#66817a]">Unofficial prototype · Not affiliated with Marham · Not medical advice</p>
            </div>

            <div id="example" className="relative scroll-mt-24">
              <div className="absolute -right-3 -top-4 h-28 w-28 rounded-[2rem] border border-[#badfd3] bg-[#d9f3e7] sm:-right-7" aria-hidden="true" />
              <div className="relative rounded-[2rem] border border-[#d8e9e3] bg-white p-5 shadow-[0_25px_80px_-35px_rgba(19,79,68,0.32)] sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5eeeb] pb-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e6f5f0] text-[#087d72]"><ClipboardList size={20} aria-hidden="true" /></span>
                    <div><p className="font-semibold text-[#173e39]">A clearer question</p><p className="text-xs text-[#69817b]">Illustrative example</p></div>
                  </div>
                  <span className="rounded-full bg-[#f0f7f4] px-3 py-1 text-xs font-semibold text-[#357266]">Synthetic data</span>
                </div>
                <div className="mt-5 rounded-2xl border border-[#e5ece9] bg-[#f8faf9] p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#6b807a]">In your own words</p>
                  <p className="mt-3 text-base leading-7 text-[#34524c]">“Mujhe 3 din se khansi aur halka bukhar hai. Raat ko zyada hota hai. Doctor se kya poochun?”</p>
                </div>
                <div className="my-4 flex items-center gap-3 px-1 text-xs font-bold uppercase tracking-[0.14em] text-[#087d72]"><span className="h-px flex-1 bg-[#d5e9e1]" />Organized for a doctor<span className="h-px flex-1 bg-[#d5e9e1]" /></div>
                <div className="rounded-2xl border border-[#bfe5d7] bg-[#effaf5] p-5">
                  <div className="grid gap-3 text-sm leading-6 sm:grid-cols-[100px_1fr] sm:gap-x-4">
                    <span className="font-semibold text-[#47766b]">Symptoms</span><span>Cough and mild fever</span>
                    <span className="font-semibold text-[#47766b]">Duration</span><span>3 days; worse at night</span>
                    <span className="font-semibold text-[#47766b]">Question</span><span>What should I discuss with my doctor about these symptoms?</span>
                  </div>
                </div>
                <p className="mt-4 text-xs leading-5 text-[#738882]">This is a static concept preview. No patient information is collected here.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-[#e2eeea] bg-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-7 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
            <div className="flex items-center gap-3 text-[#42665e]"><Languages className="text-[#087d72]" size={22} aria-hidden="true" /><span className="font-semibold">Designed for the way Pakistan speaks</span></div>
            <div className="flex flex-wrap gap-2 text-sm font-medium text-[#4c7168]"><span className="rounded-full bg-[#f0f7f4] px-4 py-2">Roman Urdu</span><span className="rounded-full bg-[#f0f7f4] px-4 py-2" lang="ur" dir="rtl">اردو</span><span className="rounded-full bg-[#f0f7f4] px-4 py-2">English</span></div>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-20 px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl"><p className="text-sm font-bold uppercase tracking-[0.15em] text-[#087d72]">The intended flow</p><h2 className="mt-4 text-3xl font-bold tracking-[-0.035em] text-[#173e39] sm:text-4xl">From scattered thoughts to a focused conversation.</h2><p className="mt-4 text-lg leading-8 text-[#5a746d]">A simple structure can help you share what matters when you meet a doctor.</p></div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {steps.map(({ icon: Icon, title, description }) => (
                <div key={title} className="rounded-[1.5rem] border border-[#dceae5] bg-white p-7 shadow-[0_15px_45px_-40px_rgba(13,71,60,0.6)]">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e8f6ef] text-[#087d72]"><Icon aria-hidden="true" size={24} /></span>
                  <h3 className="mt-6 text-xl font-semibold text-[#173e39]">{title}</h3><p className="mt-3 leading-7 text-[#607770]">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="principles" className="scroll-mt-20 bg-[#eaf5f0] px-5 py-20 sm:px-8 lg:px-12">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-20">
            <div><p className="text-sm font-bold uppercase tracking-[0.15em] text-[#087d72]">Built with care</p><h2 className="mt-4 text-3xl font-bold tracking-[-0.035em] text-[#173e39] sm:text-4xl">A better starting point for a human conversation.</h2><p className="mt-5 text-lg leading-8 text-[#53736a]">The goal is to help people prepare questions, while clinical decisions stay with qualified healthcare professionals.</p></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-white p-6"><LockKeyhole className="text-[#087d72]" size={25} aria-hidden="true" /><h3 className="mt-4 font-semibold text-[#173e39]">Privacy-conscious prototype</h3><p className="mt-2 leading-7 text-[#607770]">This landing page uses only synthetic examples and has no question submission or storage.</p></div>
              <div className="rounded-2xl bg-white p-6"><HeartPulse className="text-[#087d72]" size={25} aria-hidden="true" /><h3 className="mt-4 font-semibold text-[#173e39]">Clear boundaries</h3><p className="mt-2 leading-7 text-[#607770]">It does not diagnose, recommend treatment, or replace medical care.</p></div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#143e38] px-5 py-10 text-[#d8eae3] sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div><div className="flex items-center gap-2 text-lg font-bold text-white"><HeartPulse size={22} aria-hidden="true" /> Ask Marham Better</div><p className="mt-3 max-w-lg text-sm leading-6">An unofficial healthcare communication prototype for an AI product development internship application. Not affiliated with Marham.</p></div>
          <p className="text-sm leading-6">For urgent symptoms, seek prompt medical attention.</p>
        </div>
      </footer>
    </div>
  );
}

import Link from "next/link";
import { HeartPulse } from "lucide-react";

export function Header({ workflow = false }: { workflow?: boolean }) {
  return (
    <header className="border-b border-teal-100 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
        <Link href="/" className="flex items-center gap-3 text-base font-bold tracking-tight text-[#173e39] sm:text-lg" aria-label="Ask Marham Better home">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#087d72] text-white"><HeartPulse aria-hidden="true" size={22} /></span>
          <span>Ask Marham <span className="text-[#087d72]">Better</span></span>
        </Link>
        {!workflow && <nav aria-label="Main navigation" className="hidden items-center gap-8 text-sm font-medium text-[#46635f] lg:flex"><a className="hover:text-[#087d72]" href="#how-it-works">How it works</a><a className="hover:text-[#087d72]" href="#example">Example</a><a className="hover:text-[#087d72]" href="#principles">Our approach</a></nav>}
        {workflow ? <Link href="/" className="text-sm font-semibold text-[#087d72] underline-offset-4 hover:underline">About the prototype</Link> : <Link href="/improve" className="rounded-full border border-[#bfd9d3] px-4 py-2 text-sm font-semibold text-[#086d64] hover:bg-[#edf7f4] sm:px-5">Try the demo</Link>}
      </div>
    </header>
  );
}

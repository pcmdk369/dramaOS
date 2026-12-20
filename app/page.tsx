import Link from "next/link";
export default function HomePage() {
  return <main className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-6 py-16">
    <p className="text-xs uppercase tracking-[.25em] text-violet-300">PCMDK369 · Drama OS</p>
    <h1 className="mt-3 text-4xl font-semibold">Story development workspace</h1>
    <p className="mt-4 max-w-xl text-zinc-400">Plan vertical drama series, structure episodes, prepare scene breakdowns and manage production prompts.</p>
    <Link className="mt-8 w-fit rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500" href="/story-architect">Open Story Architect</Link>
  </main>;
}

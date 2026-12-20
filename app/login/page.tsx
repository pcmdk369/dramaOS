"use client";
import { useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function sendMagicLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` }
      });
      if (error) throw error;
      setMessage("Check your email for the secure sign-in link.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to start sign-in.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12 text-white">
    <p className="text-xs uppercase tracking-[.25em] text-violet-300">Drama OS</p>
    <h1 className="mt-3 text-3xl font-semibold">Sign in</h1>
    <p className="mt-2 text-sm text-zinc-400">Use an email magic link to access your saved story projects.</p>
    {(!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) && <p className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">Supabase is not connected to this deployment yet. Add the project URL and publishable key, then apply the Story Architect SQL schema before enabling sign-in.</p>}
    <form onSubmit={sendMagicLink} className="mt-6 space-y-4 rounded-2xl border border-white/10 bg-zinc-950 p-5">
      <label className="block text-sm text-zinc-300">Email address
        <input className="mt-2 w-full rounded-lg border border-white/15 bg-zinc-900 px-3 py-3 text-sm text-white" type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} />
      </label>
      <button disabled={busy} className="w-full rounded-lg bg-violet-600 px-4 py-3 text-sm font-semibold disabled:opacity-50">{busy ? "Sending…" : "Send magic link"}</button>
      {message && <p role="status" className="text-sm text-zinc-300">{message}</p>}
    </form>
    <Link className="mt-5 text-sm text-violet-300" href="/story-architect">Back to Story Architect</Link>
  </main>;
}

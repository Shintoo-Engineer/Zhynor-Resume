import React from 'react';
import { FileText, ShieldCheck, Zap, Download, Ban } from 'lucide-react';
import { GoogleSignInButton } from './GoogleSignInButton';

interface Props {
  onSignIn: (name: string, email: string, photoURL?: string, idToken?: string) => void;
}

const FEATURES = [
  { icon: Zap, title: 'AI-style content, no API cost', desc: 'Smart templates and a rule engine write strong bullet points instantly — nothing leaves your browser.' },
  { icon: ShieldCheck, title: 'ATS Score & Review', desc: 'Instant scoring against 8 recruiter-tested criteria: structure, keywords, verbs, metrics and more.' },
  { icon: Download, title: 'PDF & DOCX export', desc: 'Download a polished, editable resume in either format — generated entirely on your device.' },
  { icon: Ban, title: 'No tracking, no server', desc: 'Your resume data stays on your device. Nothing is uploaded to run this app.' },
];

export function LandingPage({ onSignIn }: Props) {
  return (
    <div className="w-full h-full overflow-y-auto bg-gradient-to-b from-indigo-50 via-white to-white">
      <header className="flex items-center justify-between px-6 md:px-10 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-700 flex items-center justify-center">
            <FileText size={18} className="text-white" />
          </div>
          <span className="font-bold text-lg text-slate-900">Zhynor Resume</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 md:px-10 pb-16">
        <div className="grid md:grid-cols-2 gap-10 items-center pt-8 md:pt-16">
          <div>
            <span className="inline-block text-[11px] font-semibold tracking-wide uppercase text-indigo-700 bg-indigo-100 px-3 py-1 rounded-full mb-4">
              Free forever · No AI subscription needed
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight">
              Create ATS-friendly resumes in minutes.
            </h1>
            <p className="text-slate-600 text-base mt-4 max-w-md">
              One product. One problem. One solution. Build, score, and export a
              recruiter-ready resume — no interview prep, no job board, no clutter.
            </p>

            <div className="mt-8 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm max-w-sm">
              <p className="text-sm font-medium text-slate-800 mb-3">Sign in to get started</p>
              <GoogleSignInButton onSignIn={onSignIn} />
              <p className="text-[11px] text-slate-400 mt-3 text-center">
                Free to build and preview. ₹49 unlocks 4 downloads — no subscription.
              </p>
            </div>
          </div>

          <div className="relative hidden md:block">
            <div className="absolute -inset-4 bg-indigo-200/40 rounded-3xl blur-2xl" />
            <div className="relative bg-white rounded-2xl border border-slate-200 shadow-xl p-6 space-y-3">
              <div className="h-3 w-2/3 bg-slate-800 rounded" />
              <div className="h-2 w-1/3 bg-indigo-400 rounded" />
              <div className="h-2 w-full bg-slate-100 rounded mt-4" />
              <div className="h-2 w-5/6 bg-slate-100 rounded" />
              <div className="h-2 w-4/6 bg-slate-100 rounded" />
              <div className="grid grid-cols-3 gap-2 mt-4">
                {['92', 'ATS', 'PDF'].map((v) => (
                  <div key={v} className="bg-indigo-50 rounded-lg p-3 text-center">
                    <div className="text-lg font-bold text-indigo-700">{v}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-20">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-white border border-slate-200 rounded-xl p-5">
              <f.icon size={20} className="text-indigo-700 mb-3" />
              <h3 className="font-semibold text-sm text-slate-900">{f.title}</h3>
              <p className="text-[12.5px] text-slate-500 mt-1.5 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 bg-slate-900 rounded-2xl p-8 text-center">
          <h2 className="text-white text-xl font-bold">Simple, honest pricing</h2>
          <p className="text-slate-400 text-[12.5px] mt-2 max-w-md mx-auto">
            Building and previewing your resume is always free. Downloading it
            (PDF or DOCX) requires ₹49 — there's no free or watermarked
            download, so every file you get is the real, final one. Every
            payment is verified on our server before any download unlocks.
          </p>
          <div className="grid sm:grid-cols-2 gap-4 mt-6 max-w-xl mx-auto">
            <div className="bg-white/5 border border-white/10 rounded-xl p-5 text-left">
              <div className="text-white font-semibold">Free</div>
              <div className="text-slate-400 text-[12px] mt-1">1 resume · Build, edit & preview · ATS Score</div>
            </div>
            <div className="bg-indigo-600 rounded-xl p-5 text-left">
              <div className="text-white font-semibold">Premium — ₹49</div>
              <div className="text-indigo-100 text-[12px] mt-1">4 verified downloads · PDF + DOCX · Credits never expire</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

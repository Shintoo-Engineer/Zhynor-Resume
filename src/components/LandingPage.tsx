import React, { useState } from 'react';
import {
  FileText,
  ShieldCheck,
  Zap,
  Download,
  CheckCircle2,
  LayoutTemplate,
  Plus,
  ArrowRight,
  Copy,
  Trash2,
  FolderOpen,
} from 'lucide-react';

import { ResumeData } from '../types';

interface Props {
  resumes: ResumeData[];
  onCreateResume: (title: string) => void;
  onOpenResume: (id: string) => void;
  onDeleteResume: (id: string) => void;
  onDuplicateResume: (resume: ResumeData) => void;
}

const FEATURES = [
  {
    icon: LayoutTemplate,
    title: '15 Professional Templates',
    description: 'Choose from ATS-friendly, modern, student and developer templates.',
  },
  {
    icon: ShieldCheck,
    title: 'ATS Resume Checker',
    description: 'Review keywords, formatting, structure and resume quality.',
  },
  {
    icon: Zap,
    title: 'Smart Suggestions',
    description: 'Get free rule-based summary, skill and bullet-point suggestions.',
  },
  {
    icon: Download,
    title: 'Free Downloads',
    description: 'Export your resume to PDF and DOCX without payment.',
  },
];

export function LandingPage({
  resumes,
  onCreateResume,
  onOpenResume,
  onDeleteResume,
  onDuplicateResume,
}: Props) {
  const [title, setTitle] = useState('');

  const handleCreate = (event: React.FormEvent) => {
    event.preventDefault();

    onCreateResume(title.trim() || 'My Resume');
    setTitle('');
  };

  const formatDate = (date: string) => {
    if (!date) return '';

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return '';

    return parsed.toLocaleDateString();
  };

  return (
    <div className="w-full h-full overflow-y-auto bg-gradient-to-b from-indigo-50 via-white to-white">

      {/* Header */}
      <header className="flex items-center justify-between px-6 md:px-10 py-5 max-w-6xl mx-auto">

        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-indigo-700 flex items-center justify-center">
            <FileText size={19} className="text-white" />
          </div>

          <span className="font-bold text-lg text-slate-900">
            Zhynor Resume
          </span>
        </div>

        <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
          100% Free
        </span>

      </header>

      <main className="max-w-6xl mx-auto px-6 md:px-10 pb-16">

        {/* Hero */}
        <section className="grid md:grid-cols-2 gap-10 items-center pt-10 md:pt-16">

          <div>
            <span className="inline-block text-[11px] font-semibold tracking-wide uppercase text-indigo-700 bg-indigo-100 px-3 py-1 rounded-full mb-4">
              Powered by Zhynor Technologies
            </span>

            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight">
              Build your professional resume.
              <span className="text-indigo-700">
                {' '}Completely free.
              </span>
            </h1>

            <p className="text-slate-600 text-base mt-5 max-w-md leading-relaxed">
              Create, customize, check and download your resume.
              No registration, no Gmail login, no subscriptions
              and no payment barriers.
            </p>

            <div className="flex flex-wrap gap-3 mt-6 text-xs text-slate-600">
              <span className="flex items-center gap-1">
                <CheckCircle2 size={14} className="text-emerald-600" />
                No account required
              </span>

              <span className="flex items-center gap-1">
                <CheckCircle2 size={14} className="text-emerald-600" />
                Local saving
              </span>

              <span className="flex items-center gap-1">
                <CheckCircle2 size={14} className="text-emerald-600" />
                Free downloads
              </span>
            </div>
          </div>

          {/* Create Resume */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-xl">

            <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center mb-5">
              <FileText size={25} className="text-indigo-700" />
            </div>

            <h2 className="text-xl font-bold text-slate-900">
              Create Your Resume
            </h2>

            <p className="text-sm text-slate-500 mt-2">
              Start building your professional resume right now.
            </p>

            <form onSubmit={handleCreate} className="mt-6 space-y-4">

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Resume title
                </label>

                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Example: Software Developer Resume"
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-indigo-700 hover:bg-indigo-800 text-white font-semibold text-sm rounded-xl px-5 py-3.5 transition"
              >
                <Plus size={18} />
                Create My Resume
                <ArrowRight size={16} />
              </button>

            </form>

            <div className="border-t border-slate-100 mt-6 pt-4">
              <p className="text-[11px] text-center text-slate-400">
                No sign-up. No password. Start immediately.
              </p>
            </div>

          </div>
        </section>

        {/* Features */}
        <section className="mt-20">

          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-slate-900">
              Everything you need
            </h2>

            <p className="text-sm text-slate-500 mt-2">
              All resume-building features included for free.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">

            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="bg-white border border-slate-200 rounded-xl p-5"
              >
                <feature.icon
                  size={22}
                  className="text-indigo-700 mb-4"
                />

                <h3 className="font-semibold text-sm text-slate-900">
                  {feature.title}
                </h3>

                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}

          </div>
        </section>

        {/* Saved Resumes */}
        <section className="mt-20">

          <div className="flex items-center justify-between mb-6">

            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                My Resumes
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Resumes saved in this browser.
              </p>
            </div>

            <span className="text-xs bg-indigo-50 text-indigo-700 rounded-full px-3 py-1.5 font-semibold">
              {resumes.length} saved
            </span>
          </div>

          {resumes.length === 0 ? (

            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center">

              <FolderOpen
                size={35}
                className="mx-auto text-slate-300 mb-3"
              />

              <h3 className="text-sm font-semibold text-slate-700">
                No resumes created yet
              </h3>

              <p className="text-xs text-slate-400 mt-2">
                Create your first resume using the form above.
              </p>

            </div>

          ) : (

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

              {resumes.map((resume) => (

                <div
                  key={resume.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 hover:border-indigo-300 transition"
                >

                  <div className="flex items-start justify-between gap-2">

                    <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
                      <FileText size={20} className="text-indigo-700" />
                    </div>

                    <div className="text-[10px] text-slate-400">
                      {formatDate(resume.updatedAt)}
                    </div>

                  </div>

                  <h3 className="font-semibold text-sm text-slate-900 mt-4 break-words">
                    {resume.title}
                  </h3>

                  <p className="text-xs text-slate-500 mt-1">
                    {resume.personalInfo.fullName || 'Personal details not added'}
                  </p>

                  <button
                    onClick={() => onOpenResume(resume.id)}
                    className="w-full flex items-center justify-center gap-2 bg-indigo-700 hover:bg-indigo-800 text-white rounded-lg py-2.5 mt-5 text-xs font-semibold"
                  >
                    Open Resume
                    <ArrowRight size={14} />
                  </button>

                  <div className="flex items-center justify-between mt-4">

                    <button
                      onClick={() => onDuplicateResume(resume)}
                      className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-indigo-700"
                    >
                      <Copy size={13} />
                      Duplicate
                    </button>

                    <button
                      onClick={() => {
                        if (
                          window.confirm(
                            `Delete "${resume.title}"? This cannot be undone.`
                          )
                        ) {
                          onDeleteResume(resume.id);
                        }
                      }}
                      className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-red-600"
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>

                  </div>
                </div>

              ))}

            </div>
          )}

        </section>

        {/* Free features */}
        <section className="mt-16 bg-slate-900 rounded-2xl p-8 md:p-10">

          <div className="text-center">

            <h2 className="text-2xl font-bold text-white">
              No Premium. No Restrictions.
            </h2>

            <p className="text-sm text-slate-400 mt-3">
              All resume-building functionality is available without payment.
            </p>

          </div>

          <div className="grid sm:grid-cols-2 gap-4 mt-8 max-w-2xl mx-auto">

            {[
              'All 15 resume templates',
              'Unlimited resume creation',
              'Unlimited PDF downloads',
              'Unlimited DOCX downloads',
              'ATS checking',
              'Smart content suggestions',
              'Resume backup and restore',
              'No registration required',
            ].map((item) => (

              <div key={item} className="flex items-center gap-2">
                <CheckCircle2
                  size={16}
                  className="text-emerald-400 shrink-0"
                />

                <span className="text-sm text-slate-200">
                  {item}
                </span>
              </div>

            ))}

          </div>

        </section>

        {/* Privacy note */}
        <section className="mt-8 bg-indigo-50 border border-indigo-100 rounded-xl p-5">

          <div className="flex items-center gap-2">
            <ShieldCheck size={19} className="text-indigo-700" />

            <h3 className="text-sm font-semibold text-slate-800">
              Your resumes, your control
            </h3>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed mt-2">
            Your resumes are stored locally in this browser. They are
            not uploaded to a central resume database. Download a JSON
            backup from the editor to preserve your information or
            transfer it to another device.
          </p>

        </section>

        {/* Footer */}
        <footer className="text-center mt-10 pb-5">

          <p className="text-sm font-semibold text-slate-700">
            Zhynor Resume
          </p>

          <p className="text-xs text-slate-400 mt-2">
            Powered by Zhynor Technologies
          </p>

          <p className="text-[11px] text-slate-400 mt-2">
            © {new Date().getFullYear()} All rights reserved.
          </p>

        </footer>

      </main>
    </div>
  );
}
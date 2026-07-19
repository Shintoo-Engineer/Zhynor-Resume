import React, { useState } from 'react';
import { X, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import { PersonalInfo } from '../types';
import { TEMPLATES } from '../utils/templates';

interface Props {
  defaultEmail: string;
  defaultName: string;
  onClose: () => void;
  onCreate: (title: string, templateId: string, personalInfo: PersonalInfo) => void;
}

export function ResumeBuilderForm({ defaultEmail, defaultName, onClose, onCreate }: Props) {
  const [step, setStep] = useState<1 | 2>(1);
  const [templateId, setTemplateId] = useState(TEMPLATES[0].id);
  const [form, setForm] = useState<PersonalInfo>({
    fullName: defaultName || '',
    dob: '',
    email: defaultEmail || '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
    website: '',
    jobTitle: '',
    summary: '',
  });

  const update = (field: keyof PersonalInfo, value: string) => setForm((f) => ({ ...f, [field]: value }));

  const canSubmit = form.fullName.trim() && /\S+@\S+\.\S+/.test(form.email);

  const handleSubmit = () => {
    if (!canSubmit) return;
    const title = form.jobTitle ? `${form.jobTitle} Resume` : `${form.fullName}'s Resume`;
    onCreate(title, templateId, form);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 sticky top-0 bg-white">
          <div>
            <h2 className="font-bold text-slate-900">New resume</h2>
            <p className="text-[11px] text-slate-400">Step {step} of 2</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>

        {step === 1 && (
          <div className="p-5">
            <p className="text-sm font-medium text-slate-800 mb-3">Choose a template</p>
            <div className="grid grid-cols-2 gap-3">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTemplateId(t.id)}
                  className={`text-left rounded-xl border-2 p-3 transition ${
                    templateId === t.id ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="h-16 rounded-md mb-2" style={{ background: t.accent + '22' }}>
                    <div className="h-2 w-8 rounded-full mt-2 ml-2" style={{ background: t.accent }} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800">{t.name}</span>
                    {t.isPremium && <span className="text-[9px] bg-amber-100 text-amber-700 px-1.5 rounded-full">PRO</span>}
                  </div>
                  <p className="text-[10.5px] text-slate-500 mt-1 leading-snug">{t.bestFor}</p>
                </button>
              ))}
            </div>
            <button
              onClick={() => setStep(2)}
              className="mt-5 w-full flex items-center justify-center gap-1.5 bg-indigo-700 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-indigo-800"
            >
              Continue <ArrowRight size={15} />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="p-5 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Full name *" value={form.fullName} onChange={(v) => update('fullName', v)} />
              <Field label="Date of birth" type="date" value={form.dob} onChange={(v) => update('dob', v)} />
              <Field label="Email *" type="email" value={form.email} onChange={(v) => update('email', v)} />
              <Field label="Phone" value={form.phone} onChange={(v) => update('phone', v)} />
              <Field label="Location" value={form.location} onChange={(v) => update('location', v)} />
              <Field label="Target job title" value={form.jobTitle} onChange={(v) => update('jobTitle', v)} />
              <Field label="LinkedIn" value={form.linkedin} onChange={(v) => update('linkedin', v)} />
              <Field label="GitHub / Portfolio" value={form.github} onChange={(v) => update('github', v)} />
            </div>
            <p className="text-[10.5px] text-slate-400">
              Date of birth is optional and won't be shown on your resume unless you add it yourself in the editor —
              most modern resumes leave it out.
            </p>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setStep(1)}
                className="flex items-center gap-1.5 text-sm font-medium border border-slate-300 text-slate-700 px-3.5 py-2.5 rounded-lg hover:bg-slate-50"
              >
                <ArrowLeft size={15} /> Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={!canSubmit}
                className="flex-1 flex items-center justify-center gap-1.5 bg-indigo-700 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-indigo-800 disabled:opacity-40"
              >
                <Check size={15} /> Create resume
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="text-[11px] font-medium text-slate-500">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
    </label>
  );
}

import React, { useRef, useState } from 'react';
import {
  ResumeData,
  Experience,
  Education,
  Project,
  Skill,
  Language,
  LeadershipActivity,
  CustomSection,
} from '../types';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Download,
  FileType,
  Crown,
  Loader2,
  Sparkles,
  Copy,
  LayoutTemplate,
  ListChecks,
  Pencil,
  Eye,
} from 'lucide-react';
import { ResumePreview } from './ResumePreview';
import { ResumeTemplates } from './ResumeTemplates';
import { AtsChecker } from './AtsChecker';
import { exportElementToPdf } from '../utils/pdfExport';
import { exportResumeToDocx } from '../utils/docxExport';
import { generateSummary, strengthenBullet, suggestSkillsForRole } from '../utils/aiSuggestions';

interface Props {
  initialResume: ResumeData;
  isPremium: boolean;
  credits: number;
  onSave: (resume: ResumeData) => void;
  onDuplicate: (resume: ResumeData) => void;
  onClose: () => void;
  onTriggerPremium: () => void;
  onConsumeCredit: () => Promise<boolean>;
}

type Tab = 'edit' | 'design' | 'ats' | 'preview';

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

export function ResumeEditor({
  initialResume,
  isPremium,
  credits,
  onSave,
  onDuplicate,
  onClose,
  onTriggerPremium,
  onConsumeCredit,
}: Props) {
  const [resume, setResume] = useState<ResumeData>(initialResume);
  const [tab, setTab] = useState<Tab>('edit');
  const [exporting, setExporting] = useState<'pdf' | 'docx' | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const update = (updater: (r: ResumeData) => ResumeData) => {
    setResume((prev) => {
      const next = updater(prev);
      onSave(next);
      return next;
    });
  };

  // --- Personal info ---
  const setPersonal = (field: keyof ResumeData['personalInfo'], value: string) =>
    update((r) => ({ ...r, personalInfo: { ...r.personalInfo, [field]: value } }));

  // --- Generic list helpers ---
  const addExperience = () =>
    update((r) => ({
      ...r,
      experiences: [
        ...r.experiences,
        { id: uid(), company: '', position: '', location: '', startDate: '', endDate: '', current: false, description: '' } as Experience,
      ],
    }));
  const updateExperience = (id: string, patch: Partial<Experience>) =>
    update((r) => ({ ...r, experiences: r.experiences.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
  const removeExperience = (id: string) => update((r) => ({ ...r, experiences: r.experiences.filter((e) => e.id !== id) }));

  const addEducation = () =>
    update((r) => ({
      ...r,
      educations: [
        ...r.educations,
        { id: uid(), school: '', degree: '', fieldOfStudy: '', location: '', startDate: '', endDate: '', current: false } as Education,
      ],
    }));
  const updateEducation = (id: string, patch: Partial<Education>) =>
    update((r) => ({ ...r, educations: r.educations.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
  const removeEducation = (id: string) => update((r) => ({ ...r, educations: r.educations.filter((e) => e.id !== id) }));

  const addProject = () =>
    update((r) => ({
      ...r,
      projects: [...r.projects, { id: uid(), name: '', role: '', startDate: '', endDate: '', description: '', url: '' } as Project],
    }));
  const updateProject = (id: string, patch: Partial<Project>) =>
    update((r) => ({ ...r, projects: r.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  const removeProject = (id: string) => update((r) => ({ ...r, projects: r.projects.filter((p) => p.id !== id) }));

  const addSkill = (name = '') =>
    update((r) => ({ ...r, skills: [...r.skills, { id: uid(), name, level: 'Intermediate' } as Skill] }));
  const updateSkill = (id: string, patch: Partial<Skill>) =>
    update((r) => ({ ...r, skills: r.skills.map((s) => (s.id === id ? { ...s, ...patch } : s)) }));
  const removeSkill = (id: string) => update((r) => ({ ...r, skills: r.skills.filter((s) => s.id !== id) }));

  const addLanguage = () =>
    update((r) => ({ ...r, languages: [...r.languages, { id: uid(), name: '', proficiency: 'Professional' } as Language] }));
  const updateLanguage = (id: string, patch: Partial<Language>) =>
    update((r) => ({ ...r, languages: r.languages.map((l) => (l.id === id ? { ...l, ...patch } : l)) }));
  const removeLanguage = (id: string) => update((r) => ({ ...r, languages: r.languages.filter((l) => l.id !== id) }));

  const addCustomSection = () =>
    update((r) => ({ ...r, customSections: [...r.customSections, { id: uid(), title: '', content: '' } as CustomSection] }));
  const updateCustomSection = (id: string, patch: Partial<CustomSection>) =>
    update((r) => ({ ...r, customSections: r.customSections.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  const removeCustomSection = (id: string) => update((r) => ({ ...r, customSections: r.customSections.filter((c) => c.id !== id) }));

  // --- Smart suggestions (rule-based, no API) ---
  const handleSuggestSummary = () => {
    const years = resume.experiences.length;
    const text = generateSummary(resume.personalInfo.jobTitle, resume.skills.map((s) => s.name), years);
    setPersonal('summary', text);
  };
  const handleSuggestSkills = () => {
    const suggestions = suggestSkillsForRole(resume.personalInfo.jobTitle);
    const existing = new Set(resume.skills.map((s) => s.name.toLowerCase()));
    suggestions.filter((s) => !existing.has(s.toLowerCase())).forEach((s) => addSkill(s));
  };
  const handleStrengthenExperience = (id: string, description: string) => {
    const lines = description.split('\n').filter(Boolean);
    const rewritten = lines.map((l) => `• ${strengthenBullet(l)}`).join('\n');
    updateExperience(id, { description: rewritten });
  };

  // --- Export ---
  const handleExport = async (type: 'pdf' | 'docx') => {
    if (!(await onConsumeCredit())) return;
    setExporting(type);
    try {
      if (type === 'pdf' && previewRef.current) {
        await exportElementToPdf(previewRef.current, resume.title);
      } else if (type === 'docx') {
        await exportResumeToDocx(resume, resume.title || 'Resume');
      }
    } catch (err) {
      console.error(`${type} export failed`, err);
      alert(`Sorry, the ${type.toUpperCase()} export failed. Please try again — if it keeps happening, try a different browser.`);
    } finally {
      setExporting(null);
    }
  };

  const canDownload = isPremium && credits > 0;

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800">
            <ArrowLeft size={18} />
          </button>
          <input
            value={resume.title}
            onChange={(e) => update((r) => ({ ...r, title: e.target.value }))}
            className="font-semibold text-sm text-slate-900 border-none focus:outline-none focus:ring-2 focus:ring-indigo-200 rounded px-1.5 py-0.5 truncate"
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onDuplicate(resume)}
            className="hidden sm:flex items-center gap-1.5 text-xs font-medium border border-slate-200 text-slate-600 px-2.5 py-1.5 rounded-lg hover:bg-slate-50"
          >
            <Copy size={13} /> Duplicate
          </button>
          {!canDownload && (
            <button
              onClick={onTriggerPremium}
              className="flex items-center gap-1 text-xs font-medium bg-amber-100 text-amber-800 px-2.5 py-1.5 rounded-lg hover:bg-amber-200"
            >
              <Crown size={12} /> {isPremium ? 'Buy more credits' : 'Unlock downloads — ₹49'}
            </button>
          )}
          {canDownload && (
            <span className="hidden sm:inline text-[11px] text-slate-400">{credits} download{credits === 1 ? '' : 's'} left</span>
          )}
          <button
            onClick={() => handleExport('docx')}
            disabled={exporting !== null}
            className="flex items-center gap-1.5 text-xs font-medium border border-slate-300 text-slate-700 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 disabled:opacity-50"
          >
            {exporting === 'docx' ? <Loader2 size={13} className="animate-spin" /> : <FileType size={13} />} DOCX
          </button>
          <button
            onClick={() => handleExport('pdf')}
            disabled={exporting !== null}
            className="flex items-center gap-1.5 text-xs font-medium bg-indigo-700 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-800 disabled:opacity-50"
          >
            {exporting === 'pdf' ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />} PDF
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Left panel */}
        <div className="w-full md:w-[420px] border-r border-slate-200 bg-white flex flex-col overflow-hidden">
          <div className="flex border-b border-slate-200 shrink-0">
            <TabButton icon={Pencil} label="Content" active={tab === 'edit'} onClick={() => setTab('edit')} />
            <TabButton icon={LayoutTemplate} label="Design" active={tab === 'design'} onClick={() => setTab('design')} />
            <TabButton icon={ListChecks} label="ATS Check" active={tab === 'ats'} onClick={() => setTab('ats')} />
            <TabButton icon={Eye} label="Preview" active={tab === 'preview'} onClick={() => setTab('preview')} className="md:hidden" />
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {tab === 'edit' && (
              <div className="space-y-6">
                <Section title="Personal details">
                  <div className="grid grid-cols-2 gap-2">
                    <Input label="Full name" value={resume.personalInfo.fullName} onChange={(v) => setPersonal('fullName', v)} />
                    <Input label="Job title" value={resume.personalInfo.jobTitle} onChange={(v) => setPersonal('jobTitle', v)} />
                    <Input label="Email" value={resume.personalInfo.email} onChange={(v) => setPersonal('email', v)} />
                    <Input label="Phone" value={resume.personalInfo.phone} onChange={(v) => setPersonal('phone', v)} />
                    <Input label="Location" value={resume.personalInfo.location} onChange={(v) => setPersonal('location', v)} />
                    <Input label="Date of birth" type="date" value={resume.personalInfo.dob} onChange={(v) => setPersonal('dob', v)} />
                    <Input label="LinkedIn" value={resume.personalInfo.linkedin} onChange={(v) => setPersonal('linkedin', v)} />
                    <Input label="GitHub" value={resume.personalInfo.github} onChange={(v) => setPersonal('github', v)} />
                    <Input label="Website" value={resume.personalInfo.website} onChange={(v) => setPersonal('website', v)} />
                  </div>
                </Section>

                <Section
                  title="Summary"
                  action={
                    <SuggestButton onClick={handleSuggestSummary} label="Suggest" />
                  }
                >
                  <Textarea value={resume.personalInfo.summary} onChange={(v) => setPersonal('summary', v)} rows={4} />
                </Section>

                <Section title="Experience" action={<AddButton onClick={addExperience} />}>
                  <div className="space-y-4">
                    {resume.experiences.map((e) => (
                      <div key={e.id} className="border border-slate-200 rounded-lg p-3 space-y-2 relative">
                        <RemoveButton onClick={() => removeExperience(e.id)} />
                        <div className="grid grid-cols-2 gap-2">
                          <Input label="Position" value={e.position} onChange={(v) => updateExperience(e.id, { position: v })} />
                          <Input label="Company" value={e.company} onChange={(v) => updateExperience(e.id, { company: v })} />
                          <Input label="Location" value={e.location} onChange={(v) => updateExperience(e.id, { location: v })} />
                          <Input label="Start date" value={e.startDate} onChange={(v) => updateExperience(e.id, { startDate: v })} />
                          <Input
                            label="End date"
                            value={e.current ? 'Present' : e.endDate}
                            disabled={e.current}
                            onChange={(v) => updateExperience(e.id, { endDate: v })}
                          />
                          <label className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-4">
                            <input type="checkbox" checked={e.current} onChange={(ev) => updateExperience(e.id, { current: ev.target.checked })} />
                            Current role
                          </label>
                        </div>
                        <Textarea
                          label="Description (one bullet per line)"
                          value={e.description}
                          onChange={(v) => updateExperience(e.id, { description: v })}
                          rows={3}
                        />
                        <SuggestButton onClick={() => handleStrengthenExperience(e.id, e.description)} label="Strengthen bullets" />
                      </div>
                    ))}
                  </div>
                </Section>

                <Section title="Projects" action={<AddButton onClick={addProject} />}>
                  <div className="space-y-4">
                    {resume.projects.map((p) => (
                      <div key={p.id} className="border border-slate-200 rounded-lg p-3 space-y-2 relative">
                        <RemoveButton onClick={() => removeProject(p.id)} />
                        <div className="grid grid-cols-2 gap-2">
                          <Input label="Project name" value={p.name} onChange={(v) => updateProject(p.id, { name: v })} />
                          <Input label="Role" value={p.role} onChange={(v) => updateProject(p.id, { role: v })} />
                          <Input label="Start date" value={p.startDate} onChange={(v) => updateProject(p.id, { startDate: v })} />
                          <Input label="End date" value={p.endDate} onChange={(v) => updateProject(p.id, { endDate: v })} />
                        </div>
                        <Textarea
                          label="Description (one bullet per line)"
                          value={p.description}
                          onChange={(v) => updateProject(p.id, { description: v })}
                          rows={3}
                        />
                      </div>
                    ))}
                  </div>
                </Section>

                <Section title="Education" action={<AddButton onClick={addEducation} />}>
                  <div className="space-y-4">
                    {resume.educations.map((ed) => (
                      <div key={ed.id} className="border border-slate-200 rounded-lg p-3 space-y-2 relative">
                        <RemoveButton onClick={() => removeEducation(ed.id)} />
                        <div className="grid grid-cols-2 gap-2">
                          <Input label="School" value={ed.school} onChange={(v) => updateEducation(ed.id, { school: v })} />
                          <Input label="Degree" value={ed.degree} onChange={(v) => updateEducation(ed.id, { degree: v })} />
                          <Input label="Field of study" value={ed.fieldOfStudy} onChange={(v) => updateEducation(ed.id, { fieldOfStudy: v })} />
                          <Input label="GPA" value={ed.gpa || ''} onChange={(v) => updateEducation(ed.id, { gpa: v })} />
                          <Input label="Start date" value={ed.startDate} onChange={(v) => updateEducation(ed.id, { startDate: v })} />
                          <Input
                            label="End date"
                            value={ed.current ? 'Present' : ed.endDate}
                            disabled={ed.current}
                            onChange={(v) => updateEducation(ed.id, { endDate: v })}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </Section>

                <Section title="Skills" action={<SuggestButton onClick={handleSuggestSkills} label="Suggest" />}>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {resume.skills.map((s) => (
                      <span key={s.id} className="flex items-center gap-1 text-[11px] bg-slate-100 px-2 py-1 rounded-full">
                        {s.name}
                        <button onClick={() => removeSkill(s.id)} className="text-slate-400 hover:text-red-500">
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <SkillInput onAdd={(name) => addSkill(name)} />
                </Section>

                <Section title="Languages" action={<AddButton onClick={addLanguage} />}>
                  <div className="space-y-2">
                    {resume.languages.map((l) => (
                      <div key={l.id} className="flex gap-2 items-center">
                        <input
                          value={l.name}
                          onChange={(e) => updateLanguage(l.id, { name: e.target.value })}
                          placeholder="Language"
                          className="flex-1 border border-slate-300 rounded-lg px-2 py-1.5 text-[12px]"
                        />
                        <input
                          value={l.proficiency}
                          onChange={(e) => updateLanguage(l.id, { proficiency: e.target.value })}
                          placeholder="Proficiency"
                          className="flex-1 border border-slate-300 rounded-lg px-2 py-1.5 text-[12px]"
                        />
                        <button onClick={() => removeLanguage(l.id)} className="text-slate-400 hover:text-red-500">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </Section>

                <Section title="Additional sections" action={<AddButton onClick={addCustomSection} />}>
                  <div className="space-y-3">
                    {resume.customSections.map((c) => (
                      <div key={c.id} className="border border-slate-200 rounded-lg p-3 space-y-2 relative">
                        <RemoveButton onClick={() => removeCustomSection(c.id)} />
                        <Input label="Section title" value={c.title} onChange={(v) => updateCustomSection(c.id, { title: v })} />
                        <Textarea label="Content" value={c.content} onChange={(v) => updateCustomSection(c.id, { content: v })} rows={2} />
                      </div>
                    ))}
                  </div>
                </Section>
              </div>
            )}

            {tab === 'design' && (
              <ResumeTemplates
                activeTemplateId={resume.templateId}
                isPremium={isPremium}
                onSelect={(id) => update((r) => ({ ...r, templateId: id }))}
                onLockedSelect={onTriggerPremium}
              />
            )}

            {tab === 'ats' && <AtsChecker resume={resume} />}

            {tab === 'preview' && (
              <div className="flex justify-center py-2">
                <div className="scale-[0.42] origin-top -mb-[58%]">
                  <ResumePreview resume={resume} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Preview — visible only on desktop (screen space), purely decorative */}
        <div className="flex-1 overflow-y-auto p-6 hidden md:block bg-slate-100">
          <div className="scale-[0.72] origin-top">
            <ResumePreview resume={resume} />
          </div>
        </div>
      </div>

      {/*
        Always-mounted, off-screen copy used purely as the html2canvas capture
        target. `display:none` (the `hidden` class above) produces a 0-size
        element that html2canvas can't render, which is why PDF export used
        to hang/produce nothing on phones, where the preview panel is hidden.
        Positioning off-screen (instead of hiding it) keeps it laid out and
        capturable on every device.
      */}
      <div style={{ position: 'fixed', top: 0, left: '-99999px' }} aria-hidden="true">
        <ResumePreview ref={previewRef} resume={resume} />
      </div>
    </div>
  );
}

// --- Small UI helpers ---

function TabButton({ icon: Icon, label, active, onClick, className = '' }: { icon: any; label: string; active: boolean; onClick: () => void; className?: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-medium py-2.5 border-b-2 transition ${
        active ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-400 hover:text-slate-600'
      } ${className}`}
    >
      <Icon size={13} /> {label}
    </button>
  );
}

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  type = 'text',
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-[10.5px] font-medium text-slate-500">{label}</span>
      <input
        type={type}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="mt-0.5 w-full border border-slate-300 rounded-lg px-2 py-1.5 text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-50"
      />
    </label>
  );
}

function Textarea({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <label className="block">
      {label && <span className="text-[10.5px] font-medium text-slate-500">{label}</span>}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        className="mt-0.5 w-full border border-slate-300 rounded-lg px-2 py-1.5 text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
    </label>
  );
}

function AddButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-1 text-[11px] font-medium text-indigo-700 hover:text-indigo-900">
      <Plus size={13} /> Add
    </button>
  );
}

function SuggestButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button onClick={onClick} className="flex items-center gap-1 text-[11px] font-medium text-indigo-700 hover:text-indigo-900">
      <Sparkles size={12} /> {label}
    </button>
  );
}

function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="absolute top-2 right-2 text-slate-300 hover:text-red-500">
      <Trash2 size={13} />
    </button>
  );
}

function SkillInput({ onAdd }: { onAdd: (name: string) => void }) {
  const [value, setValue] = useState('');
  return (
    <div className="flex gap-2">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && value.trim()) {
            onAdd(value.trim());
            setValue('');
          }
        }}
        placeholder="Add a skill and press Enter"
        className="flex-1 border border-slate-300 rounded-lg px-2 py-1.5 text-[12px]"
      />
    </div>
  );
}

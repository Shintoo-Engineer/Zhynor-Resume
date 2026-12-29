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
  Loader2,
  Sparkles,
  Copy,
  LayoutTemplate,
  ListChecks,
  Pencil,
  Eye,
  Save,
  FileJson,
  Upload,
  CheckCircle2,
} from 'lucide-react';

import { ResumePreview } from './ResumePreview';
import { ResumeTemplates } from './ResumeTemplates';
import { AtsChecker } from './AtsChecker';
import { exportElementToPdf } from '../utils/pdfExport';
import { exportResumeToDocx } from '../utils/docxExport';

import {
  generateSummary,
  strengthenBullet,
  suggestSkillsForRole,
} from '../utils/aiSuggestions';

interface Props {
  initialResume: ResumeData;
  onSave: (resume: ResumeData) => void;
  onDuplicate: (resume: ResumeData) => void;
  onClose: () => void;
}

type Tab = 'edit' | 'design' | 'ats' | 'preview';

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

export function ResumeEditor({
  initialResume,
  onSave,
  onDuplicate,
  onClose,
}: Props) {
  const [resume, setResume] = useState<ResumeData>(initialResume);
  const [tab, setTab] = useState<Tab>('edit');
  const [exporting, setExporting] = useState<'pdf' | 'docx' | null>(null);
  const [saveMessage, setSaveMessage] = useState('Saved locally');

  const previewRef = useRef<HTMLDivElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);
  const resumeRef = useRef<ResumeData>(initialResume);

  // Update the editor and save changes through App.tsx.
  // App.tsx writes the resume to browser Local Storage.
  const update = (updater: (r: ResumeData) => ResumeData) => {
    const next = updater(resumeRef.current);

    resumeRef.current = next;
    setResume(next);
    onSave(next);
    setSaveMessage('Saved locally');
  };

  // --- Personal information ---

  const setPersonal = (
    field: keyof ResumeData['personalInfo'],
    value: string
  ) => {
    update((r) => ({
      ...r,
      personalInfo: {
        ...r.personalInfo,
        [field]: value,
      },
    }));
  };

  // --- Experience ---

  const addExperience = () => {
    update((r) => ({
      ...r,
      experiences: [
        ...r.experiences,
        {
          id: uid(),
          company: '',
          position: '',
          location: '',
          startDate: '',
          endDate: '',
          current: false,
          description: '',
        } as Experience,
      ],
    }));
  };

  const updateExperience = (
    id: string,
    patch: Partial<Experience>
  ) => {
    update((r) => ({
      ...r,
      experiences: r.experiences.map((e) =>
        e.id === id ? { ...e, ...patch } : e
      ),
    }));
  };

  const removeExperience = (id: string) => {
    update((r) => ({
      ...r,
      experiences: r.experiences.filter((e) => e.id !== id),
    }));
  };

  // --- Education ---

  const addEducation = () => {
    update((r) => ({
      ...r,
      educations: [
        ...r.educations,
        {
          id: uid(),
          school: '',
          degree: '',
          fieldOfStudy: '',
          location: '',
          startDate: '',
          endDate: '',
          current: false,
        } as Education,
      ],
    }));
  };

  const updateEducation = (
    id: string,
    patch: Partial<Education>
  ) => {
    update((r) => ({
      ...r,
      educations: r.educations.map((e) =>
        e.id === id ? { ...e, ...patch } : e
      ),
    }));
  };

  const removeEducation = (id: string) => {
    update((r) => ({
      ...r,
      educations: r.educations.filter((e) => e.id !== id),
    }));
  };

  // --- Projects ---

  const addProject = () => {
    update((r) => ({
      ...r,
      projects: [
        ...r.projects,
        {
          id: uid(),
          name: '',
          role: '',
          startDate: '',
          endDate: '',
          description: '',
          url: '',
        } as Project,
      ],
    }));
  };

  const updateProject = (
    id: string,
    patch: Partial<Project>
  ) => {
    update((r) => ({
      ...r,
      projects: r.projects.map((p) =>
        p.id === id ? { ...p, ...patch } : p
      ),
    }));
  };

  const removeProject = (id: string) => {
    update((r) => ({
      ...r,
      projects: r.projects.filter((p) => p.id !== id),
    }));
  };

  // --- Skills ---

  const addSkill = (name = '') => {
    update((r) => ({
      ...r,
      skills: [
        ...r.skills,
        {
          id: uid(),
          name,
          level: 'Intermediate',
        } as Skill,
      ],
    }));
  };

  const updateSkill = (
    id: string,
    patch: Partial<Skill>
  ) => {
    update((r) => ({
      ...r,
      skills: r.skills.map((s) =>
        s.id === id ? { ...s, ...patch } : s
      ),
    }));
  };

  const removeSkill = (id: string) => {
    update((r) => ({
      ...r,
      skills: r.skills.filter((s) => s.id !== id),
    }));
  };

  // --- Languages ---

  const addLanguage = () => {
    update((r) => ({
      ...r,
      languages: [
        ...r.languages,
        {
          id: uid(),
          name: '',
          proficiency: 'Professional',
        } as Language,
      ],
    }));
  };

  const updateLanguage = (
    id: string,
    patch: Partial<Language>
  ) => {
    update((r) => ({
      ...r,
      languages: r.languages.map((l) =>
        l.id === id ? { ...l, ...patch } : l
      ),
    }));
  };

  const removeLanguage = (id: string) => {
    update((r) => ({
      ...r,
      languages: r.languages.filter((l) => l.id !== id),
    }));
  };

  // --- Leadership and activities ---

  const addLeadershipActivity = () => {
    update((r) => ({
      ...r,
      leadershipActivities: [
        ...(r.leadershipActivities || []),
        {
          id: uid(),
          organization: '',
          role: '',
          startDate: '',
          endDate: '',
          description: '',
        } as LeadershipActivity,
      ],
    }));
  };

  const updateLeadershipActivity = (
    id: string,
    patch: Partial<LeadershipActivity>
  ) => {
    update((r) => ({
      ...r,
      leadershipActivities: (r.leadershipActivities || []).map((a) =>
        a.id === id ? { ...a, ...patch } : a
      ),
    }));
  };

  const removeLeadershipActivity = (id: string) => {
    update((r) => ({
      ...r,
      leadershipActivities: (r.leadershipActivities || []).filter(
        (a) => a.id !== id
      ),
    }));
  };

  // --- Custom sections ---

  const addCustomSection = () => {
    update((r) => ({
      ...r,
      customSections: [
        ...r.customSections,
        {
          id: uid(),
          title: '',
          content: '',
        } as CustomSection,
      ],
    }));
  };

  const updateCustomSection = (
    id: string,
    patch: Partial<CustomSection>
  ) => {
    update((r) => ({
      ...r,
      customSections: r.customSections.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    }));
  };

  const removeCustomSection = (id: string) => {
    update((r) => ({
      ...r,
      customSections: r.customSections.filter((c) => c.id !== id),
    }));
  };

  // --- Free rule-based suggestions ---

  const handleSuggestSummary = () => {
    const years = resume.experiences.length;

    const text = generateSummary(
      resume.personalInfo.jobTitle,
      resume.skills.map((s) => s.name),
      years
    );

    setPersonal('summary', text);
  };

  const handleSuggestSkills = () => {
    const suggestions = suggestSkillsForRole(
      resume.personalInfo.jobTitle
    );

    const existing = new Set(
      resume.skills.map((s) => s.name.toLowerCase())
    );

    const newSkills = suggestions
      .filter((s) => !existing.has(s.toLowerCase()))
      .map((name) => ({
        id: uid(),
        name,
        level: 'Intermediate' as const,
      }));

    if (newSkills.length === 0) return;

    update((r) => ({
      ...r,
      skills: [...r.skills, ...newSkills],
    }));
  };

  const handleStrengthenExperience = (
    id: string,
    description: string
  ) => {
    const lines = description
      .split('\n')
      .filter(Boolean);

    const rewritten = lines
      .map((line) => `• ${strengthenBullet(line)}`)
      .join('\n');

    updateExperience(id, {
      description: rewritten,
    });
  };

  // --- PDF and DOCX export: always free ---

  const handleExport = async (type: 'pdf' | 'docx') => {
    setExporting(type);

    try {
      if (type === 'pdf') {
        if (!previewRef.current) {
          throw new Error('Resume preview is not available.');
        }

        await exportElementToPdf(
          previewRef.current,
          resume.title || 'Resume'
        );
      } else {
        await exportResumeToDocx(
          resume,
          resume.title || 'Resume'
        );
      }
    } catch (err) {
      console.error(`${type} export failed`, err);

      alert(
        `Sorry, the ${type.toUpperCase()} export failed. Please try again or use a different browser.`
      );
    } finally {
      setExporting(null);
    }
  };

  // --- Download a backup of this resume ---

  const handleDownloadBackup = () => {
    try {
      const backup = {
        app: 'Zhynor Resume',
        version: 1,
        exportedAt: new Date().toISOString(),
        resume,
      };

      const blob = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: 'application/json' }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      const safeTitle = (resume.title || 'resume')
        .replace(/[^\w.-]+/g, '_');

      link.href = url;
      link.download = `${safeTitle}-backup.json`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Backup failed:', error);
      alert('Could not create the resume backup. Please try again.');
    }
  };

  // --- Restore a resume backup ---

  const handleRestoreBackup = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as any;

      const source = parsed?.resume || parsed;

      if (
        !source ||
        typeof source !== 'object' ||
        !source.personalInfo ||
        typeof source.personalInfo !== 'object'
      ) {
        throw new Error('Invalid resume backup file.');
      }

      const restored: ResumeData = {
        ...resume,
        ...source,

        // Keep the current resume ID so the existing dashboard
        // updates this resume instead of creating a separate record.
        id: resume.id,

        title:
          typeof source.title === 'string'
            ? source.title
            : resume.title,

        templateId:
          typeof source.templateId === 'string'
            ? source.templateId
            : resume.templateId,

        personalInfo: {
          ...resume.personalInfo,
          ...source.personalInfo,
        },

        experiences: Array.isArray(source.experiences)
          ? source.experiences
          : [],

        educations: Array.isArray(source.educations)
          ? source.educations
          : [],

        projects: Array.isArray(source.projects)
          ? source.projects
          : [],

        skills: Array.isArray(source.skills)
          ? source.skills
          : [],

        languages: Array.isArray(source.languages)
          ? source.languages
          : [],

        leadershipActivities: Array.isArray(
          source.leadershipActivities
        )
          ? source.leadershipActivities
          : [],

        customSections: Array.isArray(source.customSections)
          ? source.customSections
          : [],

        sectionOrder: Array.isArray(source.sectionOrder)
          ? source.sectionOrder
          : resume.sectionOrder,

        createdAt: resume.createdAt,
        updatedAt: new Date().toISOString(),
      };

      update(() => restored);

      alert('Resume backup restored successfully.');
    } catch (error) {
      console.error('Restore failed:', error);
      alert(
        'This backup file is invalid or cannot be restored.'
      );
    } finally {
      event.target.value = '';
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">

      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shrink-0">

        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-800"
            aria-label="Back to dashboard"
            title="Back to dashboard"
          >
            <ArrowLeft size={18} />
          </button>

          <input
            value={resume.title}
            onChange={(e) =>
              update((r) => ({
                ...r,
                title: e.target.value,
              }))
            }
            placeholder="Resume title"
            className="font-semibold text-sm text-slate-900 border-none focus:outline-none focus:ring-2 focus:ring-indigo-200 rounded px-1.5 py-0.5 truncate min-w-0"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">

          {/* Local saving status */}
          <div
            className="hidden lg:flex items-center gap-1 text-[11px] text-emerald-700 mr-1"
            title="Your changes are saved in this browser."
          >
            <CheckCircle2 size={13} />
            <span>{saveMessage}</span>
          </div>

          {/* Duplicate */}
          <button
            onClick={() => onDuplicate(resume)}
            className="hidden sm:flex items-center gap-1.5 text-xs font-medium border border-slate-200 text-slate-600 px-2.5 py-1.5 rounded-lg hover:bg-slate-50"
          >
            <Copy size={13} />
            Duplicate
          </button>

          {/* Download backup */}
          <button
            onClick={handleDownloadBackup}
            title="Download resume backup"
            aria-label="Download resume backup"
            className="flex items-center gap-1.5 text-xs font-medium border border-slate-200 text-slate-600 px-2.5 py-1.5 rounded-lg hover:bg-slate-50"
          >
            <FileJson size={13} />
            <span className="hidden sm:inline">Backup</span>
          </button>

          {/* Restore backup */}
          <button
            onClick={() => backupInputRef.current?.click()}
            title="Restore resume from backup"
            aria-label="Restore resume from backup"
            className="flex items-center gap-1.5 text-xs font-medium border border-slate-200 text-slate-600 px-2.5 py-1.5 rounded-lg hover:bg-slate-50"
          >
            <Upload size={13} />
            <span className="hidden sm:inline">Restore</span>
          </button>

          <input
            ref={backupInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleRestoreBackup}
            className="hidden"
          />

          {/* DOCX */}
          <button
            onClick={() => handleExport('docx')}
            disabled={exporting !== null}
            className="flex items-center gap-1.5 text-xs font-medium border border-slate-300 text-slate-700 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 disabled:opacity-50"
          >
            {exporting === 'docx' ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <FileType size={13} />
            )}
            DOCX
          </button>

          {/* PDF */}
          <button
            onClick={() => handleExport('pdf')}
            disabled={exporting !== null}
            className="flex items-center gap-1.5 text-xs font-medium bg-indigo-700 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-800 disabled:opacity-50"
          >
            {exporting === 'pdf' ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <Download size={13} />
            )}
            PDF
          </button>
        </div>
      </header>

      {/* Editor and preview */}
      <div className="flex-1 flex overflow-hidden">

        {/* Left panel */}
        <div className="w-full md:w-[420px] border-r border-slate-200 bg-white flex flex-col overflow-hidden">

          {/* Tabs */}
          <div className="flex border-b border-slate-200 shrink-0">

            <TabButton
              icon={Pencil}
              label="Content"
              active={tab === 'edit'}
              onClick={() => setTab('edit')}
            />

            <TabButton
              icon={LayoutTemplate}
              label="Design"
              active={tab === 'design'}
              onClick={() => setTab('design')}
            />

            <TabButton
              icon={ListChecks}
              label="ATS Check"
              active={tab === 'ats'}
              onClick={() => setTab('ats')}
            />

            <TabButton
              icon={Eye}
              label="Preview"
              active={tab === 'preview'}
              onClick={() => setTab('preview')}
              className="md:hidden"
            />
          </div>

          <div className="flex-1 overflow-y-auto p-4">

            {/* CONTENT TAB */}
            {tab === 'edit' && (
              <div className="space-y-6">

                {/* Personal details */}
                <Section title="Personal details">
                  <div className="grid grid-cols-2 gap-2">

                    <Input
                      label="Full name"
                      value={resume.personalInfo.fullName}
                      onChange={(v) => setPersonal('fullName', v)}
                    />

                    <Input
                      label="Job title"
                      value={resume.personalInfo.jobTitle}
                      onChange={(v) => setPersonal('jobTitle', v)}
                    />

                    <Input
                      label="Email"
                      type="email"
                      value={resume.personalInfo.email}
                      onChange={(v) => setPersonal('email', v)}
                    />

                    <Input
                      label="Phone"
                      value={resume.personalInfo.phone}
                      onChange={(v) => setPersonal('phone', v)}
                    />

                    <Input
                      label="Location"
                      value={resume.personalInfo.location}
                      onChange={(v) => setPersonal('location', v)}
                    />

                    <Input
                      label="Date of birth"
                      type="date"
                      value={resume.personalInfo.dob}
                      onChange={(v) => setPersonal('dob', v)}
                    />

                    <Input
                      label="LinkedIn"
                      value={resume.personalInfo.linkedin}
                      onChange={(v) => setPersonal('linkedin', v)}
                    />

                    <Input
                      label="GitHub"
                      value={resume.personalInfo.github}
                      onChange={(v) => setPersonal('github', v)}
                    />

                    <Input
                      label="Website"
                      value={resume.personalInfo.website}
                      onChange={(v) => setPersonal('website', v)}
                    />
                  </div>
                </Section>

                {/* Professional summary */}
                <Section
                  title="Professional summary"
                  action={
                    <SuggestButton
                      onClick={handleSuggestSummary}
                      label="Suggest"
                    />
                  }
                >
                  <Textarea
                    value={resume.personalInfo.summary}
                    onChange={(v) => setPersonal('summary', v)}
                    rows={4}
                    placeholder="Write a short professional introduction..."
                  />
                </Section>

                {/* Experience */}
                <Section
                  title="Work experience"
                  action={<AddButton onClick={addExperience} />}
                >
                  <div className="space-y-4">

                    {resume.experiences.map((e) => (
                      <div
                        key={e.id}
                        className="border border-slate-200 rounded-lg p-3 space-y-2 relative"
                      >
                        <RemoveButton
                          onClick={() => removeExperience(e.id)}
                        />

                        <div className="grid grid-cols-2 gap-2">

                          <Input
                            label="Position"
                            value={e.position}
                            onChange={(v) =>
                              updateExperience(e.id, { position: v })
                            }
                          />

                          <Input
                            label="Company"
                            value={e.company}
                            onChange={(v) =>
                              updateExperience(e.id, { company: v })
                            }
                          />

                          <Input
                            label="Location"
                            value={e.location}
                            onChange={(v) =>
                              updateExperience(e.id, { location: v })
                            }
                          />

                          <Input
                            label="Start date"
                            value={e.startDate}
                            onChange={(v) =>
                              updateExperience(e.id, { startDate: v })
                            }
                          />

                          <Input
                            label="End date"
                            value={e.current ? 'Present' : e.endDate}
                            disabled={e.current}
                            onChange={(v) =>
                              updateExperience(e.id, { endDate: v })
                            }
                          />

                          <label className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-4">
                            <input
                              type="checkbox"
                              checked={e.current}
                              onChange={(ev) =>
                                updateExperience(e.id, {
                                  current: ev.target.checked,
                                })
                              }
                            />
                            Current role
                          </label>
                        </div>

                        <Textarea
                          label="Description (one bullet per line)"
                          value={e.description}
                          onChange={(v) =>
                            updateExperience(e.id, {
                              description: v,
                            })
                          }
                          rows={3}
                        />

                        <SuggestButton
                          onClick={() =>
                            handleStrengthenExperience(
                              e.id,
                              e.description
                            )
                          }
                          label="Strengthen bullets"
                        />
                      </div>
                    ))}

                    {resume.experiences.length === 0 && (
                      <EmptyMessage text="Add your work experience, internships or training." />
                    )}
                  </div>
                </Section>

                {/* Projects */}
                <Section
                  title="Projects"
                  action={<AddButton onClick={addProject} />}
                >
                  <div className="space-y-4">

                    {resume.projects.map((p) => (
                      <div
                        key={p.id}
                        className="border border-slate-200 rounded-lg p-3 space-y-2 relative"
                      >
                        <RemoveButton
                          onClick={() => removeProject(p.id)}
                        />

                        <div className="grid grid-cols-2 gap-2">

                          <Input
                            label="Project name"
                            value={p.name}
                            onChange={(v) =>
                              updateProject(p.id, { name: v })
                            }
                          />

                          <Input
                            label="Role"
                            value={p.role}
                            onChange={(v) =>
                              updateProject(p.id, { role: v })
                            }
                          />

                          <Input
                            label="Start date"
                            value={p.startDate}
                            onChange={(v) =>
                              updateProject(p.id, { startDate: v })
                            }
                          />

                          <Input
                            label="End date"
                            value={p.endDate}
                            onChange={(v) =>
                              updateProject(p.id, { endDate: v })
                            }
                          />
                        </div>

                        <Input
                          label="Project URL"
                          value={p.url || ''}
                          onChange={(v) =>
                            updateProject(p.id, { url: v })
                          }
                        />

                        <Textarea
                          label="Project description"
                          value={p.description}
                          onChange={(v) =>
                            updateProject(p.id, {
                              description: v,
                            })
                          }
                          rows={3}
                        />
                      </div>
                    ))}

                    {resume.projects.length === 0 && (
                      <EmptyMessage text="Add academic, personal or professional projects." />
                    )}
                  </div>
                </Section>

                {/* Education */}
                <Section
                  title="Education"
                  action={<AddButton onClick={addEducation} />}
                >
                  <div className="space-y-4">

                    {resume.educations.map((ed) => (
                      <div
                        key={ed.id}
                        className="border border-slate-200 rounded-lg p-3 space-y-2 relative"
                      >
                        <RemoveButton
                          onClick={() => removeEducation(ed.id)}
                        />

                        <div className="grid grid-cols-2 gap-2">

                          <Input
                            label="School / College"
                            value={ed.school}
                            onChange={(v) =>
                              updateEducation(ed.id, { school: v })
                            }
                          />

                          <Input
                            label="Degree"
                            value={ed.degree}
                            onChange={(v) =>
                              updateEducation(ed.id, { degree: v })
                            }
                          />

                          <Input
                            label="Field of study"
                            value={ed.fieldOfStudy}
                            onChange={(v) =>
                              updateEducation(ed.id, {
                                fieldOfStudy: v,
                              })
                            }
                          />

                          <Input
                            label="GPA / Percentage"
                            value={ed.gpa || ''}
                            onChange={(v) =>
                              updateEducation(ed.id, { gpa: v })
                            }
                          />

                          <Input
                            label="Location"
                            value={ed.location}
                            onChange={(v) =>
                              updateEducation(ed.id, { location: v })
                            }
                          />

                          <Input
                            label="Start date"
                            value={ed.startDate}
                            onChange={(v) =>
                              updateEducation(ed.id, {
                                startDate: v,
                              })
                            }
                          />

                          <Input
                            label="End date"
                            value={ed.current ? 'Present' : ed.endDate}
                            disabled={ed.current}
                            onChange={(v) =>
                              updateEducation(ed.id, {
                                endDate: v,
                              })
                            }
                          />

                          <label className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-4">
                            <input
                              type="checkbox"
                              checked={ed.current}
                              onChange={(ev) =>
                                updateEducation(ed.id, {
                                  current: ev.target.checked,
                                })
                              }
                            />
                            Currently studying
                          </label>
                        </div>
                      </div>
                    ))}

                    {resume.educations.length === 0 && (
                      <EmptyMessage text="Add your school, college, degree and qualifications." />
                    )}
                  </div>
                </Section>

                {/* Skills */}
                <Section
                  title="Technical and professional skills"
                  action={
                    <SuggestButton
                      onClick={handleSuggestSkills}
                      label="Suggest skills"
                    />
                  }
                >
                  <div className="flex flex-wrap gap-1.5 mb-2">

                    {resume.skills.map((s) => (
                      <span
                        key={s.id}
                        className="flex items-center gap-1 text-[11px] bg-slate-100 px-2 py-1 rounded-full"
                      >
                        {s.name}

                        <button
                          onClick={() => removeSkill(s.id)}
                          className="text-slate-400 hover:text-red-500"
                          aria-label={`Remove ${s.name}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>

                  <SkillInput onAdd={addSkill} />
                </Section>

                {/* Languages */}
                <Section
                  title="Languages"
                  action={<AddButton onClick={addLanguage} />}
                >
                  <div className="space-y-2">

                    {resume.languages.map((l) => (
                      <div
                        key={l.id}
                        className="flex gap-2 items-center"
                      >
                        <input
                          value={l.name}
                          onChange={(e) =>
                            updateLanguage(l.id, {
                              name: e.target.value,
                            })
                          }
                          placeholder="Language"
                          className="flex-1 min-w-0 border border-slate-300 rounded-lg px-2 py-1.5 text-[12px]"
                        />

                        <input
                          value={l.proficiency}
                          onChange={(e) =>
                            updateLanguage(l.id, {
                              proficiency: e.target.value,
                            })
                          }
                          placeholder="Proficiency"
                          className="flex-1 min-w-0 border border-slate-300 rounded-lg px-2 py-1.5 text-[12px]"
                        />

                        <button
                          onClick={() => removeLanguage(l.id)}
                          className="text-slate-400 hover:text-red-500"
                          aria-label="Remove language"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}

                    {resume.languages.length === 0 && (
                      <EmptyMessage text="Add the languages you can communicate in." />
                    )}
                  </div>
                </Section>

                {/* Leadership and activities */}
                <Section
                  title="Leadership & activities"
                  action={
                    <AddButton onClick={addLeadershipActivity} />
                  }
                >
                  <div className="space-y-4">

                    {(resume.leadershipActivities || []).map((a) => (
                      <div
                        key={a.id}
                        className="border border-slate-200 rounded-lg p-3 space-y-2 relative"
                      >
                        <RemoveButton
                          onClick={() =>
                            removeLeadershipActivity(a.id)
                          }
                        />

                        <Input
                          label="Organization"
                          value={a.organization}
                          onChange={(v) =>
                            updateLeadershipActivity(a.id, {
                              organization: v,
                            })
                          }
                        />

                        <Input
                          label="Role / Position"
                          value={a.role}
                          onChange={(v) =>
                            updateLeadershipActivity(a.id, {
                              role: v,
                            })
                          }
                        />

                        <div className="grid grid-cols-2 gap-2">
                          <Input
                            label="Start date"
                            value={a.startDate}
                            onChange={(v) =>
                              updateLeadershipActivity(a.id, {
                                startDate: v,
                              })
                            }
                          />

                          <Input
                            label="End date"
                            value={a.endDate}
                            onChange={(v) =>
                              updateLeadershipActivity(a.id, {
                                endDate: v,
                              })
                            }
                          />
                        </div>

                        <Textarea
                          label="Description"
                          value={a.description}
                          onChange={(v) =>
                            updateLeadershipActivity(a.id, {
                              description: v,
                            })
                          }
                          rows={3}
                        />
                      </div>
                    ))}

                    {(resume.leadershipActivities || []).length === 0 && (
                      <EmptyMessage text="Add volunteering, leadership, clubs, events or extracurricular activities." />
                    )}
                  </div>
                </Section>

                {/* Additional sections */}
                <Section
                  title="Additional sections"
                  action={<AddButton onClick={addCustomSection} />}
                >
                  <div className="space-y-3">

                    {resume.customSections.map((c) => (
                      <div
                        key={c.id}
                        className="border border-slate-200 rounded-lg p-3 space-y-2 relative"
                      >
                        <RemoveButton
                          onClick={() => removeCustomSection(c.id)}
                        />

                        <Input
                          label="Section title"
                          value={c.title}
                          onChange={(v) =>
                            updateCustomSection(c.id, {
                              title: v,
                            })
                          }
                        />

                        <Textarea
                          label="Content"
                          value={c.content}
                          onChange={(v) =>
                            updateCustomSection(c.id, {
                              content: v,
                            })
                          }
                          rows={3}
                        />
                      </div>
                    ))}

                    {resume.customSections.length === 0 && (
                      <EmptyMessage text="Add certifications, awards, publications or achievements." />
                    )}
                  </div>
                </Section>

                {/* Local storage information */}
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-center gap-2 text-emerald-800">
                    <Save size={16} />
                    <p className="text-xs font-semibold">
                      Your resume is saved locally
                    </p>
                  </div>

                  <p className="text-[11px] text-emerald-700 mt-2 leading-relaxed">
                    Changes are saved in this browser as you edit.
                    Download a JSON backup to keep a copy or move
                    your resume to another device.
                  </p>
                </div>
              </div>
            )}

            {/* DESIGN TAB */}
            {tab === 'design' && (
              <ResumeTemplates
                activeTemplateId={resume.templateId}
                onSelect={(id) =>
                  update((r) => ({
                    ...r,
                    templateId: id,
                  }))
                }
              />
            )}

            {/* ATS TAB */}
            {tab === 'ats' && (
              <AtsChecker resume={resume} />
            )}

            {/* PREVIEW TAB */}
            {tab === 'preview' && (
              <div className="flex justify-center py-2">
                <div className="scale-[0.42] origin-top -mb-[58%]">
                  <ResumePreview resume={resume} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Desktop resume preview */}
        <div className="flex-1 overflow-y-auto p-6 hidden md:block bg-slate-100">
          <div className="scale-[0.72] origin-top">
            <ResumePreview resume={resume} />
          </div>
        </div>
      </div>

      {/* Off-screen PDF export target */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: '-99999px',
        }}
        aria-hidden="true"
      >
        <ResumePreview
          ref={previewRef}
          resume={resume}
        />
      </div>
    </div>
  );
}

// --------------------------------------------------
// Reusable UI components
// --------------------------------------------------

function TabButton({
  icon: Icon,
  label,
  active,
  onClick,
  className = '',
}: {
  icon: any;
  label: string;
  active: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-medium py-2.5 border-b-2 transition ${
        active
          ? 'border-indigo-600 text-indigo-700'
          : 'border-transparent text-slate-400 hover:text-slate-600'
      } ${className}`}
    >
      <Icon size={13} />
      {label}
    </button>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
          {title}
        </h3>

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
    <label className="block min-w-0">
      <span className="text-[10.5px] font-medium text-slate-500">
        {label}
      </span>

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
  placeholder,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <label className="block">
      {label && (
        <span className="text-[10.5px] font-medium text-slate-500">
          {label}
        </span>
      )}

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        className="mt-0.5 w-full border border-slate-300 rounded-lg px-2 py-1.5 text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
    </label>
  );
}

function AddButton({
  onClick,
}: {
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1 text-[11px] font-medium text-indigo-700 hover:text-indigo-900"
    >
      <Plus size={13} />
      Add
    </button>
  );
}

function SuggestButton({
  onClick,
  label,
}: {
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1 text-[11px] font-medium text-indigo-700 hover:text-indigo-900"
    >
      <Sparkles size={12} />
      {label}
    </button>
  );
}

function RemoveButton({
  onClick,
}: {
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="absolute top-2 right-2 text-slate-300 hover:text-red-500"
      aria-label="Remove section"
    >
      <Trash2 size={13} />
    </button>
  );
}

function SkillInput({
  onAdd,
}: {
  onAdd: (name: string) => void;
}) {
  const [value, setValue] = useState('');

  const handleAdd = () => {
    if (!value.trim()) return;

    onAdd(value.trim());
    setValue('');
  };

  return (
    <div className="flex gap-2">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleAdd();
          }
        }}
        placeholder="Add a skill and press Enter"
        className="flex-1 border border-slate-300 rounded-lg px-2 py-1.5 text-[12px]"
      />

      <button
        type="button"
        onClick={handleAdd}
        className="bg-indigo-50 text-indigo-700 px-3 rounded-lg text-xs font-medium hover:bg-indigo-100"
      >
        Add
      </button>
    </div>
  );
}

function EmptyMessage({
  text,
}: {
  text: string;
}) {
  return (
    <p className="text-[11px] text-slate-400 py-2">
      {text}
    </p>
  );
}
import React from 'react';
import { ResumeData } from '../types';
import { getTemplate } from '../utils/templates';

interface Props {
  resume: ResumeData;
}

function Bullets({ text }: { text: string }) {
  const lines = text.split('\n').map((l) => l.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);
  if (!lines.length) return null;
  return (
    <ul className="list-disc ml-4 text-[11.5px] leading-relaxed text-slate-700 space-y-0.5">
      {lines.map((l, i) => (
        <li key={i}>{l}</li>
      ))}
    </ul>
  );
}

const SECTION_TITLES: Record<string, string> = {
  summary: 'Summary',
  experiences: 'Experience',
  educations: 'Education',
  projects: 'Projects',
  skills: 'Skills',
  languages: 'Languages',
  leadershipActivities: 'Leadership',
  customSections: 'Additional',
};

export const ResumePreview = React.forwardRef<HTMLDivElement, Props>(({ resume }, ref) => {
  const t = getTemplate(resume.templateId);
  const p = resume.personalInfo;
  const isSidebar = t.id === 'modern' || t.id === 'compact';
  const isCentered = t.id === 'executive' || t.id === 'fresher';

  const renderSectionBody = (key: string) => {
    switch (key) {
      case 'summary':
        return p.summary ? <p className="text-[11.5px] text-slate-700 leading-relaxed">{p.summary}</p> : null;
      case 'experiences':
        return resume.experiences.length ? (
          <div className="space-y-3">
            {resume.experiences.map((e) => (
              <div key={e.id}>
                <div className="flex justify-between items-baseline">
                  <span className="font-semibold text-[13px] text-slate-900">{e.position}</span>
                  <span className="text-[11px] text-slate-500">
                    {e.startDate} – {e.current ? 'Present' : e.endDate}
                  </span>
                </div>
                <div className="text-[11.5px] text-slate-600 italic">
                  {e.company}
                  {e.location ? `, ${e.location}` : ''}
                </div>
                <Bullets text={e.description} />
              </div>
            ))}
          </div>
        ) : null;
      case 'educations':
        return resume.educations.length ? (
          <div className="space-y-2">
            {resume.educations.map((ed) => (
              <div key={ed.id}>
                <div className="flex justify-between items-baseline">
                  <span className="font-semibold text-[13px] text-slate-900">
                    {ed.degree}
                    {ed.fieldOfStudy ? `, ${ed.fieldOfStudy}` : ''}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {ed.startDate} – {ed.current ? 'Present' : ed.endDate}
                  </span>
                </div>
                <div className="text-[11.5px] text-slate-600 italic">{ed.school}</div>
                {ed.gpa && <div className="text-[11px] text-slate-500">GPA: {ed.gpa}</div>}
              </div>
            ))}
          </div>
        ) : null;
      case 'projects':
        return resume.projects.length ? (
          <div className="space-y-3">
            {resume.projects.map((proj) => (
              <div key={proj.id}>
                <div className="flex justify-between items-baseline">
                  <span className="font-semibold text-[13px] text-slate-900">{proj.name}</span>
                  <span className="text-[11px] text-slate-500">
                    {proj.startDate} – {proj.endDate}
                  </span>
                </div>
                {proj.role && <div className="text-[11.5px] text-slate-600 italic">{proj.role}</div>}
                <Bullets text={proj.description} />
              </div>
            ))}
          </div>
        ) : null;
      case 'skills':
        return resume.skills.length ? (
          <div className="flex flex-wrap gap-1.5">
            {resume.skills.map((s) => (
              <span
                key={s.id}
                className="text-[10.5px] px-2 py-0.5 rounded-full border"
                style={{ borderColor: t.accent + '55', color: isSidebar ? '#fff' : t.accent, background: isSidebar ? t.accent + '33' : t.accent + '10' }}
              >
                {s.name}
              </span>
            ))}
          </div>
        ) : null;
      case 'languages':
        return resume.languages.length ? (
          <div className="text-[11.5px] text-slate-700">{resume.languages.map((l) => `${l.name} (${l.proficiency})`).join(' • ')}</div>
        ) : null;
      case 'leadershipActivities':
        return resume.leadershipActivities?.length ? (
          <div className="space-y-3">
            {resume.leadershipActivities.map((la) => (
              <div key={la.id}>
                <div className="flex justify-between items-baseline">
                  <span className="font-semibold text-[13px] text-slate-900">
                    {la.role} — {la.organization}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {la.startDate} – {la.endDate}
                  </span>
                </div>
                <Bullets text={la.description} />
              </div>
            ))}
          </div>
        ) : null;
      case 'customSections':
        return resume.customSections.length ? (
          <div className="space-y-2">
            {resume.customSections.map((cs) => (
              <div key={cs.id}>
                <div className="font-semibold text-[13px] text-slate-900">{cs.title}</div>
                <p className="text-[11.5px] text-slate-700">{cs.content}</p>
              </div>
            ))}
          </div>
        ) : null;
      default:
        return null;
    }
  };

  const sidebarKeys = ['skills', 'languages', 'educations'];
  const mainKeys = resume.sectionOrder.filter((k) => !isSidebar || !sidebarKeys.includes(k));
  const sideKeys = isSidebar ? resume.sectionOrder.filter((k) => sidebarKeys.includes(k)) : [];

  return (
    <div
      ref={ref}
      id="printable-resume-container"
      className="bg-white shadow-sm mx-auto relative"
      style={{ width: '210mm', minHeight: '297mm', fontFamily: t.id === 'executive' ? 'Georgia, serif' : 'Inter, ui-sans-serif, system-ui' }}
    >
      {isSidebar ? (
        <div className="flex h-full">
          <div className="w-[32%] p-6 text-white flex flex-col gap-5" style={{ background: t.accent }}>
            <div>
              <h1 className="text-xl font-bold leading-tight">{p.fullName || 'Your Name'}</h1>
              {p.jobTitle && <div className="text-[12px] opacity-90 mt-1">{p.jobTitle}</div>}
            </div>
            <div className="text-[10.5px] space-y-1 opacity-95 break-words">
              {p.email && <div>{p.email}</div>}
              {p.phone && <div>{p.phone}</div>}
              {p.location && <div>{p.location}</div>}
              {p.linkedin && <div>{p.linkedin}</div>}
              {p.github && <div>{p.github}</div>}
              {p.website && <div>{p.website}</div>}
            </div>
            {sideKeys.map((k) => {
              const body = renderSectionBody(k);
              if (!body) return null;
              return (
                <div key={k}>
                  <h2 className="text-[11px] font-bold uppercase tracking-wide mb-1.5 opacity-90">{SECTION_TITLES[k] || k}</h2>
                  {body}
                </div>
              );
            })}
          </div>
          <div className="flex-1 p-6 space-y-4">
            {mainKeys.map((k) => {
              const body = renderSectionBody(k);
              if (!body) return null;
              return (
                <div key={k}>
                  <h2
                    className="text-[12px] font-bold uppercase tracking-wide mb-1.5 pb-1 border-b-2"
                    style={{ color: t.accent, borderColor: t.accent + '40' }}
                  >
                    {SECTION_TITLES[k] || k}
                  </h2>
                  {body}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="p-8">
          <div className={isCentered ? 'text-center' : ''}>
            <h1 className="text-2xl font-bold text-slate-900">{p.fullName || 'Your Name'}</h1>
            {p.jobTitle && <div className="text-[13px] mt-0.5" style={{ color: t.accent }}>{p.jobTitle}</div>}
            <div className="text-[10.5px] text-slate-500 mt-1.5 flex flex-wrap gap-x-2 gap-y-0.5" style={isCentered ? { justifyContent: 'center' } : {}}>
              {[p.email, p.phone, p.location, p.linkedin, p.github, p.website].filter(Boolean).map((v, i) => (
                <span key={i}>{v}{i < 5 ? ' ·' : ''}</span>
              ))}
            </div>
          </div>
          <div className="mt-4 space-y-4">
            {mainKeys.map((k) => {
              const body = renderSectionBody(k);
              if (!body) return null;
              return (
                <div key={k}>
                  <h2
                    className="text-[12px] font-bold uppercase tracking-wide mb-1.5 pb-1 border-b-2"
                    style={{ color: t.accent, borderColor: t.accent + '30' }}
                  >
                    {SECTION_TITLES[k] || k}
                  </h2>
                  {body}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
});

ResumePreview.displayName = 'ResumePreview';

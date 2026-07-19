import { ResumeTemplate } from '../types';

// 15 zero-cost, CSS-only templates. Each is a parameter set consumed by
// ResumePreview — no per-template component needed, keeping the bundle tiny.
// The first 6 are free; the rest unlock with Premium.
export const TEMPLATES: ResumeTemplate[] = [
  { id: 'ats-pro',    name: 'ATS Professional',  category: 'ATS Safe',  accent: '#2952E3', fontDisplay: 'Fraunces',       fontBody: 'Inter', layout: 'single',  bestFor: 'Safest pick for online applications', description: 'Clean single column, built to parse cleanly in any ATS.' },
  { id: 'minimal',    name: 'Minimal',           category: 'General',   accent: '#14171F', fontDisplay: 'Inter',          fontBody: 'Inter', layout: 'single',  bestFor: 'Any role, no distractions', description: 'Understated type-first layout with generous whitespace.' },
  { id: 'fresher',    name: 'Fresher',           category: 'Student',   accent: '#D9A441', fontDisplay: 'Fraunces',       fontBody: 'Inter', layout: 'single',  bestFor: 'First job or campus placements', description: 'Centered header that leads with education and potential.' },
  { id: 'student',    name: 'Student',           category: 'Student',   accent: '#2952E3', fontDisplay: 'Inter',          fontBody: 'Inter', layout: 'single',  bestFor: 'Internships and early applications', description: 'Simple, friendly layout for a short work history.' },
  { id: 'compact',    name: 'Compact',           category: 'General',   accent: '#374151', fontDisplay: 'Inter',          fontBody: 'Inter', layout: 'sidebar', bestFor: 'Fitting more onto one page', description: 'Dense sidebar layout for longer experience lists.' },
  { id: 'internship', name: 'Internship',        category: 'Student',   accent: '#0EA5A4', fontDisplay: 'Inter',          fontBody: 'Inter', layout: 'single',  bestFor: 'Internship applications', description: 'Straightforward layout tuned for project-heavy resumes.' },
  { id: 'modern',     name: 'Modern',            category: 'General',   accent: '#0EA5A4', fontDisplay: 'Fraunces',       fontBody: 'Inter', layout: 'sidebar', isPremium: true, bestFor: 'Standing out visually', description: 'Bold color sidebar with a strong personal header.' },
  { id: 'dev',        name: 'Software Developer',category: 'Tech',      accent: '#7C3AED', fontDisplay: 'IBM Plex Mono', fontBody: 'Inter', layout: 'sidebar', isPremium: true, bestFor: 'Engineering & technical roles', description: 'Monospace accents that read as technical and precise.' },
  { id: 'business',   name: 'Business',          category: 'Corporate', accent: '#1F4E79', fontDisplay: 'Fraunces',       fontBody: 'Inter', layout: 'single',  isPremium: true, bestFor: 'Corporate and management roles', description: 'Formal serif header, built for traditional industries.' },
  { id: 'executive',  name: 'Executive',         category: 'Corporate', accent: '#111827', fontDisplay: 'Fraunces',       fontBody: 'Inter', layout: 'single',  isPremium: true, bestFor: 'Senior and leadership roles', description: 'Centered, editorial layout that reads as authoritative.' },
  { id: 'healthcare', name: 'Healthcare',        category: 'Industry',  accent: '#1F9D67', fontDisplay: 'Fraunces',       fontBody: 'Inter', layout: 'single',  isPremium: true, bestFor: 'Clinical and healthcare roles', description: 'Calm, credential-forward layout for medical resumes.' },
  { id: 'finance',    name: 'Finance',           category: 'Industry',  accent: '#1F4E79', fontDisplay: 'Fraunces',       fontBody: 'Inter', layout: 'sidebar', isPremium: true, bestFor: 'Finance and analyst roles', description: 'Structured sidebar layout that highlights metrics.' },
  { id: 'creative',   name: 'Creative',          category: 'Design',    accent: '#E1553D', fontDisplay: 'Fraunces',       fontBody: 'Inter', layout: 'sidebar', isPremium: true, bestFor: 'Design and creative portfolios', description: 'Warm accent color with a portfolio-style sidebar.' },
  { id: 'academic',   name: 'Academic',          category: 'Education', accent: '#374151', fontDisplay: 'Fraunces',       fontBody: 'Inter', layout: 'single',  isPremium: true, bestFor: 'Research and academic CVs', description: 'Long-form friendly layout for publications and research.' },
  { id: 'sales',      name: 'Sales & Marketing', category: 'Industry',  accent: '#D9A441', fontDisplay: 'Fraunces',       fontBody: 'Inter', layout: 'sidebar', isPremium: true, bestFor: 'Sales, marketing & growth roles', description: 'Energetic sidebar layout that foregrounds achievements.' },
];

export const getTemplate = (id: string): ResumeTemplate =>
  TEMPLATES.find(t => t.id === id) || TEMPLATES[0];

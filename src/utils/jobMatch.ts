import { ResumeData, JobMatchResult } from '../types';

const STOPWORDS = new Set(['the','and','for','with','you','your','are','will','have','this','that','from','job','role','our','a','an','to','of','in','on','as','is','be','we','or','at','it']);

function extractKeywords(text: string): string[] {
  return Array.from(new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9+.#\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 2 && !STOPWORDS.has(w))
  ));
}

// Entirely local keyword-overlap matcher — no API call, unlimited use.
export function matchJobDescription(resume: ResumeData, jobDescription: string): JobMatchResult {
  const jdKeywords = extractKeywords(jobDescription);
  const resumeText = [
    resume.personalInfo.summary,
    resume.personalInfo.jobTitle,
    ...resume.skills.map(s => s.name),
    ...resume.experiences.map(e => `${e.position} ${e.description}`),
    ...resume.projects.map(p => `${p.name} ${p.description}`),
  ].join(' ').toLowerCase();

  const present = jdKeywords.filter(k => resumeText.includes(k));
  const missing = jdKeywords.filter(k => !resumeText.includes(k));

  const matchPercentage = jdKeywords.length ? Math.round((present.length / jdKeywords.length) * 100) : 0;

  // Rough tech-vs-skill split so suggestions read naturally
  const techLike = /^[a-z0-9+.#]+$/i;
  const missingTechnologies = missing.filter(k => techLike.test(k) && k.length <= 15).slice(0, 10);
  const suggestedSkills = missing.filter(k => !missingTechnologies.includes(k)).slice(0, 10);

  const feedback = matchPercentage >= 70
    ? 'Strong match — your resume already reflects most of what this job description asks for.'
    : matchPercentage >= 40
    ? 'Moderate match — weave a few more of the missing keywords into your summary and bullet points.'
    : 'Low match — consider tailoring your skills and experience bullets closer to this job description.';

  return {
    matchPercentage,
    missingKeywords: missing.slice(0, 15),
    suggestedSkills,
    missingTechnologies,
    feedback,
  };
}

import { ResumeData, AtsScoreResult } from '../types';
import { ACTION_VERBS_FOR_SCORING, WEAK_WORDS_FOR_SCORING } from './scoringWords';

export { matchJobDescription } from './jobMatch';

// 100% local rule-based ATS scoring engine. No network call, no per-scan cost.
export function scoreResume(resume: ResumeData): AtsScoreResult {
  const missingSections: string[] = [];
  const formattingIssues: string[] = [];
  const reviewPoints: AtsScoreResult['reviewPoints'] = [];

  // --- Contact (20) ---
  const p = resume.personalInfo;
  let contact = 0;
  const contactChecks = [p.fullName, p.email, p.phone, p.location];
  contactChecks.forEach(c => { if (c && c.trim()) contact += 5; });
  reviewPoints.push({
    category: 'Contact',
    status: contact === 20 ? 'pass' : contact >= 10 ? 'warning' : 'fail',
    message: contact === 20 ? 'All key contact details are present.' : 'Add a phone number, email, and location to your header.',
  });
  if (!p.email) missingSections.push('Email');
  if (!p.phone) missingSections.push('Phone');

  // --- Sections (20) ---
  let sections = 0;
  if (p.summary && p.summary.length > 30) sections += 4; else missingSections.push('Summary');
  if (resume.experiences.length > 0) sections += 6; else missingSections.push('Experience');
  if (resume.educations.length > 0) sections += 4; else missingSections.push('Education');
  if (resume.skills.length > 0) sections += 4; else missingSections.push('Skills');
  if (resume.projects.length > 0) sections += 2;
  reviewPoints.push({
    category: 'Structure',
    status: sections >= 16 ? 'pass' : sections >= 8 ? 'warning' : 'fail',
    message: missingSections.length ? `Missing or thin sections: ${missingSections.join(', ')}.` : 'Resume has all core sections.',
  });

  // --- Skills (15) ---
  const skillCount = resume.skills.length;
  const skills = Math.min(15, skillCount * 1.5);
  const weakSkills = resume.skills.filter(s => s.level === 'None' || !s.name.trim()).map(s => s.name || '(unnamed skill)');

  // --- Grammar / weak phrasing (10) ---
  const allText = [
    p.summary,
    ...resume.experiences.map(e => e.description),
    ...resume.projects.map(pr => pr.description),
  ].join(' ').toLowerCase();
  const weakHits = WEAK_WORDS_FOR_SCORING.filter(w => allText.includes(w));
  const grammar = Math.max(0, 10 - weakHits.length * 2);
  reviewPoints.push({
    category: 'Grammar',
    status: weakHits.length === 0 ? 'pass' : weakHits.length <= 2 ? 'warning' : 'fail',
    message: weakHits.length ? `Replace weak phrasing like "${weakHits[0]}" with a strong action verb.` : 'No weak filler phrases detected.',
  });

  // --- Action verbs (10) ---
  const bulletLines = resume.experiences.flatMap(e => e.description.split('\n')).filter(Boolean);
  const verbHits = bulletLines.filter(line =>
    ACTION_VERBS_FOR_SCORING.some(v => line.trim().toLowerCase().startsWith(v) || line.trim().replace(/^[•\-*]\s*/, '').toLowerCase().startsWith(v))
  );
  const verbs = bulletLines.length ? Math.round((verbHits.length / bulletLines.length) * 10) : 5;
  reviewPoints.push({
    category: 'Action Verbs',
    status: verbs >= 7 ? 'pass' : verbs >= 4 ? 'warning' : 'fail',
    message: verbs >= 7 ? 'Most bullets open with a strong action verb.' : 'Start more bullet points with an action verb (Led, Built, Improved...).',
  });

  // --- Quantification (10) ---
  const numberHits = bulletLines.filter(line => /\d/.test(line));
  const quantification = bulletLines.length ? Math.round((numberHits.length / bulletLines.length) * 10) : 3;
  reviewPoints.push({
    category: 'Metrics',
    status: quantification >= 7 ? 'pass' : quantification >= 3 ? 'warning' : 'fail',
    message: quantification >= 7 ? 'Good use of numbers to quantify impact.' : 'Add numbers (%, ₹, time saved, users) to more bullet points.',
  });

  // --- Formatting (10) ---
  let formatting = 10;
  const longBullets = bulletLines.filter(l => l.length > 220);
  if (longBullets.length) { formatting -= 3; formattingIssues.push('Some bullet points are too long — keep under ~2 lines.'); }
  if (resume.experiences.length + resume.educations.length + resume.projects.length > 12) {
    formatting -= 2;
    formattingIssues.push('Resume may be too long for one page — trim older/less relevant entries.');
  }
  if (!resume.sectionOrder.includes('experiences')) { formatting -= 2; formattingIssues.push('Section order is missing Experience.'); }
  formatting = Math.max(0, formatting);

  // --- Keywords (10) — rewards skill/tech density in summary + bullets ---
  const skillNames = resume.skills.map(s => s.name.toLowerCase()).filter(Boolean);
  const mentioned = skillNames.filter(s => allText.includes(s));
  const keywords = skillNames.length ? Math.round((mentioned.length / skillNames.length) * 10) : 4;
  const suggestedKeywords = skillNames.filter(s => !allText.includes(s)).slice(0, 6);

  // --- Length review point ---
  const totalWords = allText.split(/\s+/).filter(Boolean).length;
  reviewPoints.push({
    category: 'Length',
    status: totalWords >= 120 && totalWords <= 700 ? 'pass' : totalWords < 120 ? 'fail' : 'warning',
    message: totalWords < 120 ? 'Resume content looks thin — add more detail to experience and projects.' : totalWords > 700 ? 'Resume content is dense — consider trimming to fit one page.' : 'Resume length looks appropriate.',
  });

  const score = Math.round(contact + sections + skills + grammar + verbs + quantification + formatting + keywords);

  return {
    score: Math.min(100, score),
    scoreBreakdown: { contact, sections, skills: Math.round(skills), grammar, verbs, quantification, formatting, keywords },
    missingSections,
    weakSkills,
    suggestedKeywords,
    formattingIssues,
    reviewPoints,
  };
}

import { PersonalInfo, Experience, Skill } from '../types';

async function extractPdfText(file: File): Promise<string> {
  const pdfjsLib = await import('pdfjs-dist');
  // Bundle the worker locally (via Vite's ?url import) so nothing hits a CDN.
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.mjs?url')).default;
  (pdfjsLib as any).GlobalWorkerOptions.workerSrc = workerUrl;

  const buffer = await file.arrayBuffer();
  const pdf = await (pdfjsLib as any).getDocument({ data: buffer }).promise;
  let text = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((it: any) => it.str).join(' ') + '\n';
  }
  return text;
}

async function extractDocxText(file: File): Promise<string> {
  const mammoth = await import('mammoth/mammoth.browser');
  const buffer = await file.arrayBuffer();
  const result = await (mammoth as any).extractRawText({ arrayBuffer: buffer });
  return result.value as string;
}

export async function extractTextFromResumeFile(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.pdf')) return extractPdfText(file);
  if (name.endsWith('.docx')) return extractDocxText(file);
  throw new Error('Unsupported file type. Please upload a PDF or DOCX file.');
}

const SKILL_BANK = [
  'react', 'node.js', 'nodejs', 'typescript', 'javascript', 'python', 'java', 'sql', 'aws',
  'docker', 'kubernetes', 'git', 'html', 'css', 'tailwind', 'next.js', 'graphql', 'mongodb',
  'postgresql', 'redux', 'figma', 'excel', 'communication', 'leadership', 'c++', 'c#', 'go',
  'rust', 'php', 'ruby', 'swift', 'kotlin', 'flutter', 'django', 'flask', 'express',
];

export interface ImportedResumeData {
  personalInfo: Partial<PersonalInfo>;
  skills: Skill[];
  experiences: Experience[];
}

export function parseResumeText(text: string): ImportedResumeData {
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = text.match(/(\+?\d{1,3}[\s-]?)?\d{10}/);
  const linkedinMatch = text.match(/linkedin\.com\/[a-zA-Z0-9/_-]+/i);
  const githubMatch = text.match(/github\.com\/[a-zA-Z0-9/_-]+/i);

  // Best-effort name guess: first non-empty line that isn't the email/phone line.
  const firstLines = text.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 5);
  const nameGuess = firstLines.find(
    (l) => l.length < 60 && !l.includes('@') && !/\d{5,}/.test(l)
  );

  const lowerText = text.toLowerCase();
  const skills: Skill[] = SKILL_BANK.filter((s) => lowerText.includes(s)).map((s, i) => ({
    id: `imp-skill-${i}`,
    name: s.replace(/(^|\s)\S/g, (c) => c.toUpperCase()),
    level: 'Intermediate',
  }));

  return {
    personalInfo: {
      fullName: nameGuess || '',
      email: emailMatch?.[0] || '',
      phone: phoneMatch?.[0] || '',
      linkedin: linkedinMatch?.[0] || '',
      github: githubMatch?.[0] || '',
    },
    skills,
    experiences: [],
  };
}

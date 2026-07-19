import {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle,
} from 'docx';
import { ResumeData } from '../types';
import { getTemplate } from './templates';

// DOCX export runs client-side with the `docx` npm package — a real editable
// Word file, zero server, zero per-export cost.
export async function exportResumeToDocx(resume: ResumeData, filename: string) {
  const t = getTemplate(resume.templateId);
  const accentHex = t.accent.replace('#', '');
  const p = resume.personalInfo;

  const contactLine = [p.email, p.phone, p.location, p.linkedin, p.github, p.website]
    .filter(Boolean).join('  |  ');

  const children: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: p.fullName || 'Your Name', bold: true, size: 40, color: accentHex })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: p.jobTitle || '', size: 24 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: contactLine, size: 18, color: '555555' })],
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: accentHex } },
    }),
    new Paragraph({ text: '' }),
  ];

  if (p.summary) {
    children.push(
      new Paragraph({ text: 'Summary', heading: HeadingLevel.HEADING_2 }),
      new Paragraph({ children: [new TextRun(p.summary)] }),
      new Paragraph({ text: '' }),
    );
  }

  if (resume.experiences.length) {
    children.push(new Paragraph({ text: 'Experience', heading: HeadingLevel.HEADING_2 }));
    resume.experiences.forEach(e => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: `${e.position} — ${e.company}`, bold: true }),
            new TextRun({ text: `   ${e.startDate} – ${e.current ? 'Present' : e.endDate}`, italics: true, size: 18 }),
          ],
        }),
        ...e.description.split('\n').filter(Boolean).map(line =>
          new Paragraph({ text: line.replace(/^[•\-*]\s*/, ''), bullet: { level: 0 } })
        ),
        new Paragraph({ text: '' }),
      );
    });
  }

  if (resume.educations.length) {
    children.push(new Paragraph({ text: 'Education', heading: HeadingLevel.HEADING_2 }));
    resume.educations.forEach(e => {
      children.push(new Paragraph({
        children: [
          new TextRun({ text: `${e.degree}${e.fieldOfStudy ? ', ' + e.fieldOfStudy : ''} — ${e.school}`, bold: true }),
          new TextRun({ text: `   ${e.startDate} – ${e.current ? 'Present' : e.endDate}`, italics: true, size: 18 }),
        ],
      }));
    });
    children.push(new Paragraph({ text: '' }));
  }

  if (resume.projects.length) {
    children.push(new Paragraph({ text: 'Projects', heading: HeadingLevel.HEADING_2 }));
    resume.projects.forEach(pr => {
      children.push(
        new Paragraph({ children: [new TextRun({ text: pr.name, bold: true })] }),
        ...pr.description.split('\n').filter(Boolean).map(line =>
          new Paragraph({ text: line.replace(/^[•\-*]\s*/, ''), bullet: { level: 0 } })
        ),
      );
    });
    children.push(new Paragraph({ text: '' }));
  }

  if (resume.skills.length) {
    children.push(
      new Paragraph({ text: 'Skills', heading: HeadingLevel.HEADING_2 }),
      new Paragraph({ text: resume.skills.map(s => s.name).filter(Boolean).join('  •  ') }),
      new Paragraph({ text: '' }),
    );
  }

  if (resume.languages.length) {
    children.push(
      new Paragraph({ text: 'Languages', heading: HeadingLevel.HEADING_2 }),
      new Paragraph({ text: resume.languages.map(l => `${l.name} (${l.proficiency})`).join('  •  ') }),
    );
  }

  const doc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.docx`;
  a.click();
  URL.revokeObjectURL(url);
}

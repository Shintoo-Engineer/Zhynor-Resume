import React, { useEffect, useState } from 'react';
import { ResumeData, PersonalInfo } from './types';
import { LandingPage } from './components/LandingPage';
import { ResumeEditor } from './components/ResumeEditor';
import { storage } from './utils/storage';

const createEmptyPersonalInfo = (): PersonalInfo => ({
  fullName: '',
  dob: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  github: '',
  website: '',
  jobTitle: '',
  summary: '',
});

const generateId = () =>
  Math.random().toString(36).slice(2, 11);

export default function App() {
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [activeResumeId, setActiveResumeId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Load saved resumes. No account or login is required.
  useEffect(() => {
    const savedResumes = storage.read<ResumeData[]>(
      storage.keys.resumes,
      []
    );

    setResumes(savedResumes);

    // Remove obsolete login-profile data from the previous version.
    // Existing resume data is preserved.
    storage.remove(storage.keys.user);
    storage.remove('zhynor_all_users');

    setLoaded(true);
  }, []);

  // Save the complete resume collection locally.
  const persistResumes = (updated: ResumeData[]) => {
    setResumes(updated);
    storage.write(storage.keys.resumes, updated);
  };

  // Create a new resume directly from the landing page.
  const handleCreateResume = (title: string) => {
    const now = new Date().toISOString();

    const newResume: ResumeData = {
      id: generateId(),
      title: title.trim() || 'My Resume',
      templateId: 'ats-pro',
      personalInfo: createEmptyPersonalInfo(),
      experiences: [],
      educations: [],
      projects: [],
      skills: [],
      languages: [],
      leadershipActivities: [],
      customSections: [],
      sectionOrder: [
        'summary',
        'experiences',
        'educations',
        'projects',
        'skills',
        'languages',
        'leadershipActivities',
      ],
      createdAt: now,
      updatedAt: now,
    };

    persistResumes([...resumes, newResume]);
    setActiveResumeId(newResume.id);
  };

  // Save changes from ResumeEditor.
  const handleSaveResume = (updated: ResumeData) => {
    setResumes((current) => {
      const next = current.map((resume) =>
        resume.id === updated.id
          ? {
              ...updated,
              updatedAt: new Date().toISOString(),
            }
          : resume
      );

      storage.write(storage.keys.resumes, next);
      return next;
    });
  };

  // Open an existing locally saved resume.
  const handleOpenResume = (id: string) => {
    setActiveResumeId(id);
  };

  // Duplicate a resume.
  const handleDuplicateResume = (original: ResumeData) => {
    const now = new Date().toISOString();

    const copy: ResumeData = {
      ...original,
      id: generateId(),
      title: `${original.title} (Copy)`,
      createdAt: now,
      updatedAt: now,
      personalInfo: { ...original.personalInfo },
      experiences: original.experiences.map((item) => ({ ...item })),
      educations: original.educations.map((item) => ({ ...item })),
      projects: original.projects.map((item) => ({ ...item })),
      skills: original.skills.map((item) => ({ ...item })),
      languages: original.languages.map((item) => ({ ...item })),
      leadershipActivities: (original.leadershipActivities || []).map(
        (item) => ({ ...item })
      ),
      customSections: original.customSections.map((item) => ({ ...item })),
      sectionOrder: [...original.sectionOrder],
    };

    persistResumes([...resumes, copy]);
  };

  // Delete a saved resume.
  const handleDeleteResume = (id: string) => {
    const updated = resumes.filter((resume) => resume.id !== id);

    persistResumes(updated);

    if (activeResumeId === id) {
      setActiveResumeId(null);
    }
  };

  if (!loaded) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-500">
          Loading Zhynor Resume...
        </p>
      </div>
    );
  }

  const activeResume = resumes.find(
    (resume) => resume.id === activeResumeId
  );

  return (
    <div className="w-full h-screen flex flex-col bg-slate-50">

      {activeResume ? (
        <ResumeEditor
          key={activeResume.id}
          initialResume={activeResume}
          onSave={handleSaveResume}
          onDuplicate={handleDuplicateResume}
          onClose={() => setActiveResumeId(null)}
        />
      ) : (
        <LandingPage
          resumes={resumes}
          onCreateResume={handleCreateResume}
          onOpenResume={handleOpenResume}
          onDeleteResume={handleDeleteResume}
          onDuplicateResume={handleDuplicateResume}
        />
      )}

    </div>
  );
}
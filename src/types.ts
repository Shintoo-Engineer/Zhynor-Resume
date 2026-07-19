export interface UserProfile {
  id: string;
  name: string;
  email: string;
  photoURL?: string;
  credits: number;
  isPremium: boolean;
  isGoogleVerified: boolean;
}

export interface PersonalInfo {
  fullName: string;
  dob: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
  jobTitle: string;
  summary: string;
  portfolioLink?: string;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  fieldOfStudy: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  gpa?: string;
}

export interface Project {
  id: string;
  name: string;
  role: string;
  startDate: string;
  endDate: string;
  description: string;
  url?: string;
}

export interface Skill {
  id: string;
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Expert' | 'None';
}

export interface Language {
  id: string;
  name: string;
  proficiency: string;
}

export interface LeadershipActivity {
  id: string;
  organization: string;
  role: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface CustomSection {
  id: string;
  title: string;
  content: string;
}

export interface ResumeData {
  id: string;
  title: string;
  templateId: string;
  personalInfo: PersonalInfo;
  experiences: Experience[];
  educations: Education[];
  projects: Project[];
  skills: Skill[];
  languages: Language[];
  leadershipActivities?: LeadershipActivity[];
  customSections: CustomSection[];
  sectionOrder: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ResumeTemplate {
  id: string;
  name: string;
  category: string;
  accent: string;
  fontDisplay: string;
  fontBody: string;
  layout: 'single' | 'sidebar';
  isPremium?: boolean;
  bestFor: string;
  description: string;
}

export interface AtsScoreResult {
  score: number;
  scoreBreakdown: {
    contact: number;
    sections: number;
    skills: number;
    grammar: number;
    verbs: number;
    quantification: number;
    formatting: number;
    keywords: number;
  };
  missingSections: string[];
  weakSkills: string[];
  suggestedKeywords: string[];
  formattingIssues: string[];
  reviewPoints: {
    category: 'Grammar' | 'Length' | 'Action Verbs' | 'Metrics' | 'Contact' | 'Structure';
    status: 'pass' | 'fail' | 'warning';
    message: string;
  }[];
}

export interface JobMatchResult {
  matchPercentage: number;
  missingKeywords: string[];
  suggestedSkills: string[];
  missingTechnologies: string[];
  feedback: string;
}

// gpay / phonepe / paytm are direct zero-fee UPI deep links; razorpay covers
// card, netbanking and any other UPI app via the hosted checkout widget.
export type PaymentMethod = 'razorpay';

export interface CreditTransaction {
  id: string;
  userId: string;
  amount: number;
  credits: number;
  status: 'pending' | 'success' | 'failed';
  method: PaymentMethod;
  reference: string;
  timestamp: string;
}

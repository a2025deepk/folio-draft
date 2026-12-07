export type TemplateId = 'classic' | 'modern' | 'minimal';

export type DensityOption = 'comfortable' | 'compact';

export type EditorSectionId =
  | 'basics'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'more';

export type WorkspaceView = 'builder' | 'templates' | 'drafts' | 'checklist';

export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  summary: string;
  photoDataUrl: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  highlights: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  startDate: string;
  endDate: string;
  score: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  link: string;
  date: string;
  description: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  proficiency: string;
}

export interface ResumeStyling {
  template: TemplateId;
  accentColor: string;
  density: DensityOption;
  showPhoto: boolean;
}

export interface ResumeData {
  personal: PersonalInfo;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillGroup[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  languages: LanguageItem[];
  styling: ResumeStyling;
}

export interface ResumeDraft {
  id: string;
  title: string;
  updatedAt: string;
  data: ResumeData;
}

import { ResumeData, ResumeDraft, TemplateId } from '../types/resume';

export interface AccentSwatch {
  id: string;
  label: string;
  hex: string;
}

export const ACCENT_SWATCHES: AccentSwatch[] = [
  { id: 'ink', label: 'Ink Charcoal', hex: '#0F172A' },
  { id: 'navy', label: 'Oxford Navy', hex: '#1E3A5F' },
  { id: 'forest', label: 'Pine Slate', hex: '#14532D' },
  { id: 'burgundy', label: 'Claret Ink', hex: '#7F1D1D' },
  { id: 'teal', label: 'Deep Teal', hex: '#0F4C5C' },
];

export interface TemplateOption {
  id: TemplateId;
  name: string;
  subtitle: string;
  bestFor: string;
}

export const TEMPLATE_OPTIONS: TemplateOption[] = [
  {
    id: 'classic',
    name: 'Classic Editorial',
    subtitle: 'Centered serif masthead with crisp horizontal rules and chronological flow.',
    bestFor: 'Finance, consulting, corporate, academic, and traditional ATS portals',
  },
  {
    id: 'modern',
    name: 'Modern Split',
    subtitle: 'Two-column layout pairing detailed experience with a structured skills & education column.',
    bestFor: 'Software engineering, product management, design, and startup teams',
  },
  {
    id: 'minimal',
    name: 'Executive Minimal',
    subtitle: 'High-clarity single-column sans-serif layout tuned for rapid recruiter scanning.',
    bestFor: 'Freshers, senior engineers, operations, and strict 1-page applications',
  },
];

export function createUid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export const EXPERIENCED_PRESET: ResumeData = {
  personal: {
    fullName: 'Aarav Sharma',
    jobTitle: 'Full-Stack Software Engineer',
    email: 'aarav.sharma@email.com',
    phone: '+91 98765 43210',
    location: 'Bengaluru, India',
    website: 'aaravsharma.dev',
    linkedin: 'linkedin.com/in/aaravsharma',
    summary:
      'Product-minded software engineer with 4+ years of experience building scalable web applications and internal billing tools using React, TypeScript, and Node.js. Focused on reliable architecture, fast user interfaces, and measurable business outcomes.',
    photoDataUrl: '',
  },
  experience: [
    {
      id: 'exp_1',
      role: 'Senior Frontend Engineer',
      company: 'Kaveri FinTech Systems',
      location: 'Bengaluru, India',
      startDate: 'Mar 2023',
      endDate: 'Present',
      current: true,
      highlights: [
        'Re-architected the merchant settlement dashboard in React and TypeScript, reducing initial load time by 42% across 18,000+ active businesses.',
        'Built an automated GST invoice and payout reconciliation workflow that cut manual finance support tickets by 35% in 6 months.',
        'Mentored 3 junior engineers through weekly code reviews and established shared UI accessibility standards.',
      ],
    },
    {
      id: 'exp_2',
      role: 'Software Developer',
      company: 'Indus Cloud Labs',
      location: 'Pune, India',
      startDate: 'Jul 2021',
      endDate: 'Feb 2023',
      current: false,
      highlights: [
        'Developed REST APIs and customer onboarding flows using Node.js, Express, and PostgreSQL for a B2B inventory platform.',
        'Implemented role-based access control and audit logs supporting 120+ enterprise accounts with 99.95% uptime.',
      ],
    },
  ],
  education: [
    {
      id: 'edu_1',
      degree: 'B.Tech in Computer Science & Engineering',
      institution: 'National Institute of Technology, Surathkal',
      location: 'Karnataka, India',
      startDate: '2017',
      endDate: '2021',
      score: 'CGPA 8.6 / 10',
    },
  ],
  skills: [
    {
      id: 'sk_1',
      category: 'Languages & Frameworks',
      items: 'TypeScript, JavaScript, React, Next.js, Node.js, Express, HTML5, CSS3',
    },
    {
      id: 'sk_2',
      category: 'Databases & Infrastructure',
      items: 'PostgreSQL, MongoDB, Redis, Docker, Git, GitHub Actions, REST APIs',
    },
    {
      id: 'sk_3',
      category: 'Core Practices',
      items: 'System Design, Web Performance, Accessibility (WCAG AA), Unit Testing',
    },
  ],
  projects: [
    {
      id: 'proj_1',
      name: 'KhataFlow — Small Business Ledger',
      role: 'Creator & Maintainer',
      link: 'github.com/aaravsharma/khataflow',
      date: '2024',
      description:
        'Offline-first browser ledger and PDF bill generator used by 600+ local shopkeepers with zero server costs.',
    },
    {
      id: 'proj_2',
      name: 'FastDiff CSV Inspector',
      role: 'Lead Developer',
      link: 'github.com/aaravsharma/fastdiff',
      date: '2023',
      description:
        'Client-side spreadsheet comparison utility capable of diffing 50,000-row financial exports in under 1.2 seconds.',
    },
  ],
  certifications: [
    {
      id: 'cert_1',
      title: 'AWS Certified Developer — Associate',
      issuer: 'Amazon Web Services',
      year: '2024',
    },
  ],
  languages: [
    { id: 'lang_1', name: 'English', proficiency: 'Professional Working' },
    { id: 'lang_2', name: 'Hindi', proficiency: 'Native' },
  ],
  styling: {
    template: 'classic',
    accentColor: '#1E3A5F',
    density: 'comfortable',
    showPhoto: false,
  },
};

export const FRESHER_PRESET: ResumeData = {
  personal: {
    fullName: 'Priya Verma',
    jobTitle: 'Junior Data Analyst & Graduate',
    email: 'priya.verma@email.com',
    phone: '+91 91234 56789',
    location: 'New Delhi, India',
    website: '',
    linkedin: 'linkedin.com/in/priyaverma',
    summary:
      'Detail-oriented B.Sc. Mathematics & Computing graduate with strong analytical skills in Python, SQL, and Excel. Completed hands-on internship projects analyzing retail sales cohorts and building automated reporting dashboards.',
    photoDataUrl: '',
  },
  experience: [
    {
      id: 'exp_f1',
      role: 'Business Analytics Intern',
      company: 'Metro Retail Insights',
      location: 'Gurugram, India',
      startDate: 'May 2025',
      endDate: 'Aug 2025',
      current: false,
      highlights: [
        'Cleaned and analyzed 120,000+ store transaction rows using Python (Pandas) and SQL to identify slow-moving SKUs.',
        'Built weekly Excel & Power BI margin summaries that saved the merchandising team 6 hours of manual reporting each week.',
      ],
    },
  ],
  education: [
    {
      id: 'edu_f1',
      degree: 'B.Sc. (Hons) in Mathematics & Computing',
      institution: 'University of Delhi',
      location: 'New Delhi, India',
      startDate: '2022',
      endDate: '2025',
      score: 'CGPA 8.9 / 10',
    },
    {
      id: 'edu_f2',
      degree: 'Senior Secondary (Class XII, CBSE)',
      institution: 'Delhi Public School, R.K. Puram',
      location: 'New Delhi, India',
      startDate: '2021',
      endDate: '2022',
      score: '95.4%',
    },
  ],
  skills: [
    {
      id: 'sk_f1',
      category: 'Analytics & Programming',
      items: 'SQL, Python (Pandas, NumPy), Microsoft Excel (Pivot Tables, VLOOKUP), Power BI',
    },
    {
      id: 'sk_f2',
      category: 'Soft Skills',
      items: 'Data Storytelling, Stakeholder Presentations, Statistical Modeling, Documentation',
    },
  ],
  projects: [
    {
      id: 'proj_f1',
      name: 'E-Commerce Churn Analysis',
      role: 'Academic Capstone',
      link: 'github.com/priyaverma/churn-analysis',
      date: '2025',
      description:
        'Analyzed customer repeat-purchase cohorts across 18 months to highlight top 3 retention drivers for D2C brands.',
    },
  ],
  certifications: [
    {
      id: 'cert_f1',
      title: 'Google Data Analytics Professional Certificate',
      issuer: 'Coursera',
      year: '2025',
    },
  ],
  languages: [
    { id: 'lang_f1', name: 'English', proficiency: 'Fluent' },
    { id: 'lang_f2', name: 'Hindi', proficiency: 'Native' },
  ],
  styling: {
    template: 'minimal',
    accentColor: '#0F172A',
    density: 'comfortable',
    showPhoto: false,
  },
};

export const BLANK_RESUME: ResumeData = {
  personal: {
    fullName: '',
    jobTitle: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    linkedin: '',
    summary: '',
    photoDataUrl: '',
  },
  experience: [],
  education: [],
  skills: [
    {
      id: 'sk_blank_1',
      category: 'Core Skills',
      items: '',
    },
  ],
  projects: [],
  certifications: [],
  languages: [],
  styling: {
    template: 'classic',
    accentColor: '#1E3A5F',
    density: 'comfortable',
    showPhoto: false,
  },
};

export function createInitialDrafts(): ResumeDraft[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'draft_default_1',
      title: 'Aarav Sharma — Software Engineer',
      updatedAt: now,
      data: structuredClone(EXPERIENCED_PRESET),
    },
    {
      id: 'draft_default_2',
      title: 'Priya Verma — Fresher Analyst',
      updatedAt: now,
      data: structuredClone(FRESHER_PRESET),
    },
  ];
}

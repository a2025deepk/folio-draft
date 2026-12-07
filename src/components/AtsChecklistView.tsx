import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { EditorSectionId, ResumeData } from '../types/resume';

interface AtsChecklistViewProps {
  data: ResumeData;
  onJumpToSection: (section: EditorSectionId) => void;
}

interface CheckItem {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
  targetSection: EditorSectionId;
}

export function AtsChecklistView({
  data,
  onJumpToSection,
}: AtsChecklistViewProps) {
  const { personal, experience, education, skills, projects } = data;

  const hasContactBasics = Boolean(
    personal.fullName.trim() &&
      personal.email.trim() &&
      personal.phone.trim() &&
      personal.location.trim()
  );

  const summaryWords = personal.summary.trim()
    ? personal.summary.trim().split(/\s+/).length
    : 0;
  const summaryGood = summaryWords >= 20 && summaryWords <= 85;

  const allBullets = experience.flatMap((e) =>
    e.highlights.map((h) => h.trim()).filter(Boolean)
  );
  const hasWorkOrProjects = experience.length > 0 || projects.length > 0;
  const quantifiedCount = allBullets.filter((b) => /\d/.test(b)).length;
  const hasMetrics =
    quantifiedCount >= 2 ||
    (experience.length === 0 &&
      projects.some((p) => /\d/.test(p.description)));

  const skillTokens = skills
    .flatMap((g) => g.items.split(','))
    .map((s) => s.trim())
    .filter(Boolean);
  const hasEnoughSkills = skillTokens.length >= 5;

  const hasEducation = education.some(
    (e) => e.degree.trim() && e.institution.trim()
  );

  const totalText = [
    personal.summary,
    ...allBullets,
    ...projects.map((p) => p.description),
    ...skills.map((s) => s.items),
  ]
    .join(' ')
    .trim();
  const totalWords = totalText ? totalText.split(/\s+/).length : 0;
  const goodLength = totalWords >= 80 && totalWords <= 550;

  const checks: CheckItem[] = [
    {
      id: 'contact',
      label: 'Complete Contact Header',
      passed: hasContactBasics,
      detail: hasContactBasics
        ? 'Name, email, phone, and city are filled in.'
        : 'Add your full name, email, phone number, and city so recruiters can reach you.',
      targetSection: 'basics',
    },
    {
      id: 'summary',
      label: 'Focused Professional Summary',
      passed: summaryGood,
      detail: summaryGood
        ? `${summaryWords} words — concise and readable in under 10 seconds.`
        : summaryWords === 0
          ? 'Add a 2–3 sentence summary introducing your target role and strengths.'
          : `${summaryWords} words currently. Aim for 20–85 words for quick recruiter scanning.`,
      targetSection: 'basics',
    },
    {
      id: 'experience',
      label: 'Experience or Projects Included',
      passed: hasWorkOrProjects,
      detail: hasWorkOrProjects
        ? `${experience.length} role(s) and ${projects.length} project(s) listed.`
        : 'Add at least one internship, job, or project to demonstrate practical work.',
      targetSection: 'experience',
    },
    {
      id: 'metrics',
      label: 'Measurable Results in Bullet Points',
      passed: hasMetrics,
      detail: hasMetrics
        ? `${quantifiedCount} experience bullet(s) contain numbers or measurable impact.`
        : 'Add concrete numbers (%, hours saved, users served, revenue) to at least 2 bullet points.',
      targetSection: 'experience',
    },
    {
      id: 'skills',
      label: 'ATS Keyword & Skills Coverage',
      passed: hasEnoughSkills,
      detail: hasEnoughSkills
        ? `${skillTokens.length} comma-separated skills listed for clean ATS matching.`
        : `${skillTokens.length} skill(s) listed. Aim for at least 5 relevant tools or skills.`,
      targetSection: 'skills',
    },
    {
      id: 'education',
      label: 'Education Details Present',
      passed: hasEducation,
      detail: hasEducation
        ? `${education.length} qualification(s) properly listed with degree and institution.`
        : 'Add your degree or highest qualification along with school/university name.',
      targetSection: 'education',
    },
    {
      id: 'length',
      label: '1-Page Word Budget',
      passed: goodLength,
      detail: goodLength
        ? `Approximately ${totalWords} content words — balanced for a clean A4 page.`
        : totalWords < 80
          ? `Only ${totalWords} content words so far. Expand your achievements and projects.`
          : `${totalWords} content words. Consider trimming older bullets or switching to Compact density.`,
      targetSection: 'experience',
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;

  return (
    <div className="bg-white border-r border-slate-200 flex flex-col h-full">
      <div className="px-5 py-4 border-b border-slate-200">
        <h1 className="text-base font-semibold text-slate-900">
          ATS Readiness Checklist
        </h1>
        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
          {passedCount} of {checks.length} checks passed · Verified directly from your fields
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {checks.map((item) => (
            <div
              key={item.id}
              className="py-4 flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3 min-w-0">
                {item.passed ? (
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertCircle
                    className="w-4 h-4 text-amber-600 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <h2 className="text-sm font-medium text-slate-900">
                      {item.label}
                    </h2>
                    <span
                      className={`text-xs font-medium ${
                        item.passed ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {item.passed ? 'Ready' : 'Needs attention'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>

              {!item.passed && (
                <button
                  type="button"
                  onClick={() => onJumpToSection(item.targetSection)}
                  className="px-2.5 py-1.5 text-xs font-medium text-[#1E3A5F] hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  Fix
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="text-xs text-slate-500 leading-relaxed space-y-1.5">
          <p className="font-medium text-slate-700">
            Why FolioDraft PDFs pass ATS parsers cleanly
          </p>
          <p>
            Unlike screenshot-based builders that export blurry images, Download PDF writes real vector text directly into standard A4 PDF pages so hiring portals can copy and index every keyword accurately.
          </p>
        </div>
      </div>
    </div>
  );
}

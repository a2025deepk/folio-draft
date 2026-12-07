import { ResumeData } from '../types/resume';

interface ResumePreviewProps {
  data: ResumeData;
}

function formatDateRange(start: string, end: string, current?: boolean): string {
  const s = start.trim();
  const e = current ? 'Present' : end.trim();
  if (s && e) return `${s} – ${e}`;
  return s || e || '';
}

export function ResumePreview({ data }: ResumePreviewProps) {
  const { personal, experience, education, skills, projects, certifications, languages, styling } =
    data;
  const accent = styling.accentColor || '#1E3A5F';
  const isCompact = styling.density === 'compact';
  const showPhoto = styling.showPhoto && Boolean(personal.photoDataUrl);

  const contactItems = [
    personal.email,
    personal.phone,
    personal.location,
    personal.linkedin,
    personal.website,
  ]
    .map((s) => s.trim())
    .filter(Boolean);

  const validSkills = skills.filter((s) => s.category.trim() || s.items.trim());

  const isBlank =
    !personal.fullName.trim() &&
    !personal.jobTitle.trim() &&
    !personal.summary.trim() &&
    experience.length === 0 &&
    education.length === 0 &&
    projects.length === 0;

  if (isBlank) {
    return (
      <div
        id="resume-print-sheet"
        className="w-[794px] min-h-[1123px] bg-white text-slate-900 shadow-md border border-slate-200 p-16 flex flex-col items-center justify-center text-center"
      >
        <p className="font-serif text-2xl font-semibold text-slate-800">
          Your A4 Resume Canvas
        </p>
        <p className="text-sm text-slate-500 mt-2 max-w-sm leading-relaxed">
          Start filling in your name, contact details, and experience on the left. Every change updates this sheet live.
        </p>
      </div>
    );
  }

  // --- MODERN SPLIT TEMPLATE ---
  if (styling.template === 'modern') {
    return (
      <article
        id="resume-print-sheet"
        className={`w-[794px] min-h-[1123px] bg-white text-slate-900 shadow-md border border-slate-200 font-sans ${
          isCompact ? 'p-11 text-[12.5px] leading-[1.45]' : 'p-14 text-[13.5px] leading-[1.52]'
        }`}
      >
        {/* Header */}
        <header
          className="flex items-start justify-between gap-6 pb-4 border-b-2"
          style={{ borderColor: accent }}
        >
          <div className="min-w-0 flex-1">
            <h1
              className={`font-bold tracking-tight text-slate-900 ${
                isCompact ? 'text-[26px]' : 'text-[30px]'
              } leading-tight`}
            >
              {personal.fullName.trim() || 'Your Name'}
            </h1>
            {personal.jobTitle.trim() && (
              <p className="text-[15px] font-medium mt-1" style={{ color: accent }}>
                {personal.jobTitle}
              </p>
            )}
            {contactItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-2.5 text-[11.5px] text-slate-600">
                {contactItems.map((item, idx) => (
                  <span key={idx} className="inline-flex items-center gap-2.5">
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                    )}
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {showPhoto && (
            <img
              src={personal.photoDataUrl}
              alt={personal.fullName || 'Profile photo'}
              className="w-20 h-20 rounded-md object-cover border border-slate-200 shrink-0"
            />
          )}
        </header>

        {/* Two-column body */}
        <div className="grid grid-cols-12 gap-7 mt-6">
          {/* Left main column */}
          <div className="col-span-8 pr-5 border-r border-slate-200 space-y-6">
            {personal.summary.trim() && (
              <section>
                <h2
                  className="text-[11px] font-bold tracking-[0.12em] uppercase pb-1.5 border-b border-slate-200 mb-2.5"
                  style={{ color: accent }}
                >
                  Profile
                </h2>
                <p className="text-slate-600">{personal.summary}</p>
              </section>
            )}

            {experience.length > 0 && (
              <section>
                <h2
                  className="text-[11px] font-bold tracking-[0.12em] uppercase pb-1.5 border-b border-slate-200 mb-3"
                  style={{ color: accent }}
                >
                  Work Experience
                </h2>
                <div className={isCompact ? 'space-y-4' : 'space-y-5'}>
                  {experience.map((exp) => {
                    const range = formatDateRange(exp.startDate, exp.endDate, exp.current);
                    const org = [exp.company.trim(), exp.location.trim()]
                      .filter(Boolean)
                      .join(' · ');
                    const bullets = exp.highlights.map((b) => b.trim()).filter(Boolean);
                    return (
                      <div key={exp.id}>
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="font-semibold text-slate-900 text-[14px]">
                            {exp.role.trim() || 'Role'}
                          </h3>
                          {range && (
                            <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                              {range}
                            </span>
                          )}
                        </div>
                        {org && (
                          <p className="text-[12.5px] font-medium mt-0.5" style={{ color: accent }}>
                            {org}
                          </p>
                        )}
                        {bullets.length > 0 && (
                          <ul className="mt-2 space-y-1 text-slate-700 list-disc pl-4">
                            {bullets.map((b, i) => (
                              <li key={i} className="pl-0.5">
                                {b}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {projects.length > 0 && (
              <section>
                <h2
                  className="text-[11px] font-bold tracking-[0.12em] uppercase pb-1.5 border-b border-slate-200 mb-3"
                  style={{ color: accent }}
                >
                  Projects
                </h2>
                <div className={isCompact ? 'space-y-3.5' : 'space-y-4'}>
                  {projects.map((proj) => {
                    const meta = [proj.role.trim(), proj.link.trim()]
                      .filter(Boolean)
                      .join(' · ');
                    return (
                      <div key={proj.id}>
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="font-semibold text-slate-900 text-[13.5px]">
                            {proj.name.trim() || 'Project'}
                          </h3>
                          {proj.date.trim() && (
                            <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                              {proj.date}
                            </span>
                          )}
                        </div>
                        {meta && (
                          <p className="text-[11.5px] mt-0.5" style={{ color: accent }}>
                            {meta}
                          </p>
                        )}
                        {proj.description.trim() && (
                          <p className="text-slate-600 mt-1">{proj.description}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {/* Right sidebar column */}
          <aside className="col-span-4 space-y-6">
            {validSkills.length > 0 && (
              <section>
                <h2
                  className="text-[11px] font-bold tracking-[0.12em] uppercase pb-1.5 border-b border-slate-200 mb-2.5"
                  style={{ color: accent }}
                >
                  Skills
                </h2>
                <div className="space-y-3">
                  {validSkills.map((grp) => (
                    <div key={grp.id}>
                      {grp.category.trim() && (
                        <h3 className="font-semibold text-slate-900 text-[12px]">
                          {grp.category}
                        </h3>
                      )}
                      {grp.items.trim() && (
                        <p className="text-[12px] text-slate-600 mt-0.5 leading-relaxed">
                          {grp.items}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {education.length > 0 && (
              <section>
                <h2
                  className="text-[11px] font-bold tracking-[0.12em] uppercase pb-1.5 border-b border-slate-200 mb-2.5"
                  style={{ color: accent }}
                >
                  Education
                </h2>
                <div className="space-y-3.5">
                  {education.map((edu) => {
                    const range = formatDateRange(edu.startDate, edu.endDate);
                    return (
                      <div key={edu.id}>
                        <h3 className="font-semibold text-slate-900 text-[12.5px] leading-snug">
                          {edu.degree.trim() || 'Degree'}
                        </h3>
                        {edu.institution.trim() && (
                          <p className="text-[12px] text-slate-600 mt-0.5">
                            {edu.institution}
                          </p>
                        )}
                        <p className="font-mono text-[11px] mt-1 tabular-nums" style={{ color: accent }}>
                          {[range, edu.score.trim()].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {certifications.length > 0 && (
              <section>
                <h2
                  className="text-[11px] font-bold tracking-[0.12em] uppercase pb-1.5 border-b border-slate-200 mb-2.5"
                  style={{ color: accent }}
                >
                  Certifications
                </h2>
                <div className="space-y-2.5">
                  {certifications.map((cert) => (
                    <div key={cert.id}>
                      <p className="font-semibold text-slate-900 text-[12px] leading-snug">
                        {cert.title}
                      </p>
                      <p className="text-[11.5px] text-slate-500">
                        {[cert.issuer.trim(), cert.year.trim()].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {languages.length > 0 && (
              <section>
                <h2
                  className="text-[11px] font-bold tracking-[0.12em] uppercase pb-1.5 border-b border-slate-200 mb-2.5"
                  style={{ color: accent }}
                >
                  Languages
                </h2>
                <div className="space-y-1.5 text-[12px]">
                  {languages.map((lang) => (
                    <div key={lang.id} className="flex items-baseline justify-between gap-2">
                      <span className="font-medium text-slate-900">{lang.name}</span>
                      <span className="text-slate-500 text-[11.5px]">{lang.proficiency}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </aside>
        </div>
      </article>
    );
  }

  // --- CLASSIC EDITORIAL & EXECUTIVE MINIMAL (Single-Column) ---
  const isClassic = styling.template === 'classic';

  return (
    <article
      id="resume-print-sheet"
      className={`w-[794px] min-h-[1123px] bg-white text-slate-900 shadow-md border border-slate-200 ${
        isClassic ? 'font-sans' : 'font-sans'
      } ${
        isCompact ? 'p-11 text-[12.5px] leading-[1.45]' : 'p-14 text-[13.5px] leading-[1.55]'
      }`}
    >
      {/* Header */}
      {isClassic ? (
        <header
          className="text-center pb-4 border-b-2"
          style={{ borderColor: accent }}
        >
          {showPhoto && (
            <img
              src={personal.photoDataUrl}
              alt={personal.fullName || 'Profile photo'}
              className="w-20 h-20 rounded-full object-cover border border-slate-200 mx-auto mb-3"
            />
          )}
          <h1
            className={`font-serif font-bold tracking-tight text-slate-900 ${
              isCompact ? 'text-[28px]' : 'text-[32px]'
            } leading-tight`}
          >
            {personal.fullName.trim() || 'Your Name'}
          </h1>
          {personal.jobTitle.trim() && (
            <p className="font-serif italic text-[15px] mt-1" style={{ color: accent }}>
              {personal.jobTitle}
            </p>
          )}
          {contactItems.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 mt-2.5 text-[11.5px] text-slate-600">
              {contactItems.map((item, idx) => (
                <span key={idx} className="inline-flex items-center gap-2.5">
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                  )}
                  <span>{item}</span>
                </span>
              ))}
            </div>
          )}
        </header>
      ) : (
        <header className="flex items-start justify-between gap-6 pb-4">
          <div className="min-w-0 flex-1">
            <h1
              className={`font-bold tracking-tight text-slate-900 ${
                isCompact ? 'text-[26px]' : 'text-[29px]'
              } leading-tight`}
            >
              {personal.fullName.trim() || 'Your Name'}
            </h1>
            {personal.jobTitle.trim() && (
              <p className="text-[14.5px] font-medium mt-0.5" style={{ color: accent }}>
                {personal.jobTitle}
              </p>
            )}
            {contactItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2 text-[11.5px] text-slate-500">
                {contactItems.map((item, idx) => (
                  <span key={idx} className="inline-flex items-center gap-2">
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-slate-300">
                        /
                      </span>
                    )}
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {showPhoto && (
            <img
              src={personal.photoDataUrl}
              alt={personal.fullName || 'Profile photo'}
              className="w-18 h-18 rounded-md object-cover border border-slate-200 shrink-0"
            />
          )}
        </header>
      )}

      {/* Body Sections */}
      <div className={isCompact ? 'mt-5 space-y-5' : 'mt-6 space-y-6'}>
        {personal.summary.trim() && (
          <section>
            <h2
              className={`text-[11.5px] font-bold tracking-[0.12em] uppercase pb-1.5 border-b mb-2.5 ${
                isClassic ? 'font-serif' : ''
              }`}
              style={{
                color: accent,
                borderColor: isClassic ? accent : '#E2E8F0',
              }}
            >
              Professional Summary
            </h2>
            <p className="text-slate-700">{personal.summary}</p>
          </section>
        )}

        {experience.length > 0 && (
          <section>
            <h2
              className={`text-[11.5px] font-bold tracking-[0.12em] uppercase pb-1.5 border-b mb-3 ${
                isClassic ? 'font-serif' : ''
              }`}
              style={{
                color: accent,
                borderColor: isClassic ? accent : '#E2E8F0',
              }}
            >
              Work Experience
            </h2>
            <div className={isCompact ? 'space-y-4' : 'space-y-5'}>
              {experience.map((exp) => {
                const range = formatDateRange(exp.startDate, exp.endDate, exp.current);
                const org = [exp.company.trim(), exp.location.trim()]
                  .filter(Boolean)
                  .join(' · ');
                const bullets = exp.highlights.map((b) => b.trim()).filter(Boolean);
                return (
                  <div key={exp.id}>
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-semibold text-slate-900 text-[14px]">
                        {exp.role.trim() || 'Role'}
                      </h3>
                      {range && (
                        <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                          {range}
                        </span>
                      )}
                    </div>
                    {org && (
                      <p
                        className={`text-[12.5px] text-slate-600 mt-0.5 ${
                          isClassic ? 'italic' : 'font-medium'
                        }`}
                      >
                        {org}
                      </p>
                    )}
                    {bullets.length > 0 && (
                      <ul className="mt-2 space-y-1 text-slate-700 list-disc pl-5">
                        {bullets.map((b, i) => (
                          <li key={i} className="pl-0.5">
                            {b}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {projects.length > 0 && (
          <section>
            <h2
              className={`text-[11.5px] font-bold tracking-[0.12em] uppercase pb-1.5 border-b mb-3 ${
                isClassic ? 'font-serif' : ''
              }`}
              style={{
                color: accent,
                borderColor: isClassic ? accent : '#E2E8F0',
              }}
            >
              Projects
            </h2>
            <div className={isCompact ? 'space-y-3.5' : 'space-y-4'}>
              {projects.map((proj) => {
                const rightMeta = [proj.link.trim(), proj.date.trim()]
                  .filter(Boolean)
                  .join(' · ');
                return (
                  <div key={proj.id}>
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-semibold text-slate-900 text-[13.5px]">
                        {[proj.name.trim() || 'Project', proj.role.trim()]
                          .filter(Boolean)
                          .join(' — ')}
                      </h3>
                      {rightMeta && (
                        <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                          {rightMeta}
                        </span>
                      )}
                    </div>
                    {proj.description.trim() && (
                      <p className="text-slate-700 mt-1">{proj.description}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section>
            <h2
              className={`text-[11.5px] font-bold tracking-[0.12em] uppercase pb-1.5 border-b mb-3 ${
                isClassic ? 'font-serif' : ''
              }`}
              style={{
                color: accent,
                borderColor: isClassic ? accent : '#E2E8F0',
              }}
            >
              Education
            </h2>
            <div className="space-y-3">
              {education.map((edu) => {
                const range = formatDateRange(edu.startDate, edu.endDate);
                const details = [edu.institution.trim(), edu.location.trim(), edu.score.trim()]
                  .filter(Boolean)
                  .join(' · ');
                return (
                  <div key={edu.id}>
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-semibold text-slate-900 text-[13.5px]">
                        {edu.degree.trim() || 'Degree'}
                      </h3>
                      {range && (
                        <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                          {range}
                        </span>
                      )}
                    </div>
                    {details && <p className="text-slate-600 text-[12.5px] mt-0.5">{details}</p>}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {validSkills.length > 0 && (
          <section>
            <h2
              className={`text-[11.5px] font-bold tracking-[0.12em] uppercase pb-1.5 border-b mb-2.5 ${
                isClassic ? 'font-serif' : ''
              }`}
              style={{
                color: accent,
                borderColor: isClassic ? accent : '#E2E8F0',
              }}
            >
              Skills
            </h2>
            <div className="space-y-1.5">
              {validSkills.map((grp) => (
                <p key={grp.id} className="text-slate-700">
                  {grp.category.trim() && (
                    <span className="font-semibold text-slate-900">
                      {grp.category.trim()}:{' '}
                    </span>
                  )}
                  <span>{grp.items}</span>
                </p>
              ))}
            </div>
          </section>
        )}

        {certifications.length > 0 && (
          <section>
            <h2
              className={`text-[11.5px] font-bold tracking-[0.12em] uppercase pb-1.5 border-b mb-2.5 ${
                isClassic ? 'font-serif' : ''
              }`}
              style={{
                color: accent,
                borderColor: isClassic ? accent : '#E2E8F0',
              }}
            >
              Certifications
            </h2>
            <div className="space-y-1.5">
              {certifications.map((cert) => (
                <div
                  key={cert.id}
                  className="flex items-baseline justify-between gap-4"
                >
                  <p className="text-slate-800">
                    <span className="font-medium">{cert.title}</span>
                    {cert.issuer.trim() && (
                      <span className="text-slate-500"> · {cert.issuer}</span>
                    )}
                  </p>
                  {cert.year.trim() && (
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                      {cert.year}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {languages.length > 0 && (
          <section>
            <h2
              className={`text-[11.5px] font-bold tracking-[0.12em] uppercase pb-1.5 border-b mb-2 ${
                isClassic ? 'font-serif' : ''
              }`}
              style={{
                color: accent,
                borderColor: isClassic ? accent : '#E2E8F0',
              }}
            >
              Languages
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-700">
              {languages.map((lang, idx) => (
                <span key={lang.id} className="inline-flex items-center gap-4">
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                  )}
                  <span>
                    <span className="font-medium text-slate-900">{lang.name}</span>
                    {lang.proficiency.trim() && (
                      <span className="text-slate-500"> ({lang.proficiency})</span>
                    )}
                  </span>
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}

import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CertificationItem,
  EditorSectionId,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  ProjectItem,
  ResumeData,
  SkillGroup,
} from '../types/resume';
import { createUid } from '../data/presets';

interface EditorPanelProps {
  data: ResumeData;
  activeSection: EditorSectionId;
  onSelectSection: (section: EditorSectionId) => void;
  onChange: (next: ResumeData) => void;
  onClearAll: () => void;
  draftTitle: string;
  onChangeDraftTitle: (title: string) => void;
  lastSavedLabel: string;
}

const SECTIONS: { id: EditorSectionId; label: string }[] = [
  { id: 'basics', label: 'Basics' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'more', label: 'More' },
];

const INPUT_CLASS =
  'w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 focus:border-[#1E3A5F] focus:outline-none transition-colors';

const LABEL_CLASS = 'block text-xs font-medium text-slate-600 mb-1.5';

function cropSquareImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 300;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function EditorPanel({
  data,
  activeSection,
  onSelectSection,
  onChange,
  onClearAll,
  draftTitle,
  onChangeDraftTitle,
  lastSavedLabel,
}: EditorPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [photoError, setPhotoError] = useState('');

  const updatePersonal = <K extends keyof ResumeData['personal']>(
    field: K,
    value: ResumeData['personal'][K]
  ) => {
    onChange({
      ...data,
      personal: {
        ...data.personal,
        [field]: value,
      },
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose a JPG or PNG photo.');
      return;
    }
    try {
      const cropped = await cropSquareImage(file);
      onChange({
        ...data,
        personal: {
          ...data.personal,
          photoDataUrl: cropped,
        },
        styling: {
          ...data.styling,
          showPhoto: true,
        },
      });
    } catch {
      setPhotoError('Could not process that image. Try a standard JPG or PNG.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removePhoto = () => {
    onChange({
      ...data,
      personal: { ...data.personal, photoDataUrl: '' },
      styling: { ...data.styling, showPhoto: false },
    });
  };

  // Experience handlers
  const addExperience = () => {
    const item: ExperienceItem = {
      id: createUid('exp'),
      role: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      highlights: [''],
    };
    onChange({ ...data, experience: [...data.experience, item] });
  };

  const updateExperience = (id: string, patch: Partial<ExperienceItem>) => {
    onChange({
      ...data,
      experience: data.experience.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    });
  };

  const moveItem = <T extends { id: string }>(
    list: T[],
    index: number,
    dir: -1 | 1
  ): T[] => {
    const target = index + dir;
    if (target < 0 || target >= list.length) return list;
    const copy = [...list];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    return copy;
  };

  const removeExperience = (id: string) => {
    onChange({
      ...data,
      experience: data.experience.filter((item) => item.id !== id),
    });
  };

  // Education handlers
  const addEducation = () => {
    const item: EducationItem = {
      id: createUid('edu'),
      degree: '',
      institution: '',
      location: '',
      startDate: '',
      endDate: '',
      score: '',
    };
    onChange({ ...data, education: [...data.education, item] });
  };

  const updateEducation = (id: string, patch: Partial<EducationItem>) => {
    onChange({
      ...data,
      education: data.education.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    });
  };

  const removeEducation = (id: string) => {
    onChange({
      ...data,
      education: data.education.filter((item) => item.id !== id),
    });
  };

  // Skills handlers
  const addSkillGroup = () => {
    const item: SkillGroup = {
      id: createUid('sk'),
      category: '',
      items: '',
    };
    onChange({ ...data, skills: [...data.skills, item] });
  };

  const updateSkillGroup = (id: string, patch: Partial<SkillGroup>) => {
    onChange({
      ...data,
      skills: data.skills.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    });
  };

  const removeSkillGroup = (id: string) => {
    onChange({
      ...data,
      skills: data.skills.filter((item) => item.id !== id),
    });
  };

  // Projects handlers
  const addProject = () => {
    const item: ProjectItem = {
      id: createUid('proj'),
      name: '',
      role: '',
      link: '',
      date: '',
      description: '',
    };
    onChange({ ...data, projects: [...data.projects, item] });
  };

  const updateProject = (id: string, patch: Partial<ProjectItem>) => {
    onChange({
      ...data,
      projects: data.projects.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    });
  };

  const removeProject = (id: string) => {
    onChange({
      ...data,
      projects: data.projects.filter((item) => item.id !== id),
    });
  };

  // Certifications handlers
  const addCertification = () => {
    const item: CertificationItem = {
      id: createUid('cert'),
      title: '',
      issuer: '',
      year: '',
    };
    onChange({ ...data, certifications: [...data.certifications, item] });
  };

  const updateCertification = (id: string, patch: Partial<CertificationItem>) => {
    onChange({
      ...data,
      certifications: data.certifications.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    });
  };

  const removeCertification = (id: string) => {
    onChange({
      ...data,
      certifications: data.certifications.filter((item) => item.id !== id),
    });
  };

  // Languages handlers
  const addLanguage = () => {
    const item: LanguageItem = {
      id: createUid('lang'),
      name: '',
      proficiency: '',
    };
    onChange({ ...data, languages: [...data.languages, item] });
  };

  const updateLanguage = (id: string, patch: Partial<LanguageItem>) => {
    onChange({
      ...data,
      languages: data.languages.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    });
  };

  const removeLanguage = (id: string) => {
    onChange({
      ...data,
      languages: data.languages.filter((item) => item.id !== id),
    });
  };

  return (
    <div className="bg-white border-r border-slate-200 flex flex-col h-full">
      {/* Draft title & quiet save status */}
      <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <label htmlFor="draft-title-input" className="sr-only">
            Resume draft title
          </label>
          <input
            id="draft-title-input"
            type="text"
            value={draftTitle}
            onChange={(e) => onChangeDraftTitle(e.target.value)}
            placeholder="Untitled Resume"
            className="w-full text-sm font-semibold text-slate-900 bg-transparent border-none p-0 focus:outline-none truncate"
          />
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {lastSavedLabel} · Stored on this device
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {confirmClear ? (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-600">Clear fields?</span>
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="px-2.5 py-1 font-medium text-white bg-red-600 hover:bg-red-700 rounded transition-colors whitespace-nowrap shrink-0"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-2.5 py-1 font-medium text-slate-600 hover:text-slate-900 rounded transition-colors whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Start Blank
            </button>
          )}
        </div>
      </div>

      {/* Section segmented tabs */}
      <div className="px-5 py-3 border-b border-slate-200 bg-[#FAFBFD]">
        <div
          role="tablist"
          aria-label="Resume sections"
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto"
        >
          {SECTIONS.map((sec) => {
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSelectSection(sec.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {sec.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable form area */}
      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-8">
        {activeSection === 'basics' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Personal Information
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Shown at the top of your PDF resume. Leave optional links blank to hide them.
              </p>
            </div>

            {/* Optional Profile Photo */}
            <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
              {data.personal.photoDataUrl ? (
                <img
                  src={data.personal.photoDataUrl}
                  alt="Profile preview"
                  className="w-14 h-14 rounded-lg object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-medium text-slate-400 shrink-0">
                  Photo
                </div>
              )}

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{data.personal.photoDataUrl ? 'Change Photo' : 'Upload Photo'}</span>
                  </button>

                  {data.personal.photoDataUrl && (
                    <>
                      <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none ml-1">
                        <input
                          type="checkbox"
                          checked={data.styling.showPhoto}
                          onChange={(e) =>
                            onChange({
                              ...data,
                              styling: {
                                ...data.styling,
                                showPhoto: e.target.checked,
                              },
                            })
                          }
                          className="rounded border-slate-300 text-[#1E3A5F]"
                        />
                        <span>Show on PDF</span>
                      </label>
                      <button
                        type="button"
                        onClick={removePhoto}
                        className="text-xs text-slate-500 hover:text-red-600 transition-colors ml-1"
                      >
                        Remove
                      </button>
                    </>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  Optional headshot. Cropped automatically to square and saved locally.
                </p>
                {photoError && (
                  <p className="text-xs text-red-600">{photoError}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="full-name" className={LABEL_CLASS}>
                  Full Name
                </label>
                <input
                  id="full-name"
                  type="text"
                  value={data.personal.fullName}
                  onChange={(e) => updatePersonal('fullName', e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="job-title" className={LABEL_CLASS}>
                  Target Role / Headline
                </label>
                <input
                  id="job-title"
                  type="text"
                  value={data.personal.jobTitle}
                  onChange={(e) => updatePersonal('jobTitle', e.target.value)}
                  placeholder="e.g. Software Developer"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="email" className={LABEL_CLASS}>
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={data.personal.email}
                  onChange={(e) => updatePersonal('email', e.target.value)}
                  placeholder="name@email.com"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="phone" className={LABEL_CLASS}>
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={data.personal.phone}
                  onChange={(e) => updatePersonal('phone', e.target.value)}
                  placeholder="+91 98765 43210"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="location" className={LABEL_CLASS}>
                  City & Country
                </label>
                <input
                  id="location"
                  type="text"
                  value={data.personal.location}
                  onChange={(e) => updatePersonal('location', e.target.value)}
                  placeholder="Bengaluru, India"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="linkedin" className={LABEL_CLASS}>
                  LinkedIn Profile
                </label>
                <input
                  id="linkedin"
                  type="text"
                  value={data.personal.linkedin}
                  onChange={(e) => updatePersonal('linkedin', e.target.value)}
                  placeholder="linkedin.com/in/yourname"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="website" className={LABEL_CLASS}>
                  Portfolio / GitHub URL
                </label>
                <input
                  id="website"
                  type="text"
                  value={data.personal.website}
                  onChange={(e) => updatePersonal('website', e.target.value)}
                  placeholder="github.com/yourname"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="summary" className="text-xs font-medium text-slate-600">
                  Professional Summary
                </label>
                <span className="text-xs text-slate-400 tabular-nums">
                  {data.personal.summary.trim()
                    ? `${data.personal.summary.trim().split(/\s+/).length} words`
                    : '0 words'}
                </span>
              </div>
              <textarea
                id="summary"
                rows={4}
                value={data.personal.summary}
                onChange={(e) => updatePersonal('summary', e.target.value)}
                placeholder="Write 2–3 concise lines highlighting your experience, top skills, and impact."
                className={`${INPUT_CLASS} resize-y leading-relaxed`}
              />
            </div>
          </div>
        )}

        {activeSection === 'experience' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Work Experience
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Include full-time jobs, internships, or freelance work in reverse chronological order.
                </p>
              </div>
              <button
                type="button"
                onClick={addExperience}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Role</span>
              </button>
            </div>

            {data.experience.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-slate-200 rounded-lg">
                <p className="text-sm font-medium text-slate-700">
                  No work experience added yet
                </p>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  Add internships, part-time jobs, or full-time positions.
                </p>
                <button
                  type="button"
                  onClick={addExperience}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add First Role</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {data.experience.map((exp, idx) => (
                  <div key={exp.id} className={idx === 0 ? 'pb-6' : 'py-6'}>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="text-xs font-medium text-slate-500 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}. {exp.role || 'Untitled Role'}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...data,
                              experience: moveItem(data.experience, idx, -1),
                            })
                          }
                          disabled={idx === 0}
                          aria-label="Move experience up"
                          className="p-1.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded transition-colors"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...data,
                              experience: moveItem(data.experience, idx, 1),
                            })
                          }
                          disabled={idx === data.experience.length - 1}
                          aria-label="Move experience down"
                          className="p-1.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded transition-colors"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeExperience(exp.id)}
                          aria-label="Delete experience"
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className={LABEL_CLASS}>Job Title</label>
                        <input
                          type="text"
                          value={exp.role}
                          onChange={(e) =>
                            updateExperience(exp.id, { role: e.target.value })
                          }
                          placeholder="e.g. Frontend Engineer"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Company / Organization</label>
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) =>
                            updateExperience(exp.id, { company: e.target.value })
                          }
                          placeholder="e.g. Kaveri FinTech"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Location</label>
                        <input
                          type="text"
                          value={exp.location}
                          onChange={(e) =>
                            updateExperience(exp.id, { location: e.target.value })
                          }
                          placeholder="e.g. Mumbai / Remote"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className={LABEL_CLASS}>Start Date</label>
                          <input
                            type="text"
                            value={exp.startDate}
                            onChange={(e) =>
                              updateExperience(exp.id, { startDate: e.target.value })
                            }
                            placeholder="Jan 2023"
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div>
                          <label className={LABEL_CLASS}>End Date</label>
                          <input
                            type="text"
                            value={exp.current ? 'Present' : exp.endDate}
                            disabled={exp.current}
                            onChange={(e) =>
                              updateExperience(exp.id, { endDate: e.target.value })
                            }
                            placeholder="Dec 2025"
                            className={`${INPUT_CLASS} disabled:bg-slate-50 disabled:text-slate-400`}
                          />
                        </div>
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 mt-3 text-xs text-slate-600 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={exp.current}
                        onChange={(e) =>
                          updateExperience(exp.id, {
                            current: e.target.checked,
                            endDate: e.target.checked ? 'Present' : '',
                          })
                        }
                        className="rounded border-slate-300 text-[#1E3A5F]"
                      />
                      <span>I currently work here</span>
                    </label>

                    <div className="mt-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-slate-600">
                          Key Achievements & Bullet Points
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            updateExperience(exp.id, {
                              highlights: [...exp.highlights, ''],
                            })
                          }
                          className="text-xs font-medium text-[#1E3A5F] hover:underline"
                        >
                          + Add Bullet
                        </button>
                      </div>

                      {exp.highlights.map((bullet, bIdx) => (
                        <div key={bIdx} className="flex items-start gap-2">
                          <textarea
                            rows={2}
                            value={bullet}
                            onChange={(e) => {
                              const nextBullets = [...exp.highlights];
                              nextBullets[bIdx] = e.target.value;
                              updateExperience(exp.id, { highlights: nextBullets });
                            }}
                            placeholder="Start with an action verb and include measurable results (e.g. Reduced checkout time by 28%)."
                            className={`${INPUT_CLASS} flex-1 resize-y`}
                          />
                          {exp.highlights.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const nextBullets = exp.highlights.filter(
                                  (_, i) => i !== bIdx
                                );
                                updateExperience(exp.id, { highlights: nextBullets });
                              }}
                              aria-label="Remove bullet point"
                              className="p-2 text-slate-400 hover:text-red-600 transition-colors shrink-0"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === 'education' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Education
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  List degrees, diplomas, or school qualifications with graduation years and CGPA / percentage.
                </p>
              </div>
              <button
                type="button"
                onClick={addEducation}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Education</span>
              </button>
            </div>

            {data.education.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-slate-200 rounded-lg">
                <p className="text-sm font-medium text-slate-700">
                  No education entries yet
                </p>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  Add your college degree or highest qualification.
                </p>
                <button
                  type="button"
                  onClick={addEducation}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add First Entry</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {data.education.map((edu, idx) => (
                  <div key={edu.id} className={idx === 0 ? 'pb-6' : 'py-6'}>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="text-xs font-medium text-slate-500 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}. {edu.degree || 'Untitled Degree'}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeEducation(edu.id)}
                        aria-label="Delete education entry"
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="sm:col-span-2">
                        <label className={LABEL_CLASS}>Degree / Qualification</label>
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) =>
                            updateEducation(edu.id, { degree: e.target.value })
                          }
                          placeholder="e.g. B.Tech in Computer Science"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>University / School</label>
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) =>
                            updateEducation(edu.id, { institution: e.target.value })
                          }
                          placeholder="e.g. University of Delhi"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Location</label>
                        <input
                          type="text"
                          value={edu.location}
                          onChange={(e) =>
                            updateEducation(edu.id, { location: e.target.value })
                          }
                          placeholder="e.g. New Delhi, India"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className={LABEL_CLASS}>Start Year</label>
                          <input
                            type="text"
                            value={edu.startDate}
                            onChange={(e) =>
                              updateEducation(edu.id, { startDate: e.target.value })
                            }
                            placeholder="2020"
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div>
                          <label className={LABEL_CLASS}>End Year</label>
                          <input
                            type="text"
                            value={edu.endDate}
                            onChange={(e) =>
                              updateEducation(edu.id, { endDate: e.target.value })
                            }
                            placeholder="2024"
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Grade / CGPA / Percentage</label>
                        <input
                          type="text"
                          value={edu.score}
                          onChange={(e) =>
                            updateEducation(edu.id, { score: e.target.value })
                          }
                          placeholder="e.g. CGPA 8.6 / 10 or 92%"
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === 'skills' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Skills & Tools
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Group skills by category and separate items with commas for clean ATS parsing.
                </p>
              </div>
              <button
                type="button"
                onClick={addSkillGroup}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Group</span>
              </button>
            </div>

            {data.skills.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-slate-200 rounded-lg">
                <p className="text-sm font-medium text-slate-700">No skill groups yet</p>
                <button
                  type="button"
                  onClick={addSkillGroup}
                  className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Skill Category</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {data.skills.map((grp, idx) => (
                  <div key={grp.id} className={idx === 0 ? 'pb-5' : 'py-5'}>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-medium text-slate-500 tabular-nums">
                        Group {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeSkillGroup(grp.id)}
                        aria-label="Delete skill group"
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <label className={LABEL_CLASS}>Category Label</label>
                        <input
                          type="text"
                          value={grp.category}
                          onChange={(e) =>
                            updateSkillGroup(grp.id, { category: e.target.value })
                          }
                          placeholder="e.g. Programming Languages"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Skills (comma-separated)</label>
                        <textarea
                          rows={2}
                          value={grp.items}
                          onChange={(e) =>
                            updateSkillGroup(grp.id, { items: e.target.value })
                          }
                          placeholder="e.g. React, TypeScript, Node.js, SQL, Git"
                          className={`${INPUT_CLASS} resize-y`}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === 'projects' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Projects
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Highlight personal builds, academic capstones, or client deliverables.
                </p>
              </div>
              <button
                type="button"
                onClick={addProject}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Project</span>
              </button>
            </div>

            {data.projects.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-slate-200 rounded-lg">
                <p className="text-sm font-medium text-slate-700">No projects added yet</p>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  Especially valuable for freshers, engineers, and designers.
                </p>
                <button
                  type="button"
                  onClick={addProject}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add First Project</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {data.projects.map((proj, idx) => (
                  <div key={proj.id} className={idx === 0 ? 'pb-6' : 'py-6'}>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="text-xs font-medium text-slate-500 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}. {proj.name || 'Untitled Project'}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeProject(proj.id)}
                        aria-label="Delete project"
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className={LABEL_CLASS}>Project Name</label>
                        <input
                          type="text"
                          value={proj.name}
                          onChange={(e) =>
                            updateProject(proj.id, { name: e.target.value })
                          }
                          placeholder="e.g. KhataFlow Ledger"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Your Role</label>
                        <input
                          type="text"
                          value={proj.role}
                          onChange={(e) =>
                            updateProject(proj.id, { role: e.target.value })
                          }
                          placeholder="e.g. Solo Developer"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Link (optional)</label>
                        <input
                          type="text"
                          value={proj.link}
                          onChange={(e) =>
                            updateProject(proj.id, { link: e.target.value })
                          }
                          placeholder="github.com/username/project"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Year / Date</label>
                        <input
                          type="text"
                          value={proj.date}
                          onChange={(e) =>
                            updateProject(proj.id, { date: e.target.value })
                          }
                          placeholder="2025"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={LABEL_CLASS}>Description & Outcome</label>
                        <textarea
                          rows={3}
                          value={proj.description}
                          onChange={(e) =>
                            updateProject(proj.id, { description: e.target.value })
                          }
                          placeholder="Explain what you built, tools used, and measurable result."
                          className={`${INPUT_CLASS} resize-y`}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === 'more' && (
          <div className="space-y-8">
            {/* Certifications */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Certifications
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Courses, licenses, or verified credentials.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addCertification}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Certificate</span>
                </button>
              </div>

              {data.certifications.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 border-y border-slate-100">
                  No certifications added. Leave empty to omit this section from your PDF.
                </p>
              ) : (
                <div className="space-y-4">
                  {data.certifications.map((cert) => (
                    <div
                      key={cert.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end pb-4 border-b border-slate-100"
                    >
                      <div className="sm:col-span-6">
                        <label className={LABEL_CLASS}>Certificate Title</label>
                        <input
                          type="text"
                          value={cert.title}
                          onChange={(e) =>
                            updateCertification(cert.id, { title: e.target.value })
                          }
                          placeholder="e.g. AWS Developer Associate"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className={LABEL_CLASS}>Issuer</label>
                        <input
                          type="text"
                          value={cert.issuer}
                          onChange={(e) =>
                            updateCertification(cert.id, { issuer: e.target.value })
                          }
                          placeholder="Coursera / AWS"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={LABEL_CLASS}>Year</label>
                        <input
                          type="text"
                          value={cert.year}
                          onChange={(e) =>
                            updateCertification(cert.id, { year: e.target.value })
                          }
                          placeholder="2025"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => removeCertification(cert.id)}
                          aria-label="Remove certificate"
                          className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Languages */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Languages
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Spoken or written languages and fluency level.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addLanguage}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Language</span>
                </button>
              </div>

              {data.languages.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 border-y border-slate-100">
                  No languages added. Leave empty to omit this section from your PDF.
                </p>
              ) : (
                <div className="space-y-3">
                  {data.languages.map((lang) => (
                    <div
                      key={lang.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                    >
                      <div className="sm:col-span-5">
                        <label className={LABEL_CLASS}>Language</label>
                        <input
                          type="text"
                          value={lang.name}
                          onChange={(e) =>
                            updateLanguage(lang.id, { name: e.target.value })
                          }
                          placeholder="e.g. English"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <label className={LABEL_CLASS}>Proficiency</label>
                        <input
                          type="text"
                          value={lang.proficiency}
                          onChange={(e) =>
                            updateLanguage(lang.id, { proficiency: e.target.value })
                          }
                          placeholder="e.g. Native, Fluent, Conversational"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => removeLanguage(lang.id)}
                          aria-label="Remove language"
                          className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useRef, useState } from 'react';
import { Copy, Download, FilePlus, Trash2, Upload } from 'lucide-react';
import { ResumeData, ResumeDraft } from '../types/resume';

interface DraftsViewProps {
  drafts: ResumeDraft[];
  activeDraftId: string;
  onSelectDraft: (id: string) => void;
  onCreateBlank: () => void;
  onCreateFromPreset: (preset: 'experienced' | 'fresher') => void;
  onDuplicateDraft: (id: string) => void;
  onDeleteDraft: (id: string) => void;
  onImportJson: (title: string, data: ResumeData) => void;
}

function formatUpdatedAt(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Saved';
  }
}

export function DraftsView({
  drafts,
  activeDraftId,
  onSelectDraft,
  onCreateBlank,
  onCreateFromPreset,
  onDuplicateDraft,
  onDeleteDraft,
  onImportJson,
}: DraftsViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');

  const handleExportJson = (draft: ResumeDraft) => {
    const payload = JSON.stringify(
      {
        title: draft.title,
        exportedAt: new Date().toISOString(),
        data: draft.data,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName =
      draft.title.replace(/[^a-zA-Z0-9\s_-]/g, '').trim().replace(/\s+/g, '_') ||
      'resume_backup';
    a.href = url;
    a.download = `${safeName}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    setImportSuccess('');

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const resumeData: ResumeData | undefined = parsed?.data?.personal
        ? parsed.data
        : parsed?.personal
          ? parsed
          : undefined;

      if (!resumeData || !resumeData.personal) {
        throw new Error('Invalid format');
      }

      const normalized: ResumeData = {
        personal: {
          fullName: String(resumeData.personal.fullName || ''),
          jobTitle: String(resumeData.personal.jobTitle || ''),
          email: String(resumeData.personal.email || ''),
          phone: String(resumeData.personal.phone || ''),
          location: String(resumeData.personal.location || ''),
          website: String(resumeData.personal.website || ''),
          linkedin: String(resumeData.personal.linkedin || ''),
          summary: String(resumeData.personal.summary || ''),
          photoDataUrl: String(resumeData.personal.photoDataUrl || ''),
        },
        experience: Array.isArray(resumeData.experience) ? resumeData.experience : [],
        education: Array.isArray(resumeData.education) ? resumeData.education : [],
        skills: Array.isArray(resumeData.skills) ? resumeData.skills : [],
        projects: Array.isArray(resumeData.projects) ? resumeData.projects : [],
        certifications: Array.isArray(resumeData.certifications)
          ? resumeData.certifications
          : [],
        languages: Array.isArray(resumeData.languages) ? resumeData.languages : [],
        styling: {
          template:
            resumeData.styling?.template === 'modern' ||
            resumeData.styling?.template === 'minimal'
              ? resumeData.styling.template
              : 'classic',
          accentColor: resumeData.styling?.accentColor || '#1E3A5F',
          density:
            resumeData.styling?.density === 'compact' ? 'compact' : 'comfortable',
          showPhoto: Boolean(resumeData.styling?.showPhoto),
        },
      };

      const title =
        String(parsed?.title || normalized.personal.fullName || file.name.replace(/\.json$/i, ''))
          .trim() || 'Imported Resume';
      onImportJson(title, normalized);
      setImportSuccess(`Imported "${title}" successfully.`);
    } catch {
      setImportError('Could not read that file. Please select a FolioDraft JSON backup.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white border-r border-slate-200 flex flex-col h-full">
      <div className="px-5 py-4 border-b border-slate-200">
        <h1 className="text-base font-semibold text-slate-900">
          Saved Drafts & Backups
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          All drafts stay privately in your browser storage with zero cloud fees.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-8">
        {/* Create / Starter Actions */}
        <section className="space-y-3">
          <h2 className="text-xs font-semibold text-slate-700">Create New</h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onCreateBlank}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <FilePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Blank Resume</span>
            </button>
            <button
              type="button"
              onClick={() => onCreateFromPreset('fresher')}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Fresher Sample
            </button>
            <button
              type="button"
              onClick={() => onCreateFromPreset('experienced')}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Experienced Sample
            </button>
          </div>
        </section>

        {/* Drafts list */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-slate-700">
              Your Drafts ({drafts.length})
            </h2>
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {drafts.map((draft) => {
              const isActive = draft.id === activeDraftId;
              const templateName =
                draft.data.styling.template === 'classic'
                  ? 'Classic Editorial'
                  : draft.data.styling.template === 'modern'
                    ? 'Modern Split'
                    : 'Executive Minimal';

              return (
                <div
                  key={draft.id}
                  className={`py-3.5 flex items-center justify-between gap-3 ${
                    isActive ? 'bg-[#F8FAFC] -mx-5 px-5' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectDraft(draft.id)}
                    className="text-left min-w-0 flex-1"
                  >
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {draft.title || 'Untitled Resume'}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums truncate">
                      {isActive ? 'Editing now · ' : ''}
                      {templateName} · Updated {formatUpdatedAt(draft.updatedAt)}
                    </p>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleExportJson(draft)}
                      title="Export JSON backup"
                      aria-label={`Export ${draft.title} as JSON`}
                      className="p-2 text-slate-400 hover:text-slate-700 rounded transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateDraft(draft.id)}
                      title="Duplicate draft"
                      aria-label={`Duplicate ${draft.title}`}
                      className="p-2 text-slate-400 hover:text-slate-700 rounded transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    {drafts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteDraft(draft.id)}
                        title="Delete draft"
                        aria-label={`Delete ${draft.title}`}
                        className="p-2 text-slate-400 hover:text-red-600 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* JSON Import */}
        <section className="space-y-2.5">
          <h2 className="text-xs font-semibold text-slate-700">
            Restore Backup File
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Move your resume between devices anytime by exporting a JSON backup above and importing it here.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Import JSON Backup</span>
          </button>
          {importError && <p className="text-xs text-red-600">{importError}</p>}
          {importSuccess && (
            <p className="text-xs text-emerald-700">{importSuccess}</p>
          )}
        </section>
      </div>
    </div>
  );
}

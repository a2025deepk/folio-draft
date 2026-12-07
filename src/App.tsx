import { useEffect, useRef, useState } from 'react';
import { Check, Printer, ZoomIn, ZoomOut } from 'lucide-react';
import {
  BLANK_RESUME,
  EXPERIENCED_PRESET,
  FRESHER_PRESET,
  createInitialDrafts,
  createUid,
} from './data/presets';
import {
  EditorSectionId,
  ResumeData,
  ResumeDraft,
  TemplateId,
  WorkspaceView,
} from './types/resume';
import { exportResumeToPdf } from './utils/pdfExport';
import { Header } from './components/Header';
import { EditorPanel } from './components/EditorPanel';
import { ResumePreview } from './components/ResumePreview';
import { TemplatesView } from './components/TemplatesView';
import { DraftsView } from './components/DraftsView';
import { AtsChecklistView } from './components/AtsChecklistView';

const STORAGE_KEY = 'foliodraft_resumes_v1';
const ACTIVE_KEY = 'foliodraft_active_id_v1';

function loadSavedDrafts(): ResumeDraft[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialDrafts();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.data?.personal) {
      return parsed;
    }
    return createInitialDrafts();
  } catch {
    return createInitialDrafts();
  }
}

export default function App() {
  const [drafts, setDrafts] = useState<ResumeDraft[]>(() => loadSavedDrafts());
  const [activeDraftId, setActiveDraftId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_KEY);
      if (saved) return saved;
    } catch {
      // ignore storage errors
    }
    return '';
  });

  const [activeView, setActiveView] = useState<WorkspaceView>('builder');
  const [activeSection, setActiveSection] = useState<EditorSectionId>('basics');
  const [mobilePane, setMobilePane] = useState<'edit' | 'preview'>('edit');
  const [zoomMode, setZoomMode] = useState<'fit' | number>('fit');
  const [fitScale, setFitScale] = useState<number>(0.75);
  const [isExporting, setIsExporting] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [lastSavedLabel, setLastSavedLabel] = useState('Saved locally');

  const previewStageRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const activeDraft =
    drafts.find((d) => d.id === activeDraftId) ?? drafts[0];

  useEffect(() => {
    if (activeDraft && activeDraft.id !== activeDraftId) {
      setActiveDraftId(activeDraft.id);
    }
  }, [activeDraft, activeDraftId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
      if (activeDraft?.id) {
        localStorage.setItem(ACTIVE_KEY, activeDraft.id);
      }
      const time = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      setLastSavedLabel(`Saved at ${time}`);
    } catch {
      setLastSavedLabel('Local storage full');
    }
  }, [drafts, activeDraft?.id]);

  // Measure preview stage width so A4 sheet fits cleanly with zero horizontal clipping
  useEffect(() => {
    const el = previewStageRef.current;
    if (!el) return;

    const updateFit = () => {
      const available = el.clientWidth - 48;
      if (available <= 0) return;
      const calculated = Math.min(1, Math.max(0.36, available / 794));
      setFitScale(Number(calculated.toFixed(3)));
    };

    updateFit();
    const observer = new ResizeObserver(updateFit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [mobilePane, activeView]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage('');
    }, 3400);
  };

  const updateActiveData = (nextData: ResumeData) => {
    const now = new Date().toISOString();
    setDrafts((prev) =>
      prev.map((d) =>
        d.id === activeDraft.id ? { ...d, data: nextData, updatedAt: now } : d
      )
    );
  };

  const updateActiveTitle = (title: string) => {
    const now = new Date().toISOString();
    setDrafts((prev) =>
      prev.map((d) =>
        d.id === activeDraft.id ? { ...d, title, updatedAt: now } : d
      )
    );
  };

  const handleClearActive = () => {
    updateActiveData({
      ...structuredClone(BLANK_RESUME),
      styling: { ...activeDraft.data.styling },
    });
    showToast('Cleared resume fields. Ready to start fresh.');
  };

  const handleDownloadPdf = () => {
    if (!activeDraft || isExporting) return;
    setIsExporting(true);
    try {
      const filename = exportResumeToPdf(activeDraft.data);
      showToast(`Downloaded ${filename}`);
    } catch {
      showToast('Could not generate PDF. Try Print -> Save as PDF instead.');
    } finally {
      window.setTimeout(() => setIsExporting(false), 250);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCreateBlank = () => {
    const id = createUid('draft');
    const draft: ResumeDraft = {
      id,
      title: 'Untitled Resume',
      updatedAt: new Date().toISOString(),
      data: structuredClone(BLANK_RESUME),
    };
    setDrafts((prev) => [draft, ...prev]);
    setActiveDraftId(id);
    setActiveView('builder');
    setActiveSection('basics');
    showToast('Created a new blank resume draft.');
  };

  const handleCreateFromPreset = (preset: 'experienced' | 'fresher') => {
    const id = createUid('draft');
    const source = preset === 'fresher' ? FRESHER_PRESET : EXPERIENCED_PRESET;
    const draft: ResumeDraft = {
      id,
      title:
        preset === 'fresher'
          ? 'Fresher Resume Draft'
          : 'Experienced Resume Draft',
      updatedAt: new Date().toISOString(),
      data: structuredClone(source),
    };
    setDrafts((prev) => [draft, ...prev]);
    setActiveDraftId(id);
    setActiveView('builder');
    showToast(`Loaded ${preset === 'fresher' ? 'Fresher' : 'Experienced'} sample.`);
  };

  const handleDuplicateDraft = (id: string) => {
    const target = drafts.find((d) => d.id === id);
    if (!target) return;
    const nextId = createUid('draft');
    const copy: ResumeDraft = {
      id: nextId,
      title: `${target.title} (Copy)`,
      updatedAt: new Date().toISOString(),
      data: structuredClone(target.data),
    };
    setDrafts((prev) => [copy, ...prev]);
    setActiveDraftId(nextId);
    showToast('Duplicated draft.');
  };

  const handleDeleteDraft = (id: string) => {
    if (drafts.length <= 1) return;
    setDrafts((prev) => prev.filter((d) => d.id !== id));
    showToast('Deleted draft.');
  };

  const handleImportJson = (title: string, data: ResumeData) => {
    const id = createUid('draft');
    const imported: ResumeDraft = {
      id,
      title,
      updatedAt: new Date().toISOString(),
      data,
    };
    setDrafts((prev) => [imported, ...prev]);
    setActiveDraftId(id);
    setActiveView('builder');
    showToast(`Imported "${title}".`);
  };

  const handleQuickTemplate = (template: TemplateId) => {
    updateActiveData({
      ...activeDraft.data,
      styling: { ...activeDraft.data.styling, template },
    });
  };

  const effectiveScale = zoomMode === 'fit' ? fitScale : zoomMode;
  const scaledHeight = Math.round(1123 * effectiveScale);
  const scaledWidth = Math.round(794 * effectiveScale);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F4F5F7]">
      <Header
        activeView={activeView}
        onSelectView={(view) => {
          setActiveView(view);
          setMobilePane('edit');
        }}
        onDownloadPdf={handleDownloadPdf}
        isExporting={isExporting}
      />

      {/* Mobile Edit / Preview toggle (compact, non-sticky to respect mobile cap) */}
      <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between gap-3 print:hidden">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setMobilePane('edit')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              mobilePane === 'edit'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            Edit Content
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('preview')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              mobilePane === 'preview'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            Preview A4
          </button>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-md whitespace-nowrap shrink-0"
        >
          <Printer className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Print</span>
        </button>
      </div>

      {/* Main Split Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto flex flex-col lg:flex-row lg:h-[calc(100vh-56px)] lg:overflow-hidden">
        {/* Left Control / Editor Column */}
        <section
          aria-label="Resume editor controls"
          className={`w-full lg:w-[540px] xl:w-[580px] shrink-0 lg:h-full lg:overflow-hidden print:hidden ${
            mobilePane === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          {activeView === 'builder' && (
            <EditorPanel
              data={activeDraft.data}
              activeSection={activeSection}
              onSelectSection={setActiveSection}
              onChange={updateActiveData}
              onClearAll={handleClearActive}
              draftTitle={activeDraft.title}
              onChangeDraftTitle={updateActiveTitle}
              lastSavedLabel={lastSavedLabel}
            />
          )}

          {activeView === 'templates' && (
            <TemplatesView
              data={activeDraft.data}
              onChange={updateActiveData}
              onContinueToEditor={() => setActiveView('builder')}
            />
          )}

          {activeView === 'drafts' && (
            <DraftsView
              drafts={drafts}
              activeDraftId={activeDraft.id}
              onSelectDraft={(id) => {
                setActiveDraftId(id);
                setActiveView('builder');
              }}
              onCreateBlank={handleCreateBlank}
              onCreateFromPreset={handleCreateFromPreset}
              onDuplicateDraft={handleDuplicateDraft}
              onDeleteDraft={handleDeleteDraft}
              onImportJson={handleImportJson}
            />
          )}

          {activeView === 'checklist' && (
            <AtsChecklistView
              data={activeDraft.data}
              onJumpToSection={(section) => {
                setActiveSection(section);
                setActiveView('builder');
              }}
            />
          )}
        </section>

        {/* Right Live A4 Preview Stage */}
        <section
          aria-label="Live A4 resume preview"
          className={`flex-1 flex flex-col min-w-0 lg:h-full bg-[#EEF0F4] ${
            mobilePane === 'edit' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Preview Studio Toolbar */}
          <div className="px-5 py-3 bg-[#F8F9FB] border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
              {(
                [
                  { id: 'classic', label: 'Classic' },
                  { id: 'modern', label: 'Modern' },
                  { id: 'minimal', label: 'Minimal' },
                ] as { id: TemplateId; label: string }[]
              ).map((tpl) => {
                const active = activeDraft.data.styling.template === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleQuickTemplate(tpl.id)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tpl.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-md px-1 py-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setZoomMode(
                      Math.max(0.5, Number((effectiveScale - 0.1).toFixed(2)))
                    )
                  }
                  aria-label="Zoom out preview"
                  className="p-1 text-slate-500 hover:text-slate-900 transition-colors"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomMode('fit')}
                  className="px-2 py-0.5 text-xs font-mono text-slate-700 hover:text-slate-900 tabular-nums whitespace-nowrap shrink-0"
                  title="Reset zoom to fit width"
                >
                  {Math.round(effectiveScale * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setZoomMode(
                      Math.min(1.15, Number((effectiveScale + 0.1).toFixed(2)))
                    )
                  }
                  aria-label="Zoom in preview"
                  className="p-1 text-slate-500 hover:text-slate-900 transition-colors"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Print</span>
              </button>
            </div>
          </div>

          {/* Scrollable Paper Canvas */}
          <div
            ref={previewStageRef}
            className="flex-1 overflow-auto p-6 flex justify-center items-start"
          >
            <div
              style={{
                width: `${scaledWidth}px`,
                minHeight: `${scaledHeight}px`,
              }}
              className="relative shrink-0"
            >
              <div
                style={{
                  transform: `scale(${effectiveScale})`,
                  transformOrigin: 'top left',
                }}
                className="w-[794px]"
              >
                <ResumePreview data={activeDraft.data} />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Subtle Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white text-xs font-medium rounded-lg shadow-lg print:hidden"
        >
          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

import { Check } from 'lucide-react';
import { ACCENT_SWATCHES, TEMPLATE_OPTIONS } from '../data/presets';
import { DensityOption, ResumeData, TemplateId } from '../types/resume';

interface TemplatesViewProps {
  data: ResumeData;
  onChange: (next: ResumeData) => void;
  onContinueToEditor: () => void;
}

function TemplateSchematic({
  template,
  accent,
}: {
  template: TemplateId;
  accent: string;
}) {
  if (template === 'modern') {
    return (
      <svg
        viewBox="0 0 120 160"
        className="w-full h-full bg-white"
        aria-hidden="true"
      >
        <rect x="10" y="12" width="52" height="6" rx="1" fill="#0F172A" />
        <rect x="10" y="21" width="34" height="3" rx="1" fill={accent} />
        <rect x="10" y="27" width="66" height="2" rx="1" fill="#CBD5E1" />
        <rect x="10" y="34" width="100" height="1.5" fill={accent} />
        {/* Left main column */}
        <rect x="10" y="42" width="24" height="2.5" fill={accent} />
        <rect x="10" y="48" width="58" height="2" fill="#94A3B8" />
        <rect x="10" y="53" width="54" height="2" fill="#CBD5E1" />
        <rect x="10" y="64" width="28" height="2.5" fill={accent} />
        <rect x="10" y="70" width="44" height="2.5" fill="#334155" />
        <rect x="10" y="76" width="58" height="2" fill="#CBD5E1" />
        <rect x="10" y="81" width="52" height="2" fill="#CBD5E1" />
        <rect x="10" y="92" width="40" height="2.5" fill="#334155" />
        <rect x="10" y="98" width="56" height="2" fill="#CBD5E1" />
        <rect x="10" y="103" width="50" height="2" fill="#CBD5E1" />
        {/* Vertical divider */}
        <rect x="74" y="42" width="0.8" height="104" fill="#E2E8F0" />
        {/* Right sidebar */}
        <rect x="79" y="42" width="20" height="2.5" fill={accent} />
        <rect x="79" y="48" width="30" height="2" fill="#CBD5E1" />
        <rect x="79" y="53" width="26" height="2" fill="#CBD5E1" />
        <rect x="79" y="64" width="22" height="2.5" fill={accent} />
        <rect x="79" y="70" width="30" height="2" fill="#334155" />
        <rect x="79" y="75" width="25" height="2" fill="#CBD5E1" />
        <rect x="79" y="88" width="24" height="2.5" fill={accent} />
        <rect x="79" y="94" width="28" height="2" fill="#CBD5E1" />
      </svg>
    );
  }

  if (template === 'minimal') {
    return (
      <svg
        viewBox="0 0 120 160"
        className="w-full h-full bg-white"
        aria-hidden="true"
      >
        <rect x="12" y="14" width="56" height="6" rx="1" fill="#0F172A" />
        <rect x="12" y="23" width="36" height="3" rx="1" fill={accent} />
        <rect x="12" y="30" width="84" height="2" rx="1" fill="#CBD5E1" />
        {/* Sections */}
        <rect x="12" y="42" width="30" height="2.5" fill={accent} />
        <rect x="12" y="47" width="96" height="0.8" fill="#E2E8F0" />
        <rect x="12" y="52" width="94" height="2" fill="#94A3B8" />
        <rect x="12" y="57" width="84" height="2" fill="#CBD5E1" />

        <rect x="12" y="69" width="32" height="2.5" fill={accent} />
        <rect x="12" y="74" width="96" height="0.8" fill="#E2E8F0" />
        <rect x="12" y="79" width="52" height="2.5" fill="#334155" />
        <rect x="86" y="79" width="22" height="2" fill="#94A3B8" />
        <rect x="12" y="85" width="92" height="2" fill="#CBD5E1" />
        <rect x="12" y="90" width="86" height="2" fill="#CBD5E1" />

        <rect x="12" y="104" width="26" height="2.5" fill={accent} />
        <rect x="12" y="109" width="96" height="0.8" fill="#E2E8F0" />
        <rect x="12" y="114" width="60" height="2.5" fill="#334155" />
        <rect x="12" y="120" width="82" height="2" fill="#CBD5E1" />
      </svg>
    );
  }

  // Classic Editorial
  return (
    <svg
      viewBox="0 0 120 160"
      className="w-full h-full bg-white"
      aria-hidden="true"
    >
      <rect x="34" y="14" width="52" height="6" rx="1" fill="#0F172A" />
      <rect x="42" y="23" width="36" height="2.5" rx="1" fill={accent} />
      <rect x="24" y="29" width="72" height="2" rx="1" fill="#CBD5E1" />
      <rect x="12" y="36" width="96" height="1.2" fill={accent} />

      <rect x="12" y="45" width="36" height="2.5" fill={accent} />
      <rect x="12" y="50" width="96" height="0.8" fill={accent} opacity="0.5" />
      <rect x="12" y="55" width="94" height="2" fill="#94A3B8" />
      <rect x="12" y="60" width="88" height="2" fill="#CBD5E1" />

      <rect x="12" y="72" width="34" height="2.5" fill={accent} />
      <rect x="12" y="77" width="96" height="0.8" fill={accent} opacity="0.5" />
      <rect x="12" y="82" width="48" height="2.5" fill="#334155" />
      <rect x="86" y="82" width="22" height="2" fill="#94A3B8" />
      <rect x="12" y="88" width="92" height="2" fill="#CBD5E1" />
      <rect x="12" y="93" width="86" height="2" fill="#CBD5E1" />

      <rect x="12" y="107" width="28" height="2.5" fill={accent} />
      <rect x="12" y="112" width="96" height="0.8" fill={accent} opacity="0.5" />
      <rect x="12" y="117" width="56" height="2.5" fill="#334155" />
      <rect x="12" y="123" width="80" height="2" fill="#CBD5E1" />
    </svg>
  );
}

export function TemplatesView({
  data,
  onChange,
  onContinueToEditor,
}: TemplatesViewProps) {
  const setTemplate = (template: TemplateId) => {
    onChange({
      ...data,
      styling: { ...data.styling, template },
    });
  };

  const setAccent = (accentColor: string) => {
    onChange({
      ...data,
      styling: { ...data.styling, accentColor },
    });
  };

  const setDensity = (density: DensityOption) => {
    onChange({
      ...data,
      styling: { ...data.styling, density },
    });
  };

  return (
    <div className="bg-white border-r border-slate-200 flex flex-col h-full">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-base font-semibold text-slate-900">
            Templates & Typography
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Every template exports as crisp, selectable-text A4 PDF.
          </p>
        </div>
        <button
          type="button"
          onClick={onContinueToEditor}
          className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          Back to Editor
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-8">
        {/* Template Selector */}
        <section className="space-y-3">
          <h2 className="text-xs font-semibold text-slate-700">
            Layout Structure
          </h2>
          <div className="space-y-3">
            {TEMPLATE_OPTIONS.map((tpl) => {
              const selected = data.styling.template === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setTemplate(tpl.id)}
                  className={`w-full text-left p-3.5 rounded-lg border transition-colors flex items-start gap-4 ${
                    selected
                      ? 'border-[#1E3A5F] bg-[#F8FAFC]'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="w-16 h-22 rounded border border-slate-200 overflow-hidden shrink-0">
                    <TemplateSchematic
                      template={tpl.id}
                      accent={data.styling.accentColor}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {tpl.name}
                      </span>
                      {selected && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A5F]">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {tpl.subtitle}
                    </p>
                    <p className="text-xs text-slate-400 mt-2">
                      Best for: {tpl.bestFor}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Accent Color */}
        <section className="pt-6 border-t border-slate-200 space-y-3">
          <div>
            <h2 className="text-xs font-semibold text-slate-700">
              Document Accent Ink
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Applied subtly to headings, dividers, and job headlines.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {ACCENT_SWATCHES.map((swatch) => {
              const active = data.styling.accentColor === swatch.hex;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() => setAccent(swatch.hex)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-md border text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#1E3A5F] bg-[#F8FAFC] text-slate-900'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-sm shrink-0 border border-black/10"
                    style={{ backgroundColor: swatch.hex }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{swatch.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Spacing Density */}
        <section className="pt-6 border-t border-slate-200 space-y-3">
          <div>
            <h2 className="text-xs font-semibold text-slate-700">
              Page Density
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Switch to Compact if you want to fit more roles onto a single A4 page.
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setDensity('comfortable')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                data.styling.density === 'comfortable'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Comfortable
            </button>
            <button
              type="button"
              onClick={() => setDensity('compact')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                data.styling.density === 'compact'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Compact (1-Page Fit)
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

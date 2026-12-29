
import React from 'react';
import { TEMPLATES } from '../utils/templates';

interface Props {
  activeTemplateId: string;
  onSelect: (templateId: string) => void;
}

export function ResumeTemplates({
  activeTemplateId,
  onSelect,
}: Props) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {TEMPLATES.map((t) => {
        const active = activeTemplateId === t.id;

        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onSelect(t.id)}
            aria-pressed={active}
            className={`text-left rounded-xl border-2 p-3 transition ${
              active
                ? 'border-indigo-600 bg-indigo-50'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div
              className="h-16 rounded-md mb-2"
              style={{ background: t.accent + '22' }}
            >
              <div
                className="h-2 w-8 rounded-full mt-2 ml-2"
                style={{ background: t.accent }}
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">
                {t.name}
              </span>

              {active && (
                <span className="text-[9px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded-full">
                  SELECTED
                </span>
              )}
            </div>

            <p className="text-[10.5px] text-slate-500 mt-1 leading-snug">
              {t.description}
            </p>
          </button>
        );
      })}
    </div>
  );
}

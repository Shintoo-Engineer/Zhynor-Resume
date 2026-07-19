import React from 'react';
import { TEMPLATES } from '../utils/templates';
import { Lock } from 'lucide-react';

interface Props {
  activeTemplateId: string;
  isPremium: boolean;
  onSelect: (templateId: string) => void;
  onLockedSelect: () => void;
}

export function ResumeTemplates({ activeTemplateId, isPremium, onSelect, onLockedSelect }: Props) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {TEMPLATES.map((t) => {
        const locked = t.isPremium && !isPremium;
        const active = activeTemplateId === t.id;
        return (
          <button
            key={t.id}
            onClick={() => (locked ? onLockedSelect() : onSelect(t.id))}
            className={`text-left rounded-xl border-2 p-3 transition relative ${
              active ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            {locked && (
              <div className="absolute top-2 right-2 bg-white/90 rounded-full p-1">
                <Lock size={11} className="text-slate-400" />
              </div>
            )}
            <div className="h-16 rounded-md mb-2" style={{ background: t.accent + '22' }}>
              <div className="h-2 w-8 rounded-full mt-2 ml-2" style={{ background: t.accent }} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">{t.name}</span>
              {t.isPremium && <span className="text-[9px] bg-amber-100 text-amber-700 px-1.5 rounded-full">PRO</span>}
            </div>
            <p className="text-[10.5px] text-slate-500 mt-1 leading-snug">{t.description}</p>
          </button>
        );
      })}
    </div>
  );
}

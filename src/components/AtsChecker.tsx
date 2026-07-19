import React, { useMemo, useState } from 'react';
import { ResumeData, JobMatchResult } from '../types';
import { scoreResume, matchJobDescription } from '../utils/atsScoring';
import { CheckCircle2, AlertTriangle, XCircle, Target } from 'lucide-react';

interface Props {
  resume: ResumeData;
}

const STATUS_ICON = {
  pass: <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />,
  warning: <AlertTriangle size={14} className="text-amber-500 shrink-0" />,
  fail: <XCircle size={14} className="text-red-500 shrink-0" />,
};

function ScoreRing({ score }: { score: number }) {
  const color = score >= 80 ? '#059669' : score >= 55 ? '#D97706' : '#DC2626';
  const circumference = 2 * Math.PI * 34;
  const offset = circumference - (score / 100) * circumference;
  return (
    <svg width="88" height="88" viewBox="0 0 88 88">
      <circle cx="44" cy="44" r="34" fill="none" stroke="#E2E8F0" strokeWidth="8" />
      <circle
        cx="44"
        cy="44"
        r="34"
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 44 44)"
      />
      <text x="44" y="49" textAnchor="middle" fontSize="20" fontWeight="700" fill="#1E293B">
        {score}
      </text>
    </svg>
  );
}

export function AtsChecker({ resume }: Props) {
  const result = useMemo(() => scoreResume(resume), [resume]);
  const [jd, setJd] = useState('');
  const [match, setMatch] = useState<JobMatchResult | null>(null);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4">
        <ScoreRing score={result.score} />
        <div>
          <div className="text-sm font-semibold text-slate-900">ATS Score</div>
          <p className="text-[11.5px] text-slate-500 mt-0.5">
            {result.score >= 80
              ? 'Strong — well structured for automated parsers.'
              : result.score >= 55
              ? 'Decent — a few fixes will help it parse cleanly.'
              : 'Needs work — see the checklist below.'}
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="text-xs font-semibold text-slate-700 mb-2">Review checklist</div>
        <div className="space-y-2">
          {result.reviewPoints.map((r) => (
            <div key={r.category} className="flex items-start gap-2 text-[12px] text-slate-700">
              {STATUS_ICON[r.status]}
              <div>
                <span className="font-medium">{r.category}:</span> {r.message}
              </div>
            </div>
          ))}
        </div>
      </div>

      {(result.missingSections.length > 0 || result.suggestedKeywords.length > 0) && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          {result.missingSections.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-slate-700 mb-1.5">Missing sections</div>
              <div className="flex flex-wrap gap-1.5">
                {result.missingSections.map((s) => (
                  <span key={s} className="text-[10.5px] bg-red-50 text-red-600 px-2 py-0.5 rounded-full">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
          {result.suggestedKeywords.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-slate-700 mb-1.5">Suggested keywords</div>
              <div className="flex flex-wrap gap-1.5">
                {result.suggestedKeywords.map((s) => (
                  <span key={s} className="text-[10.5px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full capitalize">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
          <Target size={13} /> Match a job description
        </div>
        <textarea
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          placeholder="Paste a job description here..."
          rows={4}
          className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          onClick={() => setMatch(matchJobDescription(resume, jd))}
          disabled={!jd.trim()}
          className="mt-2 w-full text-sm font-medium bg-slate-900 text-white rounded-lg py-2 disabled:opacity-30"
        >
          Check match
        </button>

        {match && (
          <div className="mt-3 space-y-2">
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold text-indigo-700">{match.matchPercentage}%</div>
              <p className="text-[11.5px] text-slate-500">{match.feedback}</p>
            </div>
            {match.missingTechnologies.length > 0 && (
              <div>
                <div className="text-[11px] font-semibold text-slate-600">Missing technologies</div>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {match.missingTechnologies.map((k) => (
                    <span key={k} className="text-[10.5px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {match.missingKeywords.length > 0 && (
              <div>
                <div className="text-[11px] font-semibold text-slate-600">Other missing keywords</div>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {match.missingKeywords.map((k) => (
                    <span key={k} className="text-[10.5px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

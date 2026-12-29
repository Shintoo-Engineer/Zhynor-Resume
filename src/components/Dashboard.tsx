
import React, { useRef, useState } from 'react';
import { UserProfile, ResumeData, PersonalInfo } from '../types';
import {
  FileText,
  Plus,
  Upload,
  Copy,
  Trash2,
  LogOut,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { ResumeBuilderForm } from './ResumeBuilderForm';
import {
  extractTextFromResumeFile,
  parseResumeText,
  ImportedResumeData
} from '../utils/resumeImport';

interface Props {
  user: UserProfile;
  resumes: ResumeData[];
  onSelectResume: (id: string) => void;
  onCreateResume: (
    title: string,
    templateId: string,
    personalInfo: PersonalInfo
  ) => void;
  onImportResume: (importedData: ImportedResumeData) => void;
  onDeleteResume: (id: string) => void;
  onDuplicateResume: (r: ResumeData) => void;
  onSignOut: () => void;
}

export function Dashboard({
  user,
  resumes,
  onSelectResume,
  onCreateResume,
  onImportResume,
  onDeleteResume,
  onDuplicateResume,
  onSignOut,
}: Props) {
  const [showBuilder, setShowBuilder] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setImporting(true);
    setImportError('');
    setImportSuccess('');

    try {
      const text = await extractTextFromResumeFile(file);
      const parsed = parseResumeText(text);

      onImportResume(parsed);
      setImportSuccess('Resume imported successfully!');
    } catch (err: any) {
      setImportError(err.message || 'Could not read that file.');
    } finally {
      setImporting(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50">

      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-700 flex items-center justify-center">
            <FileText size={18} className="text-white" />
          </div>

          <span className="font-bold text-slate-900">
            Zhynor Resume
          </span>

          <span className="hidden sm:inline text-[10px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full">
            FREE
          </span>
        </div>

        <div className="flex items-center gap-3">

          <div className="flex items-center gap-2">
            {user.photoURL && (
              <img
                src={user.photoURL}
                alt="Profile"
                className="w-7 h-7 rounded-full"
              />
            )}

            <span className="text-sm text-slate-700 hidden sm:inline">
              {user.name}
            </span>
          </div>

          <button
            onClick={onSignOut}
            className="text-slate-400 hover:text-slate-700"
            title="Sign out"
          >
            <LogOut size={18} />
          </button>

        </div>
      </header>

      {/* Main */}
      <main className="max-w-5xl mx-auto px-6 py-8">

        <div className="flex items-center justify-between mb-6">

          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Your resumes
            </h1>

            <p className="text-sm text-slate-500 mt-0.5">
              Create, customize and download your resumes for free.
            </p>

            <p className="text-xs text-emerald-700 mt-1 flex items-center gap-1">
              <CheckCircle2 size={13} />
              No subscriptions. No download credits.
            </p>
          </div>

          <div className="flex gap-2">

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx"
              className="hidden"
              onChange={handleFileChange}
            />

            <button
              onClick={handleImportClick}
              disabled={importing}
              className="flex items-center gap-1.5 text-sm font-medium border border-slate-300 text-slate-700 px-3.5 py-2 rounded-lg hover:bg-slate-100 transition disabled:opacity-50"
            >
              {importing ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Upload size={15} />
              )}

              Import
            </button>

            <button
              onClick={() => setShowBuilder(true)}
              className="flex items-center gap-1.5 text-sm font-medium bg-indigo-700 text-white px-3.5 py-2 rounded-lg hover:bg-indigo-800 transition"
            >
              <Plus size={15} />
              New Resume
            </button>

          </div>
        </div>

        {/* Messages */}

        {importError && (
          <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {importError}
          </div>
        )}

        {importSuccess && (
          <div className="mb-4 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
            {importSuccess}
          </div>
        )}

        {/* Empty State */}

        {resumes.length === 0 ? (

          <div className="text-center py-20 border-2 border-dashed border-slate-200 rounded-2xl">

            <FileText size={36} className="mx-auto text-slate-300" />

            <p className="text-slate-500 mt-3 text-sm">
              No resumes yet — create your first one.
            </p>

            <button
              onClick={() => setShowBuilder(true)}
              className="mt-4 text-sm font-medium bg-indigo-700 text-white px-4 py-2 rounded-lg hover:bg-indigo-800 transition"
            >
              Build a resume
            </button>

          </div>

        ) : (

          /* Resume Cards */

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

            {resumes.map((r) => (

              <div
                key={r.id}
                className="bg-white border border-slate-200 rounded-xl p-4 hover:shadow-md transition group"
              >

                <button
                  onClick={() => onSelectResume(r.id)}
                  className="text-left w-full"
                >

                  <div className="h-28 bg-slate-50 rounded-lg border border-slate-100 mb-3 flex items-center justify-center">
                    <FileText size={28} className="text-slate-300" />
                  </div>

                  <div className="font-semibold text-sm text-slate-900 truncate">
                    {r.title}
                  </div>

                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Updated {new Date(r.updatedAt).toLocaleDateString()}
                  </div>

                </button>

                <div className="flex gap-2 mt-3 opacity-0 group-hover:opacity-100 transition">

                  <button
                    onClick={() => onDuplicateResume(r)}
                    className="flex-1 flex items-center justify-center gap-1 text-[11.5px] text-slate-600 border border-slate-200 rounded-md py-1.5 hover:bg-slate-50"
                  >
                    <Copy size={12} />
                    Duplicate
                  </button>

                  <button
                    onClick={() => {
                      if (
                        confirm(
                          `Delete "${r.title}"? This can't be undone.`
                        )
                      ) {
                        onDeleteResume(r.id);
                      }
                    }}
                    className="flex-1 flex items-center justify-center gap-1 text-[11.5px] text-red-600 border border-red-100 rounded-md py-1.5 hover:bg-red-50"
                  >
                    <Trash2 size={12} />
                    Delete
                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

      </main>

      {/* New Resume Builder */}

      {showBuilder && (
        <ResumeBuilderForm
          defaultEmail={user.email}
          defaultName={user.name}
          onClose={() => setShowBuilder(false)}
          onCreate={(title, templateId, personalInfo) => {
            onCreateResume(title, templateId, personalInfo);
            setShowBuilder(false);
          }}
        />
      )}

    </div>
  );
}

import React, { useState } from 'react';
import { GRADES, LABS_DATA, SUBJECTS, type GradeKey, type LabItem, type SubjectKey } from '../data/labsConfig';
import { ArrowUpRight, Layers, Sparkles } from 'lucide-react';

interface HubViewProps { onSelectLab: (lab: LabItem) => void; }

export const HubView: React.FC<HubViewProps> = ({ onSelectLab }) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectKey>('all');
  const [selectedGrade, setSelectedGrade] = useState<GradeKey>('all');

  const filteredLabs = LABS_DATA.filter((lab) => {
    const matchSubject = selectedSubject === 'all' || lab.subject === selectedSubject;
    const matchGrade = selectedGrade === 'all' || lab.grade === selectedGrade;
    return matchSubject && matchGrade;
  });

  const getSubjectColor = (subject: string) => SUBJECTS.find((s) => s.key === subject)?.color || '#0284C7';

  return (
    <div className="min-h-screen bg-blueprint">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-600 shadow-sm">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <div className="font-mono text-base font-bold tracking-wider text-slate-900">VIETLAB <span className="text-sky-600">3D</span></div>
              <div className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">KNTT (1–9) & Cambridge Stage 3</div>
            </div>
          </div>
          <span className="rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 font-mono text-xs font-medium text-sky-700">{LABS_DATA.length} bài mô phỏng</span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          Phòng thí nghiệm mô phỏng 3D tương tác bám sát chương trình <b>Kết nối tri thức (Lớp 1–9)</b> và <b>Cambridge Primary Stage 3 (English)</b>.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-xs font-medium text-slate-400 uppercase">Khối lớp:</span>
          {GRADES.map((g) => (
            <button key={g.key} onClick={() => setSelectedGrade(g.key)} className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-all ${selectedGrade === g.key ? 'border-slate-900 bg-slate-900 font-semibold text-white shadow-sm' : g.key === 'cambridge-3' ? 'border-indigo-200 bg-indigo-50 font-semibold text-indigo-700' : 'border-slate-200 bg-white text-slate-600'}`}>
              {g.label}
            </button>
          ))}
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          {SUBJECTS.map((sub) => {
            const isActive = selectedSubject === sub.key;
            const count = sub.key === 'all' ? LABS_DATA.length : LABS_DATA.filter((l) => l.subject === sub.key).length;
            return (
              <button key={sub.key} onClick={() => setSelectedSubject(sub.key)} className={`flex items-center gap-2 rounded-md border px-3 py-1.5 font-mono text-xs transition-all ${isActive ? 'border-sky-600 bg-sky-600 font-semibold text-white shadow-sm' : 'border-slate-200 bg-white text-slate-700'}`}>
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: isActive ? '#ffffff' : sub.color }} />
                <span>{sub.label}</span>
                <span className={isActive ? 'text-sky-100' : 'text-slate-400'}>{count}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredLabs.map((lab) => {
            const badgeColor = getSubjectColor(lab.subject);
            return (
              <div key={lab.id} onClick={() => onSelectLab(lab)} className="group cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:border-sky-400 hover:shadow-md">
                <div className="relative h-44 w-full overflow-hidden border-b border-slate-100 bg-blueprint p-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded border bg-white px-2.5 py-1 font-mono text-[11px] font-medium shadow-sm" style={{ borderColor: badgeColor + '40', color: badgeColor }}>
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: badgeColor }} />{lab.subjectLabel}
                    </span>
                    <span className="rounded bg-slate-900/5 px-2 py-0.5 font-mono text-[11px] text-slate-600">{lab.gradeLabel}</span>
                  </div>

                  <div className="mt-3 flex h-24 items-center justify-center">
                    {lab.id === 'fuels-3d-grade6' ? (
                      <svg viewBox="0 0 220 90" className="h-full w-auto">
                        <rect x="75" y="62" width="70" height="12" rx="3" fill="#475569" />
                        <path d="M110 16 C128 36, 132 52, 110 62 C88 52, 92 36, 110 16 Z" fill="#F97316" />
                        <path d="M110 32 C120 44, 121 54, 110 62 C99 54, 100 44, 110 32 Z" fill="#38BDF8" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 220 90" className="h-full w-auto">
                        <circle cx="110" cy="45" r="28" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
                        <polygon points="103,33 125,45 103,57" fill="#0284C7" />
                      </svg>
                    )}
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] tracking-wider text-slate-400">{lab.code}</span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-sky-600" />
                  </div>
                  <h2 className="mt-1 text-lg font-bold text-slate-900 group-hover:text-sky-600">{lab.title}</h2>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">{lab.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-5">
          <div className="rounded-lg bg-amber-50 p-2 text-amber-600"><Sparkles className="h-5 w-5" /></div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">22 phòng thí nghiệm 3D tương tác (15 bài KNTT + 7 bài Cambridge Stage 3)</h3>
            <p className="mt-0.5 text-xs text-slate-500">Bao gồm Bài 14: Một số nhiên liệu (KHTN 6) ôn kiểm tra 15 phút.</p>
          </div>
        </div>
      </main>
    </div>
  );
};
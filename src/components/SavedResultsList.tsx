import {ChevronRight, FileText, Trash2} from 'lucide-react';
import type {CopyBundle} from '../lib/i18n';
import type {SavedResultRecord} from '../lib/storage';

interface SavedResultsListProps {
  records: SavedResultRecord[];
  activeId: string | null;
  onSelect: (record: SavedResultRecord) => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
  copy: CopyBundle;
}

export function SavedResultsList({
  records,
  activeId,
  onSelect,
  onRemove,
  onClearAll,
  copy,
}: SavedResultsListProps) {
  return (
    <section
      id="saved"
      className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
    >
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{copy.savedTitle}</h2>
          <p className="mt-0.5 text-xs text-slate-500">{copy.savedSubtitle}</p>
        </div>
        {records.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex min-h-[40px] items-center rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copy.clearHistory}
          </button>
        )}
      </div>

      {records.length === 0 ? (
        <div className="px-5 py-10 text-center">
          <p className="mx-auto max-w-sm text-sm leading-relaxed text-slate-500">
            {copy.savedEmpty}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {records.map((record) => {
            const isSelected = activeId === record.id;
            const savedDate = new Date(record.savedAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
            });
            return (
              <li
                key={record.id}
                className={`flex items-center gap-3 px-4 py-3 transition-colors ${
                  isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(record)}
                  className="flex min-h-[48px] flex-1 items-center gap-3 text-left cursor-pointer min-w-0"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      isSelected
                        ? 'bg-blue-700 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-slate-900">
                      {record.studentName || `Roll ${record.roll}`}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-slate-500 font-mono-tabular">
                      {record.roll}
                      {record.regno ? ` · ${record.regno}` : ''}
                      {record.gpa ? ` · GPA ${record.gpa}` : ''} · {savedDate}
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onRemove(record.id)}
                  aria-label={`${copy.removeItem} ${record.roll}`}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

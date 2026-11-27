import {Bookmark, BookmarkCheck, Download, Printer} from 'lucide-react';
import {useMemo, useRef} from 'react';
import type {CopyBundle} from '../lib/i18n';

interface MarksheetFrameProps {
  html: string;
  roll: string;
  regno: string;
  isNotFound: boolean;
  isSaved: boolean;
  onSave: () => void;
  copy: CopyBundle;
}

const BOARD_BASE = 'https://www.mymensingheducationboard.gov.bd/resultmbs24/';

export function MarksheetFrame({
  html,
  roll,
  regno,
  isNotFound,
  isSaved,
  onSave,
  copy,
}: MarksheetFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const srcDoc = useMemo(() => {
    const responsiveWrapperStyle = `
      <style>
        html, body {
          margin: 0;
          padding: 12px;
          background: #ffffff;
          color: #0f172a;
          font-family: "Plus Jakarta Sans", Arial, sans-serif;
          overflow-x: auto;
        }
        #resutl_sheet, table {
          max-width: 100%;
          font-size: 13px;
        }
        table.table_result, table.table_info {
          width: 100% !important;
          margin: 12px 0 !important;
        }
        input[type="button"], button {
          display: none !important;
        }
      </style>
    `;
    return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="${BOARD_BASE}">${responsiveWrapperStyle}</head><body>${html}</body></html>`;
  }, [html]);

  const handlePrint = () => {
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.focus();
      win.print();
    }
  };

  const handleDownloadHtml = () => {
    const blob = new Blob([srcDoc], {type: 'text/html;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `result-${roll}${regno ? `-${regno}` : ''}.html`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-slate-900">{copy.resultTitle}</h3>
          <p className="mt-0.5 text-xs text-slate-500 font-mono-tabular">
            Roll {roll}
            {regno ? ` · Reg ${regno}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isNotFound && (
            <button
              type="button"
              onClick={onSave}
              disabled={isSaved}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isSaved
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 cursor-default'
                  : 'bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100'
              }`}
            >
              {isSaved ? (
                <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Bookmark className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{isSaved ? copy.savedBadge : copy.saveBtn}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleDownloadHtml}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{copy.downloadBtn}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>{copy.printBtn}</span>
          </button>
        </div>
      </div>

      <div className="bg-white p-2 sm:p-4">
        <iframe
          ref={iframeRef}
          title={`Result marksheet for roll ${roll}`}
          srcDoc={srcDoc}
          sandbox="allow-same-origin allow-modals"
          className="w-full min-h-[460px] rounded-xl border border-slate-100 bg-white"
        />
      </div>
    </div>
  );
}

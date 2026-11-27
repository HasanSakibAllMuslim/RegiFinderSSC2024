import {AlertCircle, ArrowRight, Bookmark, CheckCircle2, FileSearch, Search, WifiOff} from 'lucide-react';
import {type FormEvent, useEffect, useRef, useState} from 'react';
import {MarksheetFrame} from './components/MarksheetFrame';
import {PWAInstallButton} from './components/PWAInstallButton';
import {SavedResultsList} from './components/SavedResultsList';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {COPY, type Language} from './lib/i18n';
import {
  clearAllSavedResults,
  loadSavedResults,
  removeSavedResult,
  type SavedResultRecord,
  upsertSavedResult,
} from './lib/storage';

interface ActiveResult {
  roll: string;
  regno: string;
  html: string;
  isNotFound: boolean;
  studentName?: string;
  gpa?: string;
  resultStatus?: string;
  institute?: string;
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || '';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [mobileTab, setMobileTab] = useState<'lookup' | 'saved'>('lookup');
  const [roll, setRoll] = useState('');
  const [regno, setRegno] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'neutral' | 'error' | 'success';
    text: string;
  } | null>(null);
  const [activeResult, setActiveResult] = useState<ActiveResult | null>(null);
  const [savedRecords, setSavedRecords] = useState<SavedResultRecord[]>(() => loadSavedResults());

  const isOnline = useOnlineStatus();
  const rollInputRef = useRef<HTMLInputElement | null>(null);
  const regInputRef = useRef<HTMLInputElement | null>(null);
  const resultSectionRef = useRef<HTMLDivElement | null>(null);

  const copy = COPY[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const activeSavedId =
    activeResult &&
    savedRecords.some((r) => r.roll === activeResult.roll && r.regno === activeResult.regno)
      ? `${activeResult.roll}:${activeResult.regno}`
      : null;

  const handleRollChange = (value: string) => {
    const digitsOnly = value.replace(/\D/g, '').slice(0, 6);
    setRoll(digitsOnly);
  };

  const handleRegChange = (value: string) => {
    const digitsOnly = value.replace(/\D/g, '').slice(0, 10);
    setRegno(digitsOnly);
  };

  const handleClearForm = () => {
    setRoll('');
    setRegno('');
    setStatusMessage(null);
    rollInputRef.current?.focus();
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const trimmedRoll = roll.trim();
    const trimmedReg = regno.trim();

    if (!/^\d{6}$/.test(trimmedRoll)) {
      setStatusMessage({type: 'error', text: copy.errRoll});
      rollInputRef.current?.focus();
      return;
    }

    if (trimmedReg !== '' && !/^\d{10}$/.test(trimmedReg)) {
      setStatusMessage({type: 'error', text: copy.errReg});
      regInputRef.current?.focus();
      return;
    }

    if (!isOnline) {
      setStatusMessage({type: 'error', text: copy.errOffline});
      return;
    }

    setLoading(true);
    setStatusMessage({type: 'neutral', text: copy.connectingMsg});

    try {
      const response = await fetch(`${API_BASE}/api/result`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({roll: trimmedRoll, regno: trimmedReg}),
      });

      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        html?: string;
        isNotFound?: boolean;
        studentName?: string;
        gpa?: string;
        resultStatus?: string;
        institute?: string;
      } | null;

      if (!response.ok || !payload?.success || !payload.html) {
        throw new Error(payload?.message || 'Unable to retrieve result from the education board.');
      }

      const nextResult: ActiveResult = {
        roll: trimmedRoll,
        regno: trimmedReg,
        html: payload.html,
        isNotFound: Boolean(payload.isNotFound),
        studentName: payload.studentName,
        gpa: payload.gpa,
        resultStatus: payload.resultStatus,
        institute: payload.institute,
      };

      setActiveResult(nextResult);

      if (nextResult.isNotFound) {
        setStatusMessage({type: 'error', text: copy.notFoundMsg});
      } else {
        setStatusMessage({type: 'success', text: copy.successMsg});
        const updated = upsertSavedResult(savedRecords, nextResult);
        setSavedRecords(updated);
      }

      setTimeout(() => {
        resultSectionRef.current?.scrollIntoView({behavior: 'smooth', block: 'nearest'});
      }, 60);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to reach the education board server.';
      setStatusMessage({type: 'error', text: message});
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCurrent = () => {
    if (!activeResult || activeResult.isNotFound) return;
    setSavedRecords((prev) => upsertSavedResult(prev, activeResult));
  };

  const handleSelectSaved = (record: SavedResultRecord) => {
    setRoll(record.roll);
    setRegno(record.regno);
    setActiveResult({
      roll: record.roll,
      regno: record.regno,
      html: record.html,
      isNotFound: false,
      studentName: record.studentName,
      gpa: record.gpa,
      resultStatus: record.resultStatus,
      institute: record.institute,
    });
    setStatusMessage({type: 'success', text: copy.successMsg});
    setMobileTab('lookup');
    setTimeout(() => {
      resultSectionRef.current?.scrollIntoView({behavior: 'smooth', block: 'nearest'});
    }, 60);
  };

  const handleRemoveSaved = (id: string) => {
    setSavedRecords((prev) => removeSavedResult(prev, id));
  };

  const handleClearHistory = () => {
    setSavedRecords(clearAllSavedResults());
  };

  const jumpToSearch = () => {
    setMobileTab('lookup');
    rollInputRef.current?.focus();
    rollInputRef.current?.scrollIntoView({behavior: 'smooth', block: 'center'});
  };

  return (
    <div className="min-h-dvh bg-[#f6f8fb] text-slate-900 flex flex-col">
      {/* Top Bar Contract: Brand wordmark — 3 concise nav links — 1 primary action */}
      <header className="sticky top-0 z-30 h-14 md:h-16 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          <a
            href="#lookup"
            onClick={() => setMobileTab('lookup')}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            ResultFinder
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#lookup"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              {copy.navLookup}
            </a>
            <a
              href="#saved"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              {copy.navSaved}
            </a>
            <a
              href="#guide"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              {copy.navGuide}
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <PWAInstallButton
              installLabel={copy.installApp}
              iosLabel={copy.installIOS}
              iosTitle={copy.iosTitle}
              iosBody1={copy.iosBody1}
              iosBody2={copy.iosBody2}
              closeLabel={copy.close}
              fallbackAction={jumpToSearch}
              fallbackLabel={copy.searchBtn}
            />
          </div>
        </div>
      </header>

      {!isOnline && (
        <div
          role="status"
          className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900"
        >
          <div className="mx-auto flex max-w-6xl items-center gap-2">
            <WifiOff className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>{copy.offlineBanner}</span>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-24 sm:px-6 md:py-10">
        {/* Workspace Hero & Language Segmented Control */}
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-blue-700">{copy.boardTag}</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl text-balance">
              {copy.heroTitle}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{copy.heroSubtitle}</p>
          </div>

          <div
            className="inline-flex self-start items-center gap-1 rounded-lg bg-slate-200/75 p-1 shrink-0"
            role="group"
            aria-label="Language"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang('bn')}
              aria-pressed={lang === 'bn'}
              className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'bn'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>

        {/* Main 2-column Desktop Workspace / Tabbed Mobile Workspace */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Credential Lookup + Guide */}
          <div
            id="lookup"
            className={`space-y-6 lg:col-span-5 ${
              mobileTab === 'lookup' ? 'block' : 'hidden lg:block'
            }`}
          >
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="mb-5">
                <h2 className="text-lg font-semibold text-slate-900">{copy.formTitle}</h2>
                <p className="mt-1 text-xs text-slate-500">{copy.formSubtitle}</p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor="roll"
                      className="text-sm font-semibold text-slate-800"
                    >
                      {copy.rollLabel}
                    </label>
                    <span className="text-xs text-slate-500 font-mono-tabular">
                      {roll.length}/6 · {copy.rollHint}
                    </span>
                  </div>
                  <input
                    ref={rollInputRef}
                    id="roll"
                    name="roll"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={6}
                    value={roll}
                    onChange={(e) => handleRollChange(e.target.value)}
                    placeholder={copy.rollPlaceholder}
                    className="mt-2 h-12 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-4 text-base font-medium text-slate-950 font-mono-tabular placeholder:font-sans placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none focus:ring-3 focus:ring-blue-700/15"
                    required
                  />
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor="regno"
                      className="text-sm font-semibold text-slate-800"
                    >
                      {copy.regLabel}
                    </label>
                    <span className="text-xs text-slate-500 font-mono-tabular">
                      {regno.length}/10 · {copy.regHint}
                    </span>
                  </div>
                  <input
                    ref={regInputRef}
                    id="regno"
                    name="regno"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={10}
                    value={regno}
                    onChange={(e) => handleRegChange(e.target.value)}
                    placeholder={copy.regPlaceholder}
                    className="mt-2 h-12 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-4 text-base font-medium text-slate-950 font-mono-tabular placeholder:font-sans placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none focus:ring-3 focus:ring-blue-700/15"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 whitespace-nowrap cursor-pointer"
                  >
                    <span>{loading ? copy.searchingBtn : copy.searchBtn}</span>
                    {!loading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                  </button>

                  {(roll.length > 0 || regno.length > 0) && (
                    <button
                      type="button"
                      onClick={handleClearForm}
                      disabled={loading}
                      className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copy.clearBtn}
                    </button>
                  )}
                </div>
              </form>

              {statusMessage && (
                <div
                  role="status"
                  className={`mt-4 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-relaxed ${
                    statusMessage.type === 'error'
                      ? 'border-red-200 bg-red-50 text-red-900'
                      : statusMessage.type === 'success'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  {statusMessage.type === 'error' && (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                  )}
                  {statusMessage.type === 'success' && (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                  )}
                  <span>{statusMessage.text}</span>
                </div>
              )}

            </section>

            {/* Guide Section */}
            <section id="guide" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <h2 className="text-base font-semibold text-slate-900">{copy.guideTitle}</h2>
              <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-600">
                {copy.guideSteps.map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="font-mono-tabular text-xs font-semibold text-blue-700 pt-1 shrink-0">
                      0{index + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          {/* Right Column: Marksheet Display & Saved Archive */}
          <div className="space-y-6 lg:col-span-7">
            <div
              ref={resultSectionRef}
              className={mobileTab === 'lookup' ? 'block' : 'hidden lg:block'}
            >
              {activeResult ? (
                <MarksheetFrame
                  html={activeResult.html}
                  roll={activeResult.roll}
                  regno={activeResult.regno}
                  isNotFound={activeResult.isNotFound}
                  isSaved={Boolean(activeSavedId)}
                  onSave={handleSaveCurrent}
                  copy={copy}
                />
              ) : (
                <section className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                    <FileSearch className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 text-base font-semibold text-slate-900">
                    {copy.resultEmptyTitle}
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                    {copy.resultEmptyBody}
                  </p>
                </section>
              )}
            </div>

            <div className={mobileTab === 'saved' ? 'block' : 'hidden lg:block'}>
              <SavedResultsList
                records={savedRecords}
                activeId={activeSavedId}
                onSelect={handleSelectSaved}
                onRemove={handleRemoveSaved}
                onClearAll={handleClearHistory}
                copy={copy}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Bottom Tab Navigation (<= 15% total sticky height with header) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden pb-safe"
      >
        <div className="grid h-14 grid-cols-2">
          <button
            type="button"
            onClick={() => setMobileTab('lookup')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
              mobileTab === 'lookup' ? 'text-blue-700' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Search className="h-5 w-5" aria-hidden="true" />
            <span>{copy.tabLookup}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab('saved')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
              mobileTab === 'saved' ? 'text-blue-700' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Bookmark className="h-5 w-5" aria-hidden="true" />
            <span>
              {copy.tabSaved}
              {savedRecords.length > 0 ? ` (${savedRecords.length})` : ''}
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}

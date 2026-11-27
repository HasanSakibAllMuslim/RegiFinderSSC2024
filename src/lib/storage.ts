export interface SavedResultRecord {
  id: string;
  roll: string;
  regno: string;
  html: string;
  studentName?: string;
  gpa?: string;
  resultStatus?: string;
  institute?: string;
  savedAt: number;
}

const STORAGE_KEY = 'resultfinder.saved.v1';
const MAX_SAVED = 20;

export function loadSavedResults(): SavedResultRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedResultRecord =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.roll === 'string' &&
        typeof item.regno === 'string' &&
        typeof item.html === 'string' &&
        typeof item.savedAt === 'number',
    );
  } catch {
    return [];
  }
}

export function persistSavedResults(records: SavedResultRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records.slice(0, MAX_SAVED)));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function upsertSavedResult(
  records: SavedResultRecord[],
  entry: Omit<SavedResultRecord, 'id' | 'savedAt'>,
): SavedResultRecord[] {
  const id = `${entry.roll}:${entry.regno}`;
  const next: SavedResultRecord = {
    ...entry,
    id,
    savedAt: Date.now(),
  };
  const filtered = records.filter((item) => item.id !== id);
  const updated = [next, ...filtered].slice(0, MAX_SAVED);
  persistSavedResults(updated);
  return updated;
}

export function removeSavedResult(records: SavedResultRecord[], id: string): SavedResultRecord[] {
  const updated = records.filter((item) => item.id !== id);
  persistSavedResults(updated);
  return updated;
}

export function clearAllSavedResults(): SavedResultRecord[] {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return [];
}

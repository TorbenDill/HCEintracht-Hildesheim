/** Merkliste für Seminare – nur lokal im Browser (localStorage), keine Übertragung. */
const KEY = 'bkk-merkliste';
export function getBookmarks(): string[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[]; } catch { return []; }
}
export function toggleBookmark(id: string): boolean {
  const list = getBookmarks();
  const on = !list.includes(id);
  const next = on ? [...list, id] : list.filter((x) => x !== id);
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  document.dispatchEvent(new CustomEvent('bookmarkschange'));
  return on;
}
export function onBookmarksChange(fn: () => void) {
  document.addEventListener('bookmarkschange', fn);
  window.addEventListener('storage', (e) => { if (e.key === KEY) fn(); });
}

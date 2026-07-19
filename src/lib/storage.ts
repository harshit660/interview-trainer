import type { SessionRecord } from '../types';

const SESSION_KEY = 'interview-trainer:sessions';

export function loadSessions(): SessionRecord[] {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSession(session: SessionRecord): SessionRecord[] {
  const sessions = [session, ...loadSessions()].slice(0, 12);
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(sessions));
  return sessions;
}

export function exportSession(session: SessionRecord): void {
  const file = new Blob([JSON.stringify(session, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(file);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `interview-trainer-${session.createdAt.slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

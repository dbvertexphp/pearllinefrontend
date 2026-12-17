export const ADMIN_SESSION_KEY = "pearlline-admin-session";
export const ADMIN_SESSION_EVENT = "pearlline-admin-session-change";

function notifySessionChange() {
  window.dispatchEvent(new Event(ADMIN_SESSION_EVENT));
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  mobile: string;
  role: string;
  address?: string;
  profileImage?: string;
  lastLogin?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminSession {
  accessToken: string;
  refreshToken: string;
  user: AdminUser;
}

function readFrom(storage: Storage): AdminSession | null {
  const raw = storage.getItem(ADMIN_SESSION_KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw) as AdminSession;
    if (
      session?.accessToken &&
      session?.refreshToken &&
      session?.user?.role === "admin"
    ) {
      return session;
    }
  } catch {
    // Old or corrupted value, ignore it.
  }
  storage.removeItem(ADMIN_SESSION_KEY);
  return null;
}

function sessionStorageArea(): Storage | null {
  if (window.localStorage.getItem(ADMIN_SESSION_KEY))
    return window.localStorage;
  if (window.sessionStorage.getItem(ADMIN_SESSION_KEY))
    return window.sessionStorage;
  return null;
}

export function getAdminSession(): AdminSession | null {
  return readFrom(window.localStorage) ?? readFrom(window.sessionStorage);
}

export function saveAdminSession(session: AdminSession, remember: boolean) {
  clearAdminSession();
  const storage = remember ? window.localStorage : window.sessionStorage;
  storage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
  notifySessionChange();
}

export function updateAdminSession(changes: Partial<AdminSession>) {
  const storage = sessionStorageArea();
  const current = getAdminSession();
  if (!storage || !current) return;
  storage.setItem(
    ADMIN_SESSION_KEY,
    JSON.stringify({ ...current, ...changes }),
  );
  notifySessionChange();
}

export function isAdminAuthenticated() {
  return getAdminSession() !== null;
}

export function clearAdminSession() {
  window.localStorage.removeItem(ADMIN_SESSION_KEY);
  window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
  notifySessionChange();
}

const TOKEN_STORAGE_KEY = 'quora_admin_token';
const ADMIN_STORAGE_KEY = 'quora_admin_user';

export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(
  /\/+$/,
  ''
);

export function getAdminToken() {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getStoredAdmin() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(ADMIN_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAdminSession(token, admin) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    window.localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(admin));
  } catch {
    // Ignore private storage errors
  }
}

export function clearAdminSession() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(ADMIN_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, token = getAdminToken(), signal } = options;

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const headers = {};
  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    // Non-JSON response
  }

  if (!res.ok) {
    throw new Error(data?.message || `Request failed (${res.status})`);
  }

  return data;
}

export async function fetchProjectsFromApi() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const data = await apiRequest('/api/projects', { token: null, signal: controller.signal });
    clearTimeout(timer);
    return Array.isArray(data?.projects) ? data.projects : [];
  } catch {
    return [];
  }
}

export async function fetchProjectBySlugFromApi(slug) {
  if (!slug) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const data = await apiRequest(`/api/projects/${encodeURIComponent(slug)}`, {
      token: null,
      signal: controller.signal,
    });
    clearTimeout(timer);
    return data?.project || null;
  } catch {
    return null;
  }
}

export async function fetchBlogsFromApi() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const data = await apiRequest('/api/blogs', { token: null, signal: controller.signal });
    clearTimeout(timer);
    return Array.isArray(data?.blogs) ? data.blogs : [];
  } catch {
    return [];
  }
}

export async function fetchBlogBySlugFromApi(slug) {
  if (!slug) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const data = await apiRequest(`/api/blogs/${encodeURIComponent(slug)}`, {
      token: null,
      signal: controller.signal,
    });
    clearTimeout(timer);
    return data?.blog || null;
  } catch {
    return null;
  }
}

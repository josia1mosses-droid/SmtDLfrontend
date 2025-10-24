import axios from "axios";

// Resolve API base in a way that works for Vite (import.meta.env), Next (build-time
// process.env replacement) and plain runtime (window.__env) without referencing
// `process` in the browser where it may be undefined.
export const API_BASE = (
  // Vite: import.meta.env.VITE_API_BASE
  (typeof import.meta !== 'undefined' && typeof (import.meta as any).env !== 'undefined' && (import.meta as any).env.VITE_API_BASE) ||
  // Next.js / Create React App build-time envs (fall back safely)
  (typeof import.meta !== 'undefined' && (import.meta as any).env && ((import.meta as any).env.NEXT_PUBLIC_API_BASE || (import.meta as any).env.REACT_APP_API_BASE)) ||
  // Runtime injection (if you set window.__env via a script)
  (typeof window !== 'undefined' && (window as any).__env && (window as any).__env.REACT_APP_API_BASE) ||
  // Fallback
  'http://127.0.0.1:8000'
);

// Helpful runtime debug: print resolved API_BASE so browser logs show where requests go
if (typeof window !== 'undefined' && (window as any).console && process.env.NODE_ENV !== 'production') {
  try {
    console.debug('[frontend] Resolved API_BASE ->', API_BASE);
  } catch (e) {
    // ignore in environments that block console
  }
}

const api = axios.create({
  baseURL: `${API_BASE}/api`,
  withCredentials: true, // use Django session cookies
  headers: {
    "Content-Type": "application/json",
  },
});

// CSRF helper: read csrftoken cookie
function getCookie(name: string) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()!.split(';').shift();
}

api.interceptors.request.use((config) => {
  // attach Authorization if present (optional)
  const token = localStorage.getItem("access_token");
  if (token) {
    (config.headers as any) = (config.headers as any) || {};
    (config.headers as any)["Authorization"] = `Bearer ${token}`;
  }

  // Set CSRF header for state-changing requests
  const method = (config.method || '').toUpperCase();
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const csrf = getCookie('csrftoken');
    if (csrf) {
      (config.headers as any) = (config.headers as any) || {};
      (config.headers as any)['X-CSRFToken'] = csrf;
    }
  }

  return config;
});

// Guarded 401 handling: emit an event instead of forcing a redirect from deep inside
let authRedirectDispatched = false;
api.interceptors.response.use(
  (res) => res,
  (error) => {
    try {
      const status = error?.response?.status;
      if (status === 401) {
        // Dispatch a custom event once so the app can redirect in a controlled way
        if (!authRedirectDispatched && typeof window !== 'undefined') {
          authRedirectDispatched = true;
          window.dispatchEvent(new CustomEvent('smartdalali:auth:unauthorized'));
        }
      }
    } catch (e) {
      // ignore
    }
    return Promise.reject(error);
  }
);

export default api;
// This file previously exposed a PrismaClient used for mock/demo data inside
// the frontend. The frontend should not run a DB client. Replace with a
// small stub so imports don't break while we wire all UI data to backend
// REST endpoints.

// NOTE: If you previously used `db` in API routes inside this frontend
// (server handlers), prefer calling the Django backend instead. Keep this
// stub intentionally minimal to avoid bundling server DB clients into the
// browser build.

// Keep a harmless placeholder so imports succeed in the frontend build.
export const db: unknown = null;

// Helper to throw if mistakenly used in browser/runtime.
export function ensureNotFrontendDb() {
  throw new Error('PrismaClient removed from frontend — use backend APIs instead');
}
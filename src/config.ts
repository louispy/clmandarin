// Build-time link to the online backend (clm-api / Manman).
//
// Empty in the offline/demo build → IS_ONLINE is false and all online UI
// (login, sync, marketplace) stays hidden. Set VITE_API_URL at build time to
// produce the online build. VITE_* vars are inlined into the public bundle, so
// this must only ever hold non-secret values (the API URL, publishable keys).
export const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

export const IS_ONLINE = API_URL.length > 0;

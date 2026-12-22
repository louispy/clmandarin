import { createAuthClient } from 'better-auth/react';
import { API_URL } from '../config';

/**
 * Better Auth client. `baseURL` is the clm-api origin; the client appends
 * `/api/auth/*` itself. Inert in the offline build (API_URL empty) — nothing
 * should call it unless IS_ONLINE is true.
 *
 * Exposes `useSession`, `signIn`, `signUp`, `signOut`.
 */
export const authClient = createAuthClient({
  baseURL: API_URL,
});

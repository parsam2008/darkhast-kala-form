# Bug Fix: SSO redirects to forwarded port

- **Slug**: sso-forwarded-port
- **Fixed**: 2026-12-27
- **Assessment**: ./assessment.md
- **Status**: applied

## Summary

Local SSO login now starts on `http://localhost:3000` even when the sign-in page was opened through a forwarded-port URL. Development callback, logout, successful-login, and callback-error redirects use localhost; production keeps its configured origins.

## Changes

| File | Change | Notes |
|------|--------|-------|
| `app/lib/sso-redirects.mjs` | added | Resolves local versus production callback and logout URLs. |
| `app/lib/sso-redirects.test.mjs` | added test | Covers forwarded origins in development and configured origins in production. |
| `app/lib/sso.js` | modified | Uses fixed localhost SSO URLs in development; production still requires configured callback URI. |
| `app/auth/AuthForm.tsx` | modified | Starts the SSO request at localhost in development, keeping state/PKCE cookies on the callback host. |
| `app/api/auth/sso/callback/route.js` | modified | Uses the configured callback origin for post-login and callback-error redirects. |
| `SSO_SETUP.md` | modified | Documents local versus production redirect behavior. |

## Tests Added or Updated

- `app/lib/sso-redirects.test.mjs` — verifies development ignores forwarded origins and production preserves configured origins.

## Local Verification

- `node --test app\lib\sso-redirects.test.mjs` → 2 tests passed.
- `npx tsc --noEmit` → passed.
- `npx eslint app\lib\sso.js app\lib\sso-redirects.mjs app\lib\sso-redirects.test.mjs app\api\auth\sso\callback\route.js` → passed.
- `git diff --check` → passed.
- ESLint on `app/auth/AuthForm.tsx` reports the existing `react-hooks/set-state-in-effect` diagnostic at line 27; it is unrelated to the redirect change.
- Manual SSO against the identity provider was not run.

## Deviations from Assessment

- Added `app/auth/AuthForm.tsx` after reviewing the PKCE flow: beginning login on a forwarded host while calling back to localhost would strand the state and verifier cookies on different hosts.
- The local-flow behavior is enforced in code rather than relying only on `.env.local`, which was not inspected.

## Follow-ups

- Confirm the SSO client has `http://localhost:3000/api/auth/sso/callback` and `http://localhost:3000/` registered as valid redirect URIs.
- Reproduce login in the user's port-forwarded setup; localhost must be forwarded to the development server by the environment.

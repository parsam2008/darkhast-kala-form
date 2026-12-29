# Bug Fix: Keycloak sign-in failure and unwanted registration

- **Slug**: login-flow-failure
- **Fixed**: 2026-12-28
- **Assessment**: ./assessment.md
- **Status**: partial

## Summary

Removed public account creation from the sign-in experience and its server-side provisioning path. Kept the application-hosted Direct Grant login, separated its configuration from SSO callback redirect settings, and added a safe actionable response for missing/disabled Direct Grant client configuration.

## Changes

| File | Change | Notes |
|------|--------|-------|
| `app/auth/AuthForm.tsx` | modified | Removed sign-up state, fields, switcher, and copy; login submits only to `/api/auth/login`. |
| `app/Form.tsx` | modified | Replaced the sign-in-or-sign-up CTA with sign-in only. |
| `app/api/auth/register/route.js` | removed | No registration API remains. |
| `app/api/auth/register/route.test.mjs` | removed | Removed tests for the deleted endpoint. |
| `app/lib/auth-register-handler.js` | removed | Removed registration orchestration. |
| `app/lib/keycloak-admin.js` | removed | Removed app-managed Keycloak account provisioning and its service-account credentials. |
| `app/lib/keycloak-admin.test.mjs` | removed | Removed tests for deleted provisioning behavior. |
| `app/lib/auth-form-schema.ts` | modified | Removed registration schema; retained login validation. |
| `app/lib/auth-form-schema.test.mjs` | modified | Retained login normalization/validation coverage. |
| `app/lib/auth-rate-limit.js` | modified | Removed registration-IP throttling; retained MongoDB-backed login limits. |
| `app/lib/auth-rate-limit.test.mjs` | modified | Replaced registration cases with normalized login-identifier bucket coverage. |
| `app/lib/keycloak-auth.js` | modified | Maps invalid/missing client and disabled-grant responses to a safe configuration error. |
| `app/lib/auth-login-handler.js` | modified | Uses Direct Grant-only configuration and returns safe guidance for client configuration failures without issuing a session. |
| `app/lib/sso.js` | modified | Added validated Direct Grant configuration independent of callback redirect URIs. |
| `app/lib/keycloak-auth.test.mjs` | modified | Covers Direct Grant/client configuration failures without exposing provider details. |
| `app/api/auth/login/route.test.mjs` | modified | Verifies actionable configuration error and no session cookie. |
| `app/lib/sso-config.test.mjs` | added | Verifies Direct Grant configuration validation and missing-secret failure. |
| `SSO_SETUP.md` | modified | Removed registration service-account setup and explained the in-app Direct Grant behavior/configuration. |
| `specs/002-keycloak-auth-interface/` | modified | Updated the specification, plan, data model, API contract, quickstart, task list, research, and checklist to sign-in-only scope. |

## Tests Added or Updated

- `app/lib/keycloak-auth.test.mjs` — maps `invalid_client`, `unauthorized_client`, and `unsupported_grant_type` to a safe configuration failure.
- `app/api/auth/login/route.test.mjs` — confirms configuration failures return actionable guidance and never set `darkhast_session`.
- `app/lib/sso-config.test.mjs` — validates Direct Grant settings without requiring callback redirect settings.
- `app/lib/auth-rate-limit.test.mjs` — confirms normalized identifiers share the same login bucket.

## Local Verification

- `node --experimental-strip-types --test app/lib/*.test.mjs app/api/auth/login/route.test.mjs` → 26 passed.
- `npx tsc --noEmit` → passed.
- ESLint on changed authentication files → passed.
- ESLint including `app/Form.tsx` → reports an existing `react-hooks/set-state-in-effect` issue at line 44, unrelated to the sign-in-link text change; not modified.
- `npm run build` → exit code 0; route output includes `/api/auth/login` and no `/api/auth/register`. Next.js logged a prerender interruption for the existing `/api/panel` cookie-based route and then completed the build, marking that route dynamic.
- Browser check → only the sign-in form is present; login identifier/password inputs render; no horizontal overflow at 360px or 1280px.
- `GET /api/auth/register` → 404.
- Live Keycloak authentication was not run because no non-production test identity/realm was provided. `.env.local` was not read.

## Deviations from Assessment

- The exact reported live error could not be reproduced without test credentials. Configuration-specific handling and regression tests were implemented based on the Direct Grant response paths; live provider behavior remains unverified.

## Follow-ups

- Verify Direct Access Grants are enabled for the configured confidential client and that its server-side issuer, ID, and secret are correct.
- Run the quickstart against a non-production Keycloak realm; the in-app Direct Grant intentionally does not redirect the browser to the Keycloak login page.
- If login still fails after client configuration is confirmed, capture the safe UI message and non-secret server error code for a focused follow-up diagnosis.

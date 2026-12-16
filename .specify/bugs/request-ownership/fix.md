# Bug Fix: Enforce request ownership

- **Slug**: request-ownership
- **Fixed**: 2026-12-16
- **Assessment**: ./assessment.md
- **Status**: partial

## Summary

Request operations now require a verified session and scope creation, listing, and deletion to that account. The form and request list prompt signed-out visitors to authenticate; two-account database verification remains outstanding.

## Changes

| File | Change | Notes |
|------|--------|-------|
| `app/api/requests/route.js` | modified | Requires a valid session, assigns ownership from that session, filters reads and deletes by owner, omits owner IDs from list responses, and disables caching. |
| `app/models/Request.js` | modified | Adds the required owner reference and owner/creation-time index. |
| `app/auth/AuthProvider.tsx` | added | Shares session status across the application shell. |
| `app/layout.tsx` | modified | Mounts the shared session provider and header. |
| `app/Form.tsx` | modified | Prevents signed-out visitors from submitting and offers a sign-in path back to the form. |
| `app/auth/AuthForm.tsx` | modified | Returns successful sign-ins to a validated internal path. |
| `app/Header.tsx` | modified | Uses shared session state and provides responsive sign-in/sign-out actions. |
| `app/Show-Requests/page.tsx` | modified | Presents a sign-in prompt for visitors and handles loading, empty, and error states. |
| `README.md` | modified | Documents owner-only requests and legacy ownerless-record behavior. |

## Tests Added or Updated

- No automated tests were added; the repository has no configured test runner.

## Local Verification

- `npm run lint` → passed.
- `npx tsc --noEmit` → passed.
- Anonymous `GET`, `POST`, and `DELETE /api/requests` → each returned `401`.
- Anonymous request API response → `Cache-Control: no-store`.
- Browser check at 360 px → the request form exposed no request fields while signed out; both the form and request list showed sign-in prompts, and no request rows were shown.
- Source review confirmed creation uses the session user ID, list queries filter by that owner, and deletion matches both request ID and owner.
- Two-account create/list/delete integration was not run because no isolated test database or test accounts were available.

## Deviations from Assessment

- The suggested two-account API coverage was not added because this repository has no test runner and no safe isolated database was available. The ownership filters are implemented, but cross-account behavior still needs integration verification.
- Legacy requests without an owner remain stored and unavailable to ordinary users; no administrator role or owner mapping was specified.

## Follow-ups

- Run the two-account isolation and cross-owner deletion scenarios against an isolated MongoDB database.

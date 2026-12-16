# Bug Fix: Preserve request ownership in the active model

- **Slug**: request-list-display
- **Fixed**: 2026-12-16
- **Assessment**: ./assessment.md
- **Status**: partial

## Summary

The user confirmed the missing request was created after ownership was added and the panel is being opened under the same account. The request model now replaces a stale Mongoose model that lacks the owner field, and request creation verifies ownership before reporting success. The specific stored record could not be inspected or safely assigned an owner.

## Changes

| File | Change | Notes |
|------|--------|-------|
| `app/models/Request.js` | modified | Deletes a cached `Request` model only when its schema lacks `owner`, then compiles the current schema. |
| `app/api/requests/route.js` | modified | Rejects an owner-less model and verifies the saved document owner matches the authenticated session before returning success. |

## Tests Added or Updated

- No automated test files were added; the project does not have a configured test runner.

## Local Verification

- `npm run lint` → passed.
- `npx tsc --noEmit` → passed.
- `node --input-type=module -e "<stale model schema check>"` → passed; a pre-registered `Request` model without an owner path was replaced by the current schema.
- Anonymous `GET`, `POST`, and `DELETE /api/requests` → each returned `401`.
- The existing authenticated create/list flow and the exact missing database record were not tested; the shared browser is signed out and no isolated account/database was available.

## Deviations from Assessment

- Added a stale Mongoose model-cache check because the report describes a request saved after the ownership change but absent from the same account's list. A development server that retained the pre-ownership model could silently discard the new `owner` field.
- Added creation-time model and persisted-owner checks so the API does not silently report success if ownership was not retained.
- Did not relax the owner filter or assign any ownerless database records. Without inspecting the exact record and a reliable ownership mapping, doing so could expose another user's request.

## Follow-ups

- Check the missing record in the database for an `owner` value. If absent, associate only that identified record after confirming its ownership; otherwise sign out/in and retry the request list.
- Submit a new request after the updated model is loaded and verify it appears in the same account's panel.

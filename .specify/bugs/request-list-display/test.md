# Bug Verification: Saved requests in the user panel

- **Slug**: request-list-display
- **Tested**: 2026-12-16
- **Assessment**: ./assessment.md
- **Fix**: ./fix.md
- **Result**: partial

## Summary

The stale Mongoose model scenario is covered by a focused runtime check, and lint, type-check, and anonymous authorization checks pass. The original signed-in create/list scenario could not be exercised: the shared browser is currently signed out, and the exact database record was unavailable for inspection.

## Checks Performed

| Check | Command / Action | Result | Notes |
|-------|------------------|--------|-------|
| Reproduction (post-fix) | Open `/Show-Requests` in the shared browser | not-run | Browser is signed out and shows the sign-in prompt; the report's same-account scenario could not be reproduced. |
| Stale model behavior | `node --input-type=module -e "<pre-register old Request schema then import current model>"` | pass | Current model replaced the cached model and exposed the `owner` path. |
| Anonymous API protections | `curl.exe` GET, POST, and DELETE `/api/requests` without a session | pass | All three returned `401`. |
| Automated regression suite | Not run | not-run | No test runner is configured. |
| Lint | `npm run lint` | pass | Exit code 0. |
| Type-check | `npx tsc --noEmit` | pass | Exit code 0. |

## Output Excerpts

```text
PASS: stale Request model was recompiled with owner path
GET=401 POST=401 DELETE=401
npm run lint → exit code 0
npx tsc --noEmit → exit code 0
```

## Residual Risks

- The specific saved request may already be stored without an `owner` field if it was created by a stale in-memory schema. The fix does not assign that record to an account automatically.
- Authenticated POST-to-list behavior and the stored record's owner value remain unverified.

## Recommendation

Keep the fix as partially verified. Submit a new request after the updated model loads and confirm it appears in the same account's list. If the original record is ownerless, inspect and map only that record after confirming its ownership; do not broaden the list query to include all ownerless requests.

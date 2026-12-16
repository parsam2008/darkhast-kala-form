# Bug Verification: Request ownership is enforced

- **Slug**: request-ownership
- **Tested**: 2026-12-16
- **Assessment**: ./assessment.md
- **Fix**: ./fix.md
- **Result**: partial

## Summary

The anonymous-access symptoms no longer reproduce: all three request API operations return `401`, and the signed-out browser UI provides sign-in prompts without exposing request fields or rows. Cross-account listing and deletion could not be exercised without an isolated database and test accounts, so full ownership verification remains incomplete.

## Checks Performed

| Check | Command / Action | Result | Notes |
|-------|------------------|--------|-------|
| Anonymous GET | `curl.exe ... http://localhost:3000/api/requests` | pass | Returned `401`. |
| Anonymous POST | `curl.exe ... -X POST -H 'Content-Type: application/json' -d '{}'` | pass | Returned `401` before payload validation. |
| Anonymous DELETE | `curl.exe ... -X DELETE 'http://localhost:3000/api/requests?id=507f1f77bcf86cd799439011'` | pass | Returned `401`. |
| Non-cacheable response | `curl.exe -D - ... /api/requests` | pass | Response included `Cache-Control: no-store`. |
| Signed-out browser flow | Open `/` and `/Show-Requests` at 360 px | pass | Form had zero request fields; both routes showed sign-in prompts; list had zero data rows. |
| Two-account isolation and cross-owner delete | Not run | not-run | No isolated MongoDB test database or test accounts were available. |
| Automated API tests | Not run | not-run | No test runner is configured in the project. |
| Lint | `npm run lint` | pass | Exit code 0. |
| Type-check | `npx tsc --noEmit` | pass | Exit code 0. |

## Output Excerpts

```text
GET=401 POST=401 DELETE=401
HTTP/1.1 401 Unauthorized
cache-control: no-store
npm run lint → exit code 0
npx tsc --noEmit → exit code 0
```

## Residual Risks

- Cross-account list isolation and deletion remain unverified in a live database, despite the owner filters being present in the implementation.
- Existing ownerless records remain inaccessible to ordinary accounts; no administrator access or migration mapping was specified.

## Recommendation

Hold as partially verified. Run the two-account create/list/delete scenarios against an isolated MongoDB database before treating the privacy fix as fully verified.

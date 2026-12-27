# Bug Verification: SSO redirects to forwarded port

- **Slug**: sso-forwarded-port
- **Tested**: 2026-12-27
- **Assessment**: ./assessment.md
- **Fix**: ./fix.md
- **Result**: partial

## Summary

Automated checks confirm development SSO URLs resolve to localhost despite forwarded-origin configuration, and production keeps its configured URLs. End-to-end login through the user's port-forwarded environment was not performed, so the original symptom has not been confirmed gone in that environment.

## Checks Performed

| Check | Command / Action | Result | Notes |
|-------|------------------|--------|-------|
| Reproduction (post-fix) | Manual SSO through the user's forwarded-port setup | not-run | Requires the user's SSO provider configuration and port-forwarding setup. |
| New / updated tests | `node --test app\lib\sso-redirects.test.mjs` | pass | 2 tests passed: local redirects override forwarded origins; production preserves configured origins. |
| Regression suite | `npx tsc --noEmit` | pass | TypeScript check passed. |
| Lint / type-check | `npx eslint app\lib\sso.js app\lib\sso-redirects.mjs app\lib\sso-redirects.test.mjs app\api\auth\sso\callback\route.js` | pass | Changed server-side SSO paths lint cleanly. |
| Patch formatting | `git diff --check` | pass | No whitespace errors. |
| UI lint | `npx eslint app\auth\AuthForm.tsx` | partial | Reports the pre-existing `react-hooks/set-state-in-effect` diagnostic at line 27, outside the redirect change. |

## Output Excerpts

```text
tests 2
pass 2
fail 0
```

## Residual Risks

- End-to-end behavior still depends on the SSO client allowing the localhost callback and on the forwarded environment making the development server reachable at `localhost:3000`.
- If the development server is remote and localhost is not forwarded to it, the forced localhost origin will not reach the app.
- No live identity-provider login was attempted.

## Recommendation

Hold for an end-to-end check in the user's environment. Open the sign-in page through the forwarded URL, start SSO, and confirm the browser moves to localhost before authentication and returns to the signed-in app there. If localhost is not routed to the development server, revisit the canonical-origin choice.

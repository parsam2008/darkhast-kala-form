# Bug Verification: Keycloak sign-in failure and unwanted registration

- **Slug**: login-flow-failure
- **Tested**: 2026-12-28
- **Assessment**: ./assessment.md
- **Fix**: ./fix.md
- **Result**: partial

## Summary

The unwanted sign-up UI and registration endpoint are gone, and local checks confirm the in-app form still targets the login API and handles Direct Grant configuration errors without issuing a session. The original live Keycloak sign-in failure could not be exercised without a non-production realm and test identity, so successful provider authentication remains unverified.

## Checks Performed

| Check | Command / Action | Result | Notes |
|-------|------------------|--------|-------|
| UI reproduction (post-fix) | Open `/auth` in the shared browser | pass | Only username/email and password fields appear; form explains that the app server sends credentials to Keycloak. |
| Registration endpoint removal | `GET http://localhost:3000/api/auth/register` | pass | Returned 404; production build route list also has no registration route. |
| Form validation | Enter a dummy identifier and submit with password empty | pass | Password validation is displayed; no credentials were sent to the server. |
| Responsive UI | Browser viewport 360px and 1280px | pass | `scrollWidth` equals `clientWidth` at both widths. |
| Live Keycloak sign-in | Submit valid test credentials to a non-production realm | not-run | No test identity/realm was provided; `.env.local` was not read. |
| Auth tests | `node --experimental-strip-types --test app/lib/*.test.mjs app/api/auth/login/route.test.mjs` | pass | 26 tests passed, 0 failed. |
| Type-check / build | `npx tsc --noEmit`; `npm run build` | pass | Production build exited 0 and listed `/api/auth/login` but not `/api/auth/register`. |
| Authentication lint | ESLint on changed authentication files | pass | The focused lint command exited 0. |
| Broader changed-file lint | ESLint including `app/Form.tsx` | partial | Reports pre-existing `react-hooks/set-state-in-effect` at line 44, unrelated to the link-text change. |
| Whitespace | `git diff --check` | pass | No whitespace errors. |

## Output Excerpts

```text
tests 26
pass 26
fail 0
```

```text
GET /api/auth/register -> 404
```

```text
mobile: scrollWidth 360, clientWidth 360
desktop: scrollWidth 1280, clientWidth 1280
```

The production build also logged a prerender interruption for the existing cookie-dependent `/api/panel` route, then completed with exit code 0 and listed that route as dynamic.

## Residual Risks

- A live sign-in still depends on Direct Access Grants being enabled and the configured client issuer, ID, and secret being correct.
- This Direct Grant design intentionally does not redirect the browser to the Keycloak login page and does not support interactive MFA or arbitrary required actions.
- The exact original live failure response remains unknown.

## Recommendation

Hold as partially verified until a non-production Keycloak realm confirms successful login and the no-session behavior for provider failures. If the new configuration-specific message appears, verify Direct Access Grants and the server-side client configuration with the Keycloak administrator.

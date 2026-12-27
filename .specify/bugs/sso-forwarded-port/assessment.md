# Bug Assessment: SSO redirects to forwarded port

- **Slug**: sso-forwarded-port
- **Created**: 2026-12-27
- **Source**: pasted text
- **Verdict**: likely valid, needs reproduction
- **Severity**: medium

## Report (verbatim or summarized)

> «این ریدایرکتش کیره رو پورت فورواردی نه روی لوکال هاست اصلا امکان لاگین نیست»

The user reports that login redirects to the forwarded port instead of localhost, preventing login.

## Symptom

During local SSO login, the browser is redirected to a forwarded-port origin rather than the expected localhost origin, and authentication cannot complete. The exact redirect step and active server configuration have not been verified.

## Reproduction

1. Open the application through the forwarded-port URL.
2. Start company SSO login.
3. Observe that the redirect uses the forwarded-port origin instead of localhost.

[NEEDS CLARIFICATION: Which redirect is wrong: the identity-provider callback URL, the redirect after the callback, or the post-logout URL?]

## Suspected Code Paths

- `app/auth/AuthForm.tsx:37` — constructs the SSO start URL from `window.location.origin`, which reflects the origin used to open the page.
- `app/api/auth/sso/start/route.js:30` — sends the configured `SSO_REDIRECT_URI` to the identity provider as `redirect_uri`.
- `app/lib/sso.js:15` — obtains the callback URI from `SSO_REDIRECT_URI`; it does not derive or override it based on the forwarded host.
- `app/api/auth/sso/callback/route.js:165` — after login, resolves the relative return path against `request.url`, preserving the callback request's origin.
- `SSO_SETUP.md:11-15` — documents localhost callback and logout URLs for local development, with explicit deployed origins for production.

## Root Cause Hypothesis

The SSO callback URI is explicitly controlled by `SSO_REDIRECT_URI`, while the successful-login redirect preserves the origin on which the callback request arrived. Thus a forwarded-port origin can be used either because it is configured as the callback URL or because the callback itself arrived on that origin. The relevant `.env.local` value and identity-provider redirect allowlist were not inspected, so the precise cause is unconfirmed. **Confidence: medium.**

## Proposed Remediation

**Preferred**: Reproduce the flow and identify which redirect has the wrong origin. For local development, ensure `SSO_REDIRECT_URI` and `SSO_POST_LOGOUT_REDIRECT_URI` use the intended localhost origin and that those exact values are registered with the identity provider. If the callback is correct but the post-login redirect must use a canonical local origin, make that behavior explicit for local development rather than trusting the forwarded request host; preserve the configured deployed origin in production.

Do not read or expose the client secret while checking configuration. If the environment is a remote development container accessed through a tunnel, verify that localhost in the browser can reach that container before forcing a localhost callback.

**Files likely to change**:
- `app/lib/sso.js`
- `app/api/auth/sso/callback/route.js`
- `SSO_SETUP.md`

**Tests to add or update**:
- Verify local SSO start and callback redirects use the intended localhost origin when the app is reached through a forwarded host.
- Verify production callbacks continue to use the configured deployed origin.
- Verify post-login return paths remain constrained to safe relative paths.

## Risks & Considerations

- The identity provider requires exact callback URL registration; an unregistered localhost URI will still prevent login.
- A localhost redirect from a remote development environment may target the user's own machine instead of the remote app.
- Production callback and logout origins must remain explicitly configured and unaffected.

## Open Questions

- [NEEDS CLARIFICATION: At which step does the browser navigate to the forwarded-port origin?]
- [NEEDS CLARIFICATION: Is the development server local to the browser, in a container, or remote behind a port-forwarding tunnel?]

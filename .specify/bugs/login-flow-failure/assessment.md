# Bug Assessment: Keycloak sign-in failure and unwanted registration

- **Slug**: login-flow-failure
- **Created**: 2026-12-28
- **Source**: pasted text
- **Verdict**: likely valid, needs reproduction
- **Severity**: high

## Report (verbatim or summarized)

The user requests removing account creation and related functionality, and says sign-in is not completing with Keycloak and needs repair. Clarification: retain the application-hosted login form and authenticate server-side with Keycloak Direct Access Grant; do not redirect the browser to the Keycloak login page. Slug `login-flow-failure` was user-provided.

## Symptom

The authentication page still exposes account creation despite the user's request to remove it. The user also reports that sign-in does not complete as expected. With the chosen Direct Grant flow, the browser is not expected to navigate to Keycloak; the application server must call Keycloak and issue its own session only after successful verification.

## Reproduction

1. Open `/auth`; the current page shows a "ساخت حساب" mode and registration copy.
2. Submit the login form with a valid Keycloak identity.
3. [NEEDS CLARIFICATION: The exact response/error from the login submission and whether a non-production realm with Direct Access Grants enabled is configured.]

The shared browser page was open, but the development server was stopped; a live authentication attempt could not be reproduced.

## Suspected Code Paths

- `app/auth/AuthForm.tsx` — contains the registration tab, fields, copy, and mode-dependent endpoint selection.
- `app/api/auth/login/route.js` and `app/lib/auth-login-handler.js` — receive the form submission and coordinate rate limiting, Keycloak authentication, and app-session issuance.
- `app/lib/keycloak-auth.js` — sends `grant_type=password` to the Keycloak token endpoint and fetches userinfo.
- `app/lib/sso.js` — supplies issuer and client configuration to the Direct Grant flow.
- `app/lib/auth-register-handler.js`, `app/api/auth/register/route.js`, and `app/lib/keycloak-admin.js` — implement the account-creation path the user wants removed.
- `SSO_SETUP.md` — documents Direct Access Grant and the registration service account.

## Root Cause Hypothesis

The visible absence of a Keycloak page is intentional for the selected Direct Grant design, so that behavior alone is not a defect. The sign-in failure remains plausible but unconfirmed: the flow requires the server-side client secret and Keycloak Direct Access Grants enabled for the configured client. The handler currently converts most provider/configuration failures into the same temporary-unavailable response, so a client configuration problem is not distinguishable from a transient outage at the UI. Confidence: medium.

## Proposed Remediation

**Preferred**: Remove registration mode and its related UI copy from the app-hosted form, and remove the public registration endpoint and dedicated provisioning code/configuration so account creation is no longer offered. Preserve the login handler's server-to-server Direct Grant behavior. Improve safe operational diagnosis for configuration failures without exposing provider response bodies, passwords, or tokens; verify that login failures produce no app session.

**Files likely to change**:
- `app/auth/AuthForm.tsx`
- `app/lib/auth-form-schema.ts`
- `app/api/auth/register/route.js` and its tests
- `app/lib/auth-register-handler.js`
- `app/lib/keycloak-admin.js` and related tests
- `app/lib/auth-rate-limit.js` and related tests if registration-only throttling is removed
- `SSO_SETUP.md`
- Relevant auth-interface spec and quickstart artifacts
- Login route/provider tests for the diagnosed failure behavior

**Tests to add or update**:
- Confirm the auth UI presents login only and submits to `/api/auth/login`.
- Confirm login calls the Keycloak Direct Grant path and issues only the application session after verified user synchronization.
- Confirm Keycloak client/configuration failures produce a safe, actionable response and never set the session cookie.
- Confirm registration is no longer exposed by the UI or API.

## Risks & Considerations

- Removing account creation is an intentional behavior change; existing workflows that relied on public registration will stop working.
- Direct Access Grant is retained per the user's explicit choice and does not provide browser-interactive MFA or required actions.
- Live Keycloak behavior cannot be validated without a configured non-production realm and test credentials; do not inspect or disclose local secret files.

## Open Questions

- [NEEDS CLARIFICATION: What exact message/status does the user see after submitting login, and is Direct Access Grants enabled for the configured Keycloak client?]

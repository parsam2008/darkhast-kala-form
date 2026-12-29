# Quickstart: Keycloak Sign-in Interface

## Prerequisites

- The existing Next.js application and MongoDB development service are running.
- A Keycloak realm/client is available for the application.
- The confidential login client has Direct Access Grants enabled, and its issuer, client ID, and client secret are available to the server environment.
- The existing Authorization Code callback settings remain configured for SSO. Do not put secrets in browser-prefixed variables or commit them.
- The target Keycloak account has no unsupported MFA or required action for direct-grant sign-in.

## Validate

Automated checks use isolated test doubles and do not verify a live Keycloak realm. Complete steps 3–7 against a non-production realm before enabling this flow in production.

1. Run focused unit tests for login input validation, token/userinfo parsing, Direct Grant configuration errors, and rate-limit windows.
2. Run `npx tsc --noEmit` and ESLint on changed UI, route handlers, and shared auth modules.
3. In a non-production test realm, submit valid credentials through the new in-app flow and confirm the app session cookie is set while no provider tokens are present in browser storage or JSON. This check does not change the existing SSO callback behavior.
4. Submit invalid credentials and confirm the response is generic, no cookie is set, and the password does not appear in logs.
5. Disable/stop the test identity provider and verify a bounded failure response with no app session.
6. Submit credentials when Direct Access Grants are disabled or the client is invalid; confirm an actionable configuration error and no app session.
7. Confirm the current SSO callback remains available and complete the sign-in form using keyboard-only navigation at 360px and 1280px; confirm the identifier is labeled "ایمیل", the password can be revealed and hidden without being cleared, no horizontal scrolling occurs, and validation errors are announced.

See [auth-api.md](contracts/auth-api.md) for request/response behavior and [data-model.md](data-model.md) for identity and rate-limit rules.

## Expected Outcome

Valid login produces the application's signed session and then the intended internal page. All failure, throttling, and unsupported-action paths leave the user unauthenticated and display a safe Persian error. Account creation is not available in this app.

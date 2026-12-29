# Implementation Plan: Keycloak Sign-in Interface

**Branch**: `002-keycloak-auth-interface` | **Date**: 2026-12-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/002-keycloak-auth-interface/spec.md`

## Summary

Provide a polished Persian sign-in form that remains inside the application. The server uses Keycloak Direct Access Grant, synchronizes the verified subject to the existing MongoDB user, and issues the existing signed application session. Public registration is not offered in this application. The user explicitly accepted the security tradeoff of collecting passwords in the app backend despite OAuth 2.0 Security BCP advice against this grant.

## Technical Context

**Language/Version**: TypeScript and JavaScript; Node.js 26.13.1 in the current development environment.

**Primary Dependencies**: Next.js 16 App Router, React 19, Mongoose 9, Zod 4, existing Keycloak OIDC endpoints.

**Storage**: Existing MongoDB `User` records and `ssoSubject` mapping; add expiring rate-limit records because no shared limiter exists in the current application.

**Testing**: Node built-in `node:test` for isolated auth and validation logic, ESLint 9, TypeScript `tsc --noEmit`; authenticated integration requires a configured Keycloak test realm.

**Target Platform**: Existing Next.js web application in local and deployed server environments.

**Project Type**: Full-stack web application (Next.js App Router).

**Performance Goals**: Identity-provider requests must have bounded timeouts and user-facing loading/error states; no feature-specific latency guarantee was supplied.

**Constraints**:
- Do not persist or log submitted passwords, access tokens, or client secrets.
- Only server-side code may call Keycloak using confidential credentials. Production requests and Keycloak endpoints must use HTTPS.
- Login uses Keycloak Direct Access Grant, which is discouraged by current OAuth security guidance and cannot provide the same browser-interactive MFA/required-action behavior.
- Sign-in is server-side rate-limited; generic authentication failures reduce account enumeration.
- Preserve the current application session contract (`darkhast_session`) and authorization behavior.
- Keycloak version/client settings and whether direct grants are enabled are deployment prerequisites; no secrets or `.env.local` values were inspected.

**Scale/Scope**: One existing application, one Keycloak realm, existing MongoDB user collection, one unauthenticated login endpoint, and one sign-in screen. Deployment scale and shared rate-limit infrastructure are not specified.

## Constitution Check

- **Preserve Existing Contracts**: PASS — reuse App Router route handlers, `getSsoConfig`, `User`, `ssoSubject`, `createSessionToken`, and current cookie conventions; retain the SSO flow until the new flow is validated.
- **Protect Users and Data**: PASS WITH EXPLICIT TRADEOFF — avoid password/token persistence and logging, validate at server boundaries, and apply throttling. Direct password grant conflicts with current OAuth security best practice; the user explicitly chose it after the limitation was explained. Do not silently add an MFA/required-action bypass.
- **Persian-First and Accessible**: PASS — Persian RTL forms, keyboard operation, visible errors, and responsive layout are in scope.
- **Verify Requested Behavior**: PASS — add focused tests for token exchange parsing, configuration failures, throttling, user mapping, and success/failure session behavior; type-check and lint changed paths.
- **Simplest Maintainable Change**: PASS — no new runtime package planned; reuse existing auth/session/database facilities and the built-in Node test runner.

## Project Structure

### Documentation (this feature)

```text
specs/002-keycloak-auth-interface/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── auth-api.md
└── tasks.md
```

### Source Code (repository root)

```text
app/
├── auth/
│   └── AuthForm.tsx                 # In-app sign-in form and submission states
├── api/auth/
│   ├── route.js                     # Existing session inspection/logout contract
│   └── login/route.js               # Keycloak credential grant and app session
├── lib/
│   ├── auth.js                      # Existing signed session
│   ├── sso.js                       # Existing OIDC and Direct Grant configuration
│   ├── auth-form-schema.ts          # Login request validation
│   ├── auth-api-utils.js            # Same-origin, safe logging, and no-store responses
│   ├── auth-login-handler.js        # Testable login endpoint orchestration
│   ├── auth-redirects.mjs           # Safe internal returnTo handling
│   ├── keycloak-auth.js             # Direct grant and userinfo calls
│   ├── keycloak-user-sync.js        # Verified subject/profile to local User mapping
│   ├── auth-flow.js                 # Credential verification and local identity orchestration
│   ├── sso-user-utils.mjs            # Shared Keycloak username normalization
│   └── auth-rate-limit.js           # Server-side login throttling
└── models/
    ├── User.js                      # Existing Keycloak subject/profile mapping
    └── AuthRateLimit.js             # Expiring atomic login-limit buckets
```

**Structure Decision**: Keep this feature in the existing single Next.js App Router project. Authentication calls remain in server route handlers; the browser receives only success/error and the current application user, never Keycloak tokens or administrative credentials.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|--------------------------------------|
| Direct password grant departs from current OAuth security best practice | The user requires the complete credential form to remain inside the application and explicitly accepted the tradeoff. | Authorization Code with PKCE or a Keycloak-branded login theme keeps credentials at Keycloak but would not meet the accepted requirement that the app page collect them. |

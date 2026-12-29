---

description: "Task list for Keycloak Sign-in Interface"
---

# Tasks: Keycloak Sign-in Interface

**Input**: Design documents from `specs/002-keycloak-auth-interface/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/auth-api.md`

**Tests**: Focused automated tests are required by FR-010 and the project constitution. Use Node's built-in `node:test`; add no test dependency.

**Organization**: Tasks cover the app-hosted sign-in flow and removal of public registration.

## Phase 1: Setup

**Purpose**: Document the Keycloak configuration required for app-hosted sign-in without changing or exposing local secrets.

- [X] T001 [P] Document Direct Access Grant, server-only client configuration, TLS, brute-force protection, and accepted security limitations in `SSO_SETUP.md`; do not read or modify `.env.local`.

---

## Phase 2: Foundational

**Purpose**: Shared login validation, Keycloak communications, identity mapping, and distributed throttling.

- [X] T002 [P] Add Node tests for login identifier and password validation in `app/lib/auth-form-schema.test.mjs`.
- [X] T003 Implement the Zod login request schema and normalized identifier handling in `app/lib/auth-form-schema.ts`; make T002 pass.
- [X] T004 [P] Add tests for successful token/userinfo parsing, invalid provider payloads, Direct Grant configuration failures, and request timeouts in `app/lib/keycloak-auth.test.mjs`.
- [X] T005 Implement server-only Keycloak Direct Access Grant and userinfo calls in `app/lib/keycloak-auth.js`; validate responses, use bounded timeouts and `no-store`, never log or return credentials/tokens, and make T004 pass.
- [X] T006 [P] Add tests for syncing a verified Keycloak subject to an existing or new local user in `app/lib/keycloak-user-sync.test.mjs`.
- [X] T007 Extract/reuse subject-based profile synchronization in `app/lib/keycloak-user-sync.js` and update `app/api/auth/sso/callback/route.js` to call it without changing callback behavior; follow `specs/002-keycloak-auth-interface/data-model.md` (`Keycloak Identity.subject`, `User.ssoSubject`, `User.username`, `User.email`, `User.displayName`) and make T006 pass.
- [X] T008 [P] Add tests for normalized login-identifier buckets, retry-after values, and concurrent counter increments in `app/lib/auth-rate-limit.test.mjs`.
- [X] T009 Implement MongoDB-backed atomic, expiring login limits in `app/models/AuthRateLimit.js` and `app/lib/auth-rate-limit.js`; follow `specs/002-keycloak-auth-interface/data-model.md` (`Rate-Limit Bucket.key`, `Rate-Limit Bucket.count`, `Rate-Limit Bucket.windowStartedAt`, `Rate-Limit Bucket.expiresAt`) and make T008 pass.

**Checkpoint**: Shared login validation, provider operations, local identity mapping, and persistent throttling are tested.

---

## Phase 3: User Story 1 - Sign in from the application (Priority: P1) — MVP

**Goal**: Sign in with an existing Keycloak account using the app-hosted form and issue the existing application session only after Keycloak verification.

**Independent Test**: In a configured non-production Keycloak realm, valid username/email and password establish the app session; invalid credentials, locked/unsupported accounts, and provider failures return safe errors and set no session.

- [X] T010 [P] [US1] Add orchestration and login-route tests in `app/lib/auth-flow.test.mjs` and `app/api/auth/login/route.test.mjs` for failed grants, Direct Grant configuration errors, disabled/locked/required-action/unsupported-MFA states, user-sync failure, and success; assert failure responses never set `darkhast_session`.
- [X] T011 [US1] Implement the shared verified-identity-to-local-user auth orchestration in `app/lib/auth-flow.js` using `app/lib/keycloak-auth.js` and `app/lib/keycloak-user-sync.js`; follow `specs/002-keycloak-auth-interface/data-model.md` (`Keycloak Identity.Account state`) and make T010 pass without issuing a local user for rejected or unsupported states.
- [X] T012 [US1] Implement `POST /api/auth/login` in `app/api/auth/login/route.js` with testable orchestration in `app/lib/auth-login-handler.js` per `specs/002-keycloak-auth-interface/contracts/auth-api.md`: enforce same-origin and server-side limits, validate `loginId` and password, call the auth flow, and set only the existing `darkhast_session` cookie using `specs/002-keycloak-auth-interface/data-model.md` (`User._id`) after success; make the login-route assertions in T010 pass.
- [X] T013 [US1] Keep only the Persian RTL login form in `app/auth/AuthForm.tsx`, remove sign-up copy and controls, submit to `/api/auth/login`, show accessible busy/error states, update `app/auth/AuthProvider.tsx` after success, and redirect only to a safe internal `returnTo`.

**Checkpoint**: User Story 1 works independently; no Keycloak token or password is exposed to browser storage or responses.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Validate sign-in security boundaries and document end-to-end rollout constraints.

- [X] T014 Run the scenarios in `specs/002-keycloak-auth-interface/quickstart.md`, `node --experimental-strip-types --test app/lib/*.test.mjs app/api/auth/login/route.test.mjs`, `npx tsc --noEmit`, ESLint on changed auth files, and `npm run build`; record that live-Keycloak validation requires a non-production test realm.
- [X] T015 Update `app/auth/AuthForm.tsx` to label the identifier as email and reuse `app/auth/PasswordField.tsx` for an accessible show/hide control that preserves password value and validation feedback.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No source dependencies; configuration documentation can run in parallel with foundational tests.
- **Foundational (Phase 2)**: Required before the auth API or UI can ship. Tests T002, T004, T006, and T008 can be authored and run in parallel with each other; each corresponding implementation must wait until its test has run and failed for the expected behavior.
- **User Story 1 (Phase 3)**: Depends on shared validation, Keycloak client, user sync, rate limiting, and auth flow from Phase 2.
- **Polish (Phase 4)**: Depends on sign-in and registration removal being complete.

### User Story Dependencies

- **US1 (P1)**: Starts after Phase 2; delivers the MVP independently.

### Parallel Opportunities

- T001 can run alongside T002/T004/T006/T008.
- T002, T004, T006, and T008 edit separate test files and can be authored in parallel.
- After their tests are established, T003, T005, T007, and T009 touch separate implementation files and can be implemented in parallel.
- T014 is the final cross-cutting validation task.

## Parallel Example: Foundational Test Setup

```text
Task: T002 Add shared auth-schema tests in app/lib/auth-form-schema.test.mjs
Task: T004 Add Keycloak token/userinfo tests in app/lib/keycloak-auth.test.mjs
Task: T006 Add Keycloak-to-local-user sync tests in app/lib/keycloak-user-sync.test.mjs
Task: T008 Add persistent auth limiter tests in app/lib/auth-rate-limit.test.mjs
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete T001 and Phase 2 shared infrastructure.
2. Implement and validate T010–T013.
3. Use the quickstart login scenarios in a non-production Keycloak realm.
4. Do not remove the existing SSO callback until the in-app path is tested and an explicit rollout decision is made.

### Sign-in and Removal Scope

1. Keep the existing app-hosted login and Direct Grant behavior.
2. Remove public sign-up UI, endpoint, provisioning client, and related configuration.
3. Verify login failure modes and no-session-on-failure behavior.
4. Run the quickstart, focused tests, type-check, lint, and production build. Live Keycloak testing requires a configured non-production realm.

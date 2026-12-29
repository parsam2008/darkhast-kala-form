# Feature Specification: Keycloak Sign-in Interface

**Feature Branch**: `002-keycloak-auth-interface`

**Created**: 2026-12-28

**Status**: Draft

**Input**: User description: "Keep sign-in inside the app, send credentials through the backend to Keycloak, and remove sign-up/account-creation functionality."

## Clarifications

### Session 2026-12-28

- Q: For sign-in, which behavior do you prefer? → A: Keep the login and password form entirely in the app and have the backend send credentials to Keycloak; accept that MFA and required account actions need separate support.
- Q: Given the security warning about sending passwords to the application backend, do you still want the in-app password form? → A: Yes; proceed with the in-app form and accept the reduced support for MFA and other required actions.
- Q: Should account creation remain available? → A: No; remove the sign-up UI and its related backend functionality.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sign in from the application (Priority: P1)

An existing user opens the application sign-in screen, enters their account credentials, and signs in without being sent to a Keycloak-hosted page.

**Why this priority**: Signing in is the essential function of the requested replacement interface.

**Independent Test**: Submit valid and invalid existing-user credentials and verify the success and error states while remaining on the application interface.

**Acceptance Scenarios**:

1. **Given** an existing active Keycloak account, **When** the user submits valid credentials, **Then** the app establishes its authenticated session and sends the user to the requested internal destination.
2. **Given** invalid credentials, **When** the user submits them, **Then** the app shows a useful error without exposing secrets or redirecting to a Keycloak page.
3. **Given** the identity service is unavailable, **When** the user submits credentials, **Then** the app reports that sign-in could not be completed and does not create an authenticated session.

### Edge Cases

- The identity service times out, is unavailable, or returns an unexpected response.
- Credentials are malformed, too long, missing, or contain whitespace requiring normalization.
- The account is disabled, locked, or requires an additional account action that the selected password flow cannot complete.
- The configured client has Direct Access Grants disabled or invalid client credentials.
- A sign-in attempt is throttled after repeated failures.
- The user has an existing app session and opens sign-in.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The application MUST provide a Persian-first, responsive sign-in screen that follows the existing visual language and does not render Keycloak-hosted pages during sign-in.
- **FR-002**: The sign-in screen MUST collect credentials, submit them to the application, and establish an app session only after Keycloak authenticates the user.
- **FR-003**: The application MUST validate credentials at the server boundary and return safe, understandable errors without exposing passwords, tokens, or raw provider errors.
- **FR-004**: The application MUST set session cookies using secure, HTTP-only, same-site settings appropriate to the deployment.
- **FR-005**: The application MUST communicate unsupported account actions and MUST NOT create an app session until Keycloak verification and local-user synchronization succeed.
- **FR-006**: Sign-in controls MUST be keyboard accessible, labeled, responsive, and provide visible validation, loading, success, and failure feedback. The identifier field MUST be labeled as email, and users MUST be able to reveal or hide the password without losing its value.
- **FR-007**: The implementation MUST preserve existing signed-in-user authorization behavior and must not treat a successful form submission alone as authorization.
- **FR-008**: Sign-in MUST use an application-hosted credential form and a server-to-server Keycloak Direct Access Grant; credentials and provider tokens MUST NOT be returned to or stored in browser storage.
- **FR-009**: Sign-in MUST be limited to five failed attempts per normalized login identifier per 15-minute window. Limits MUST be enforced by the server before contacting Keycloak and return a retryable response without creating a session.
- **FR-010**: Automated tests MUST cover valid and invalid sign-in, provider/configuration failures, rate limits, and the rule that no app session is issued before Keycloak authentication succeeds.
- **FR-011**: The application MUST NOT expose a public account-creation UI or registration API.

### Key Entities

- **Identity account**: A Keycloak-managed user identity with a unique login identifier, profile details, credential state, and any verification or required-action state.
- **Application session**: The authenticated app session associated with a verified identity and used to authorize access to application features.
- **Sign-in policy**: Existing Keycloak identities only; account creation is managed outside this application.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user with valid credentials can complete sign-in without a Keycloak-hosted page being displayed during the flow.
- **SC-002**: All unsuccessful sign-in scenarios display safe, actionable feedback, and none establishes a session without successful identity-provider verification.
- **SC-003**: The in-app sign-in flow keeps passwords and access tokens out of browser storage and user-facing errors; the existing SSO callback remains available.
- **SC-004**: The sign-in form can be completed using keyboard-only navigation, including the password visibility control, and without horizontal scrolling at 360px-wide mobile and 1280px-wide desktop viewports.

## Assumptions

- The existing Keycloak realm and application identity client remain the source of truth for identities.
- The application retains its existing signed-session mechanism after a successful Keycloak authentication.
- The selected password-based flow may not support Keycloak MFA, password reset, or other required actions in the same way as browser-based sign-in; these are not silently bypassed and require separately designed flows.
- The application backend will receive submitted passwords for the duration of a request; it must never log or persist them. The user explicitly accepts this tradeoff despite current OAuth security guidance recommending against password-based grants.
- The user-facing copy and validation are Persian-first and preserve right-to-left layout.
- The identity-provider administrator can register or configure any callback/client settings required by the approved design.
- The app does not create identities; users must already have an account in the configured Keycloak realm.

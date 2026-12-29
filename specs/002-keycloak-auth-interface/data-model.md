# Data Model: Keycloak Sign-in Interface

## Existing Application User

The current `User` entity remains the app's local identity and authorization anchor.

| Field | Source | Rules |
|---|---|---|
| `_id` | MongoDB | Internal ID used by the signed app session; session creation must use this local ID, never a browser-provided identifier. |
| `username` | Verified Keycloak profile | Required, unique, normalized to lowercase under the existing model rules. |
| `ssoSubject` | Verified Keycloak userinfo | Unique sparse provider subject; never trust a subject submitted by the browser. |
| `email` | Verified Keycloak profile | Lowercase when synced; uniqueness policy must align with Keycloak realm configuration. |
| `displayName` | Verified Keycloak profile | Trimmed and limited by the existing model. |

The existing SSO subject mapping behavior should be reused so existing application request history remains associated with the same local user. A local app session contains the MongoDB user ID, never a browser-provided ID.

## Keycloak Identity

Keycloak remains authoritative for credentials and account state.

| Attribute | Rules |
|---|---|
| Subject (`sub`) | Obtained only from a successful Keycloak token/userinfo response; mapped to `User.ssoSubject`. |
| Username | Obtained from verified Keycloak userinfo and normalized by the existing profile synchronization rules. |
| Email | Obtained from verified Keycloak userinfo and normalized before local synchronization. |
| Display name | Obtained from verified Keycloak userinfo and bounded to the existing profile limit. |
| Password | Required and limited to 1–1024 characters at the app boundary; sent over TLS to the app server and Keycloak; never logged, persisted, reflected in errors, or returned to the browser. Keycloak password complexity policy remains authoritative. |
| Account state | Disabled, required-action, brute-force-locked, or unsupported-MFA cases do not result in an app session. |

## Authentication Request (Ephemeral)

Credentials and provider token responses exist only while one server request is processed. They must not be added to MongoDB, browser storage, logs, tracing fields, or error payloads. Provider HTTP requests must use bounded timeouts and `no-store`.

## Rate-Limit Bucket (New)

| Field | Purpose | Rules |
|---|---|---|
| `key` | Hashed login action + normalized login identifier | Unique; do not persist raw passwords or full request bodies. |
| `count` | Number of attempts in the active window | Increment atomically. |
| `windowStartedAt` | Window start time | Used to reset expired windows. |
| `expiresAt` | Cleanup time | TTL-indexed; counters expire automatically after the configured retention window. |

The initial limit is five failed login attempts per normalized identifier per 15 minutes. A retryable response is returned and Keycloak is not called once the limit is reached. Successful authentication releases its reservation.

## Relationships and Lifecycle

1. A user submits existing Keycloak credentials.
2. The server validates and rate-limits the request, then authenticates through Keycloak Direct Access Grant.
3. The verified Keycloak subject/profile is synchronized to a local `User`.
4. The app issues `darkhast_session` for that local user ID.
5. If any step before session issuance fails, no authenticated app session is created.

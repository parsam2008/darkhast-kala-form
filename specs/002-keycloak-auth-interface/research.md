# Research: Keycloak Sign-in Interface

## Decisions

### 1. Keep the requested in-app credential form, with explicit limitations

- **Decision**: The application server submits credentials to the Keycloak token endpoint using a Direct Access Grant (password grant); it never returns provider tokens to the browser.
- **Rationale**: This is the Keycloak protocol flow that fits the user-approved requirement to keep credential entry inside the application. The OAuth 2.0 Security Best Current Practice (RFC 9700, §2.4) says the Resource Owner Password Credentials grant MUST NOT be used. This is a material, accepted risk, not the recommended OAuth design. It also cannot complete browser-interactive MFA or arbitrary required actions.
- **Alternatives considered**: Authorization Code with PKCE and a custom Keycloak theme; safer and supports interactive Keycloak flows, but authenticates on the identity-provider origin and does not keep password entry in the app.
- **Source**: [RFC 9700 §2.4](https://www.rfc-editor.org/rfc/rfc9700.html#section-2.4); [Keycloak Server Administration Guide](https://www.keycloak.org/docs/latest/server_admin/) describes browser redirection as isolating credentials from applications and defines direct grant as a REST invocation.

### 2. Preserve the existing local user and signed-session model

- **Decision**: After a successful token exchange, obtain the canonical Keycloak subject/profile using the userinfo endpoint, synchronize through the existing subject-to-user mapping, and issue the existing HMAC-signed `darkhast_session` cookie. Keep access and refresh tokens server-side only for the lifetime of the operation; do not add persistent provider-token storage.
- **Rationale**: Existing app APIs authorize by the local MongoDB user ID, and existing SSO already associates Keycloak subjects with those records.
- **Source**: Repository code in `app/lib/auth.js`, `app/models/User.js`, and `app/api/auth/sso/callback/route.js`.

### 3. Apply server-side sign-in throttling

- **Decision**: Apply atomic, expiring limits to login identifiers before contacting Keycloak. Use MongoDB so limits are shared across application instances; do not rely on browser checks or process-local memory.
- **Rationale**: Provider brute-force protection should be complemented by an application-side limit that prevents excessive authentication calls.
- **Alternatives considered**: In-memory limits, which reset on restart and do not coordinate across instances; external Redis, which adds an unrequested dependency.
- **Source**: Repository code and [Keycloak Server Administration Guide](https://www.keycloak.org/docs/latest/server_admin/) for provider brute-force defenses.

## Operational Prerequisites

- Confirm the deployed Keycloak version and enable Direct Access Grants only on the dedicated login client.
- Supply secrets only through server environment configuration. Never inspect, print, commit, or expose them.
- Ensure app and Keycloak traffic use TLS in production; the identity provider must be reachable from the application server.
- Keep Keycloak brute-force defenses enabled in addition to the application-side login limit.
- Account creation is managed outside the application; the app exposes no registration endpoint or provisioning credentials.

# Authentication API Contract

All endpoints are same-origin application APIs. Responses are `Cache-Control: no-store`; credentials and Keycloak tokens are never returned.

## `POST /api/auth/login`

### Request

```json
{
  "loginId": "required, existing username or email",
  "password": "required"
}
```

### Success — `200`

```json
{
  "user": {
    "username": "normalized application username"
  }
}
```

Sets the existing `darkhast_session` cookie (`HttpOnly`, `SameSite=Lax`, `Secure` in production). The browser receives no Keycloak access, refresh, or ID token.

### Errors

- `400`: malformed or invalid request body.
- `401`: generic invalid-credentials response; do not reveal whether the username exists, is disabled, or has a wrong password.
- `429`: server-side attempt limit reached; include a bounded `Retry-After`.
- `503`: Keycloak unavailable, timed out, returned an unsupported account action, or Direct Grant client configuration is invalid; no session is issued.

## Shared Requirements

- Validate shape and maximum lengths on the server; ignore unknown request fields.
- Reject cross-origin credential submissions; allow only same-origin requests.
- Use generic login failures to reduce account enumeration.
- Do not log request bodies, passwords, bearer tokens, client secrets, or provider response bodies.
- Bound all external requests with timeouts; map provider failures to safe statuses/messages.
- Rate-limit before outbound provider calls.
- A successful form response is not itself proof of identity; only a successful Keycloak grant plus verified subject mapping permits app session issuance.
- The application has no public registration endpoint; identity creation is handled outside this application.

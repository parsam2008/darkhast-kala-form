# Company SSO setup

This app uses the `dev` realm and the `commodity-request` OIDC client. The existing SSO callback uses Authorization Code flow with PKCE and exchanges the code on the server.

Set these variables in the server environment:

```env
SSO_ISSUER=https://auth-dev.daricdp.ir/realms/dev
SSO_CLIENT_ID=commodity-request
SSO_CLIENT_SECRET=<client secret from the company SSO administrator>
SSO_REDIRECT_URI=http://localhost:3000/api/auth/sso/callback
SSO_POST_LOGOUT_REDIRECT_URI=http://localhost:3000/
SESSION_SECRET=<at least 32 bytes>
```

Register the exact `SSO_REDIRECT_URI` value in the client's valid redirect URIs and the exact `SSO_POST_LOGOUT_REDIRECT_URI` in valid post-logout redirect URIs. For deployment, replace both local URIs with the deployed app origin and register those exact values too. Keep secrets in the server environment only.

In development, the existing SSO callback uses `http://localhost:3000` even if the app was opened through a forwarded-port URL. Register the localhost callback and logout URLs with the SSO client. Production uses the configured redirect URI values.

On successful authentication, the app syncs the verified Keycloak subject, username, email, and display name to MongoDB. Existing local records with the same SSO username are linked so their request history remains attached to the same user.

## In-app sign-in

The sign-in page remains in this app. When a user submits credentials, the server sends them to the Keycloak token endpoint using Direct Access Grant, then obtains the verified profile from the userinfo endpoint. The browser does not navigate to a Keycloak page in this flow. Enable Direct Access Grants on the `commodity-request` client and confirm its client ID and secret are configured correctly.

This flow is explicitly accepted despite current OAuth security guidance discouraging password grants. It does not support browser-interactive MFA or arbitrary required actions; do not bypass Keycloak checks. If the app reports a Direct Grant client configuration error, verify that the grant is enabled and that the server-side client settings match the realm.

The existing SSO callback still uses the configured redirect URI and Authorization Code flow. The in-app Direct Grant uses only the issuer, client ID, and client secret. Enable login by email in the realm if users should sign in using either username or email.

Use HTTPS between browsers, the application, and Keycloak in production. Never log or persist submitted passwords or provider tokens. `SESSION_SECRET` must contain at least 32 bytes and must never be exposed to the browser or committed.

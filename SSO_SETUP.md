# Company SSO setup

This app uses the `dev` realm and the `commodity-request` OIDC client. The callback uses Authorization Code flow with PKCE and exchanges the code on the server.

Set these variables in the server environment:

```env
SSO_ISSUER=https://auth-dev.daricdp.ir/realms/dev
SSO_CLIENT_ID=commodity-request
SSO_CLIENT_SECRET=<client secret from the company SSO administrator>
SSO_REDIRECT_URI=http://localhost:3000/api/auth/sso/callback
SSO_POST_LOGOUT_REDIRECT_URI=http://localhost:3000/
```

Register the exact `SSO_REDIRECT_URI` value in the client's valid redirect URIs and the exact `SSO_POST_LOGOUT_REDIRECT_URI` in valid post-logout redirect URIs. For deployment, replace both local URIs with the deployed app origin and register those exact values too. Keep `SSO_CLIENT_SECRET` in the server environment only.

# Company SSO setup

This app uses the `dev` realm and the `commodity-request` OIDC client. The callback uses Authorization Code flow with PKCE and exchanges the code on the server.

Set these variables in the server environment:

```env
SSO_ISSUER=https://auth-dev.daricdp.ir/realms/dev
SSO_CLIENT_ID=commodity-request
SSO_CLIENT_SECRET=<client secret from the company SSO administrator>
SSO_REDIRECT_URI=http://localhost:3000/api/auth/sso/callback
SSO_POST_LOGOUT_REDIRECT_URI=http://localhost:3000/
```

Register the exact `SSO_REDIRECT_URI` value in the client's valid redirect URIs and the exact `SSO_POST_LOGOUT_REDIRECT_URI` in valid post-logout redirect URIs. For deployment, replace both local URIs with the deployed app origin and register those exact values too. Keep `SSO_CLIENT_SECRET` in the server environment only.

In development, the app starts SSO at the origin where the sign-in page was opened, even if the configured URIs point at a different host. Set `SSO_REDIRECT_URI` and `SSO_POST_LOGOUT_REDIRECT_URI` to the origin you actually use and register those exact URLs with the SSO client. If the variables are unset, development falls back to localhost. Production uses the configured redirect URI values.

For a deployment served over plain HTTP on a LAN address, set
`SSO_ALLOW_INSECURE_REDIRECTS=true` and use `http://` redirect URIs. The
session and SSO cookies are then issued without the `Secure` attribute so
browsers keep them on an HTTP origin. For a public HTTPS deployment, remove
that variable (or set it to `false`), use `https://` redirect URIs, and set
`APP_FORCE_HTTPS=true` so the browser upgrades requests and receives HSTS.
The session cookie is also marked `Secure` automatically when the request
arrives over HTTPS (`X-Forwarded-Proto: https`) or when `SESSION_COOKIE_SECURE`
is set to `true`.

On successful login, the app syncs the OIDC subject, username, email, and display name to MongoDB. Existing local records with the same SSO username are linked so their request history remains attached to the same user.

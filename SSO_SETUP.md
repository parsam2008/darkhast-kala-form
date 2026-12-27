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

In development, the app always starts SSO at `http://localhost:3000` and uses localhost callback and logout URLs, even if the sign-in page was opened through a forwarded-port URL. Register the localhost callback and logout URLs with the SSO client. Production continues to use the configured redirect URI values.

On successful login, the app syncs the OIDC subject, username, email, and display name to MongoDB. Existing local records with the same SSO username are linked so their request history remains attached to the same user.

const LOCAL_SSO_REDIRECT_URI = "http://localhost:3000/api/auth/sso/callback";
const LOCAL_SSO_POST_LOGOUT_REDIRECT_URI = "http://localhost:3000/";

export const getSsoRedirectUris = (
  isProduction,
  redirectUri,
  postLogoutRedirectUri,
) => {
  if (!isProduction) {
    const configuredRedirectUri = redirectUri || LOCAL_SSO_REDIRECT_URI;
    return {
      redirectUri: configuredRedirectUri,
      postLogoutRedirectUri:
        postLogoutRedirectUri ||
        (redirectUri
          ? new URL("/", configuredRedirectUri).toString()
          : LOCAL_SSO_POST_LOGOUT_REDIRECT_URI),
    };
  }

  return {
    redirectUri,
    postLogoutRedirectUri:
      postLogoutRedirectUri || new URL("/", redirectUri).toString(),
  };
};

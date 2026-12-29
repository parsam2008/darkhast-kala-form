import { authenticateWithKeycloak, KeycloakAuthError } from "./keycloak-auth.js";
import { syncKeycloakUser } from "./keycloak-user-sync.js";

export async function authenticateUser(
  credentials,
  {
    config,
    authenticate = authenticateWithKeycloak,
    syncUser = syncKeycloakUser,
  } = {},
) {
  const userinfo = await authenticate(credentials, config);
  if (!userinfo || typeof userinfo.sub !== "string" || !userinfo.sub.trim()) {
    throw new KeycloakAuthError("provider_error");
  }

  const user = await syncUser(userinfo);
  if (!user || typeof user.id !== "string" || !user.id) {
    throw new Error("Verified Keycloak identity did not map to a local user.");
  }
  return user;
}

import { z } from "zod";

const tokenSchema = z.object({
  access_token: z.string().min(1).max(16_384),
});

const userinfoSchema = z.object({
  sub: z.string().trim().min(1).max(255),
  email: z.string().max(320).optional(),
  name: z.string().max(120).optional(),
  preferred_username: z.string().max(128).optional(),
  username: z.string().max(128).optional(),
});

export class KeycloakAuthError extends Error {
  constructor(code) {
    const messages = {
      invalid_credentials: "Keycloak rejected the credentials.",
      configuration_error: "Keycloak Direct Access Grant is not configured for this client.",
    };
    super(messages[code] ?? "Keycloak authentication could not be completed.");
    this.name = "KeycloakAuthError";
    this.code = code;
  }
}

const readJson = async (response) => {
  try {
    return await response.json();
  } catch {
    return null;
  }
};

const providerRequest = async (fetchImpl, url, options) => {
  try {
    return await fetchImpl(url, {
      ...options,
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new KeycloakAuthError("unavailable");
  }
};

export async function authenticateWithKeycloak(credentials, config, fetchImpl = fetch) {
  if (!config?.issuer || !config.clientId || !config.clientSecret) {
    throw new KeycloakAuthError("configuration_error");
  }

  const tokenUrl = new URL(
    "protocol/openid-connect/token",
    `${config.issuer.replace(/\/+$/, "")}/`,
  );
  const body = new URLSearchParams({
    grant_type: "password",
    client_id: config.clientId,
    client_secret: config.clientSecret,
    username: credentials.loginId,
    password: credentials.password,
    scope: "openid",
  });
  const tokenResponse = await providerRequest(fetchImpl, tokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body,
  });
  const tokenData = await readJson(tokenResponse);

  if (!tokenResponse.ok) {
    if (tokenResponse.status === 400 && tokenData?.error === "invalid_grant") {
      throw new KeycloakAuthError("invalid_credentials");
    }
    if (
      ["invalid_client", "unauthorized_client", "unsupported_grant_type"]
        .includes(tokenData?.error)
    ) {
      throw new KeycloakAuthError("configuration_error");
    }
    throw new KeycloakAuthError("provider_error");
  }

  const parsedToken = tokenSchema.safeParse(tokenData);
  if (!parsedToken.success) {
    throw new KeycloakAuthError("provider_error");
  }

  const userinfoUrl = new URL(
    "protocol/openid-connect/userinfo",
    `${config.issuer.replace(/\/+$/, "")}/`,
  );
  const userinfoResponse = await providerRequest(fetchImpl, userinfoUrl, {
    headers: {
      Authorization: `Bearer ${parsedToken.data.access_token}`,
      Accept: "application/json",
    },
  });
  if (!userinfoResponse.ok) {
    throw new KeycloakAuthError("provider_error");
  }

  const userinfo = userinfoSchema.safeParse(await readJson(userinfoResponse));
  if (!userinfo.success) {
    throw new KeycloakAuthError("provider_error");
  }

  return userinfo.data;
}

export const isSameOriginRequest = (request) => {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    const source = new URL(origin);
    const target = new URL(request.url);
    // Next.js can normalize a loopback IP to localhost in request.url.
    const loopback = ["localhost", "127.0.0.1", "[::1]"];
    if (loopback.includes(target.hostname) && request.headers.has("host")) {
      return loopback.includes(source.hostname) &&
        source.protocol === target.protocol &&
        source.port === target.port &&
        source.host === request.headers.get("host");
    }
    return source.origin === target.origin;
  } catch {
    return false;
  }
};

export const getSafeErrorInfo = (error) => ({
  name: error instanceof Error ? error.name : "UnknownError",
  code: typeof error?.code === "string" ? error.code : "internal_error",
});

export const createJsonResponse = (responseFactory, body, status = 200, extraHeaders = {}) =>
  responseFactory(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });

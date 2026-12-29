import connectDB from "./mongodb.js";
import {
  createSessionToken,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
} from "./auth.js";
import { authenticateUser } from "./auth-flow.js";
import { loginRequestSchema } from "./auth-form-schema.ts";
import { getAuthRateLimiter } from "./auth-rate-limit.js";
import { KeycloakAuthError } from "./keycloak-auth.js";
import { getSsoDirectGrantConfig } from "./sso.js";
import {
  createJsonResponse,
  getSafeErrorInfo,
  isSameOriginRequest,
} from "./auth-api-utils.js";

export const createLoginHandler = ({
  limiter,
  connectDatabase = connectDB,
  authenticate = (credentials) => {
    let config;
    try {
      config = getSsoDirectGrantConfig();
    } catch {
      throw new KeycloakAuthError("configuration_error");
    }
    return authenticateUser(credentials, { config });
  },
  createToken = createSessionToken,
  cookieOptions = getSessionCookieOptions,
  responseFactory = (body, init) => Response.json(body, init),
  setSessionCookie = (response, name, value, options) => {
    if (!response.cookies?.set) {
      throw new TypeError("The response adapter must support secure cookies.");
    }
    response.cookies.set(name, value, options);
  },
} = {}) => {
  return async (request) => {
    if (!isSameOriginRequest(request)) {
      return createJsonResponse(responseFactory, {
        message: "درخواست از مبدأ معتبر ارسال نشده است.",
      }, 403);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return createJsonResponse(responseFactory, {
        message: "اطلاعات واردشده معتبر نیست.",
      }, 400);
    }

    const parsed = loginRequestSchema.safeParse(body);
    if (!parsed.success) {
      return createJsonResponse(responseFactory, {
        message: "نام کاربری یا گذرواژه معتبر نیست.",
      }, 400);
    }

    let activeLimiter = limiter;
    let admission;
    try {
      activeLimiter ??= getAuthRateLimiter();
      await connectDatabase();
      admission = await activeLimiter.reserveLoginAttempt(parsed.data.loginId);
    } catch (error) {
      console.error("Login rate-limit check failed:", getSafeErrorInfo(error));
      return createJsonResponse(responseFactory,
        { message: "ورود در حال حاضر انجام نمی‌شود. کمی بعد دوباره تلاش کنید." },
        503,
      );
    }

    if (!admission.allowed) {
      return createJsonResponse(responseFactory,
        { message: "تعداد تلاش‌های ورود بیش از حد مجاز است. کمی بعد دوباره تلاش کنید." },
        429,
        { "Retry-After": String(admission.retryAfter) },
      );
    }

    let user;
    try {
      user = await authenticate(parsed.data);
    } catch (error) {
      const invalidCredentials =
        error instanceof KeycloakAuthError && error.code === "invalid_credentials";
      try {
        await activeLimiter.completeLoginAttempt(admission.reservation, {
          failed: invalidCredentials,
        });
      } catch (limitError) {
        console.error("Login rate-limit update failed:", getSafeErrorInfo(limitError));
        return createJsonResponse(responseFactory,
          { message: "ورود در حال حاضر انجام نمی‌شود. کمی بعد دوباره تلاش کنید." },
          503,
        );
      }

      if (invalidCredentials) {
        return createJsonResponse(responseFactory, {
          message: "نام کاربری یا گذرواژه نادرست است.",
        }, 401);
      }

      console.error("Keycloak login failed:", getSafeErrorInfo(error));
      if (error instanceof KeycloakAuthError && error.code === "configuration_error") {
        return createJsonResponse(responseFactory, {
          message: "تنظیمات ورود مستقیم Keycloak کامل نیست؛ فعال‌بودن Direct Access Grants و تنظیمات کلاینت باید بررسی شود.",
        }, 503);
      }
      return createJsonResponse(responseFactory,
        { message: "ورود در حال حاضر انجام نمی‌شود. کمی بعد دوباره تلاش کنید." },
        503,
      );
    }

    try {
      await activeLimiter.completeLoginAttempt(admission.reservation, { failed: false });
      const response = createJsonResponse(responseFactory, {
        user: { username: user.username },
      });
      setSessionCookie(
        response,
        SESSION_COOKIE_NAME,
        createToken(user.id, false),
        cookieOptions(request, false),
      );
      return response;
    } catch (error) {
      console.error(
        "App session creation after Keycloak login failed:",
        getSafeErrorInfo(error),
      );
      return createJsonResponse(responseFactory,
        { message: "ورود در حال حاضر انجام نمی‌شود. کمی بعد دوباره تلاش کنید." },
        503,
      );
    }
  };
};

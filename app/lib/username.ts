export const USERNAME_PATTERN = /^[\p{L}\p{N}][\p{L}\p{N}._-]{2,31}$/u;

export const normalizeUsername = (value: unknown): string =>
  typeof value === "string" ? value.normalize("NFKC").trim().toLowerCase() : "";

export const isValidUsername = (value: unknown): boolean =>
  USERNAME_PATTERN.test(normalizeUsername(value));

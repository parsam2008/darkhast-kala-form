# Research: Secure, Responsive Request Experience

## Decisions

### Keep request authorization in each server-side API operation

- **Decision**: Validate the existing signed session cookie for create, list, and delete, and include the session user ID in each database operation.
- **Rationale**: The application already provides a signed HTTP-only session and `getSessionUserId`; request access must be authorized on the server, not inferred from UI state.
- **Alternatives considered**: Client-only form hiding was rejected because callers can invoke API endpoints directly. A new auth framework was rejected because the existing session is already the identity source.

### Store request ownership and query by owner

- **Decision**: Persist an owner reference on each new request; index by owner and creation date. Query lists by owner and delete using both request ID and owner.
- **Rationale**: This enforces isolation in the database operation and supports per-user retrieval efficiently.
- **Alternatives considered**: Filtering all requests in the browser was rejected because it exposes other users' data. A global administrative role was not specified.

### Keep existing ownerless request documents inaccessible

- **Decision**: Do not backfill or expose existing documents without an owner; make the owner field mandatory for new saved requests.
- **Rationale**: No reliable account attribution exists for legacy records, and assigning them arbitrarily risks disclosure.
- **Alternatives considered**: Assigning all old requests to the first user or a guessed account was rejected as unsafe. A manual migration requires an independently approved owner mapping.

### Use existing responsive styling and UI patterns

- **Decision**: Use the installed Tailwind utilities and existing branded authentication style to refresh pages, form sections, and request listing with responsive, semantic layouts.
- **Rationale**: The project already uses Tailwind, Persian local fonts, RTL direction, and a polished auth view; consistency avoids new dependencies and preserves the brand.
- **Alternatives considered**: Adding a UI framework or replacing the existing styling system was rejected as unnecessary scope and bundle cost.

### Preserve route UX while returning safely after sign-in

- **Decision**: Carry an internal return path from the sign-in prompt and reject external destinations.
- **Rationale**: Signed-out users can continue the task they started without creating an open redirect.
- **Alternatives considered**: Always returning to the home page is simpler but breaks the user's original flow.

### Verify with current project tooling and repeatable browser checks

- **Decision**: Use the existing lint and TypeScript commands and document manual account/viewport scenarios; do not introduce a new test framework for this focused change.
- **Rationale**: `package.json` has no test script and the application has no test files. The constitution calls for existing quality commands where no appropriate test setup exists.
- **Alternatives considered**: Adding a test runner solely for this change would introduce new dependencies and configuration outside the current project pattern.

## References

- Installed Next.js App Router guides: `node_modules/next/dist/docs/app/getting-started/route-handlers.md`, `layouts-and-pages.md`, and `api-reference/components/link.md`.
- Existing project session helper: `app/lib/auth.js`.
- Existing request routes and model: `app/api/requests/route.js`, `app/models/Request.js`.
- Existing request form, list, and authentication views: `app/Form.tsx`, `app/Show-Requests/page.tsx`, `app/auth/AuthForm.tsx`.

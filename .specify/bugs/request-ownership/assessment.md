# Bug Assessment: Request ownership is not enforced

- **Slug**: request-ownership
- **Created**: 2026-12-16
- **Source**: pasted text
- **Verdict**: valid
- **Severity**: high

## Report (verbatim or summarized)

Requests must belong to a specific signed-in user. Users who are not logged in must be asked to log in before submitting a request. Each user must only be able to view their own requests; currently, another account can see requests that belong to someone else.

## Symptom

The request API currently permits anonymous request creation and returns the complete collection to any caller. A signed-in user can therefore see and delete requests created by other users, instead of only accessing their own requests.

## Reproduction

1. Submit a request without signing in; the API currently accepts it.
2. Sign in as one user and create a request, then sign in as another user.
3. Open `/Show-Requests` or call `GET /api/requests`; the second user receives the first user's request.
4. Call `DELETE /api/requests?id=<another user's request id>`; the API currently deletes by ID without checking ownership.

## Suspected Code Paths

- `app/api/requests/route.js:POST` — persists the submitted fields without reading or requiring the session cookie.
- `app/api/requests/route.js:GET` — queries all requests with `Request.find()`.
- `app/api/requests/route.js:DELETE` — deletes by request ID without an owner constraint.
- `app/models/Request.js` — request documents have no owner field.
- `app/lib/auth.js:getSessionUserId()` — validates the signed session token and can provide the authenticated user ID.
- `app/Form.tsx` — request submission has no signed-out user flow or login redirect.
- `app/Show-Requests/page.tsx` — displays the collection returned by the API and offers deletion.

## Root Cause Hypothesis

Request storage and API handlers predate or do not yet integrate the signed-session implementation. Because there is no persisted owner and no authorization filter, the API treats requests as globally accessible. Confidence: high.

## Proposed Remediation

**Preferred**: Require a valid session in each request API operation. Persist the session's user ID as the request owner, filter list queries by that owner, and delete with both the request ID and owner ID. Return an explicit unauthorized response when no valid session exists. Update the form experience to prompt signed-out visitors to log in and return them to the request form after authentication.

Update the request-list UI to handle unauthenticated responses clearly and provide a responsive, Persian RTL presentation. Add focused API coverage for anonymous access, per-user list isolation, and preventing deletion of another user's request.

**Files likely to change**:
- `app/api/requests/route.js`
- `app/models/Request.js`
- `app/Form.tsx`
- `app/Show-Requests/page.tsx`
- `app/auth/` (login flow, if needed)

**Tests to add or update**:
- Anonymous POST, GET, and DELETE requests are rejected.
- Authenticated POST records the authenticated owner, not a client-supplied owner.
- GET only returns the current user's requests.
- DELETE cannot remove another user's request.

## Risks & Considerations

- Existing request documents have no owner; decide whether to migrate/assign these records or keep them inaccessible to ordinary users.
- Authentication must be enforced server-side; hiding the form or navigation alone does not provide authorization.
- Ensure session-validation failures are not treated as anonymous success, and avoid caching personalized responses.
- Scope performance/UI improvements separately from access-control changes to keep behavior reviewable.

## Open Questions

- [NEEDS CLARIFICATION: Should existing requests without an owner be migrated to a particular account, or remain unavailable to normal users?]
- [NEEDS CLARIFICATION: Is there an administrator role that should retain access to all requests?]

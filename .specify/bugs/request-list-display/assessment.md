# Bug Assessment: Saved requests are missing from the user panel

- **Slug**: request-list-display
- **Created**: 2026-12-16
- **Source**: pasted text
- **Verdict**: likely valid, needs reproduction
- **Severity**: high

## Report (verbatim or summarized)

The user reports that a request is saved in the database but is not displayed in the user's panel.

## Symptom

A saved request is absent from `/Show-Requests`, although the user expects it to appear under the account that submitted it. The current browser view shows the signed-out prompt; it is not yet known whether the missing request was created before owner tracking was added or whether the user is signed in to the same account that submitted it.

## Reproduction

1. Sign in to the account that submitted the missing request.
2. Open `/Show-Requests` and observe that the request is absent.
3. Check `GET /api/requests` while signed in and compare the authenticated account ID with the saved request's `owner`.

[NEEDS CLARIFICATION: Was the missing request created before or after request ownership was introduced?]
[NEEDS CLARIFICATION: Is the user signed in to the same account that submitted it?]

## Suspected Code Paths

- `app/api/requests/route.js:105` — new requests use the session user ID as `owner`.
- `app/api/requests/route.js:137-147` — list retrieval filters strictly by `owner: session.userId`; ownerless or differently owned records will not be returned.
- `app/models/Request.js:5` — the model defines a required owner reference for new records; existing records are not automatically assigned one.
- `app/Show-Requests/page.tsx:43-65` — the page requests the current user's list and treats a successful empty response as an empty state.
- `app/Show-Requests/page.tsx:125-138` — an expired/missing session instead shows a sign-in prompt.

## Root Cause Hypothesis

The owner filter is necessary for privacy, but it means requests created before ownership was recorded are invisible to normal user accounts. The shared browser currently shows the signed-out state, which is another possible reason the user cannot view the panel. If the missing request was created after the ownership change and the user is signed in to the same account, the exact cause cannot be established without inspecting that request's owner and the authenticated user ID. Confidence: medium.

## Proposed Remediation

**Preferred**: Reproduce while signed in as the account that submitted the request, then compare the API's authenticated user ID with the stored request's `owner` (without exposing either identifier in user-facing responses). If the record is ownerless, do not expose it globally or assign it automatically; migrate only with an explicitly confirmed owner mapping. If it has an owner, correct the specific ownership/session mismatch while preserving owner-scoped reads.

**Files likely to change**:
- `app/api/requests/route.js`
- `app/Show-Requests/page.tsx`
- `app/models/Request.js` only if a data-migration or compatibility change is explicitly approved

**Tests to add or update**:
- A request created by an authenticated account appears in that same account's list.
- A request without an owner remains hidden from ordinary accounts unless an explicit migration maps it to an owner.
- A user signed in as a different account cannot see the request.
- The signed-out view clearly distinguishes the need to sign in from an authenticated empty list.

## Risks & Considerations

- Relaxing the owner filter can expose one user's private request to another user.
- Assigning legacy records without a reliable owner mapping can expose private data or associate requests with the wrong account.
- The shared browser is currently signed out; it cannot confirm the report's authenticated scenario without the user's credentials.

## Open Questions

- [NEEDS CLARIFICATION: Was the missing request submitted before or after owner tracking was deployed?]
- [NEEDS CLARIFICATION: Which account submitted it, and is the panel open under that same account?]
- [NEEDS CLARIFICATION: If the record predates owner tracking, what reliable mapping identifies its owner?]

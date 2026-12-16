# Tasks: Secure, Responsive Request Experience

**Input**: Design documents from `specs/001-request-workflow-ux/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: No test runner is configured. Verification uses the focused manual scenarios in `quickstart.md`, lint, and TypeScript checks.

## Phase 1: Setup

**Purpose**: Capture a before-state for responsive and performance comparisons.

- [x] T001 [P] Record the current route, viewport-overflow, and session-request baseline in `specs/001-request-workflow-ux/quickstart.md`.

---

## Phase 2: Foundational

**Purpose**: Provide a single account-session source for all routes and remove repeated header/session setup.

- [x] T002 Create a shared session provider with loading, signed-in, signed-out, and error states in `app/auth/AuthProvider.tsx`.
- [x] T003 Mount the provider and shared header in `app/layout.tsx`; remove duplicate header wrappers from `app/page.tsx`, `app/auth/page.tsx`, `app/About/layout.tsx`, `app/Contact/layout.tsx`, `app/FormServices/layout.tsx`, `app/Products/layout.tsx`, and `app/Show-Requests/layout.tsx` (depends on T002).

**Checkpoint**: A single shared application shell and session state are available before story-specific UI changes.

---

## Phase 3: User Story 1 - Manage my own requests (Priority: P1)

**Goal**: Only authenticated users can create, list, and delete their own requests.

**Independent Test**: Follow the account-isolation and signed-out scenarios in `specs/001-request-workflow-ux/quickstart.md` using two user accounts.

- [x] T004 Add required request ownership and an owner/creation-time index in `app/models/Request.js`; implement `Request._id`, `Request.owner` referencing `User._id`, and timestamps `Request.createdAt` and `Request.updatedAt` according to [data-model.md](data-model.md#user-account) and [data-model.md](data-model.md#request).
- [x] T005 Require a valid session in all handlers, create using the session owner, list only that owner's records, and delete with both request ID and owner in `app/api/requests/route.js`. Preserve the canonical constraints in [data-model.md](data-model.md#request): `Request.requestUnit`, `Request.requestDate`, `Request.commodityDescription`, `Request.quantity`, `Request.priceRange`, `Request.commodityUsage`, `Request.additionalDetails`, `Request.confirmations.requester`, `Request.confirmations.verifier`, `Request.confirmations.approver`, `Request.confirmations.deliverer`, and `Request.confirmations.recipient`; authenticate using `Session.authenticatedUserId` in [data-model.md](data-model.md#session). (depends on T004)
- [x] T006 Gate `app/Form.tsx` on the shared session state and update `app/auth/AuthForm.tsx` to return only to a validated internal `returnTo` path after sign-in, preserving the existing `User.username` rules in [data-model.md](data-model.md#user-account) (depends on T002, T003).
- [x] T007 Handle signed-out, loading, empty, and error states in `app/Show-Requests/page.tsx`, with a sign-in link that returns to the list (depends on T003, T005).
- [ ] T008 Verify anonymous access denial, account isolation, and owner-restricted deletion, and record results in `specs/001-request-workflow-ux/quickstart.md` (depends on T005, T006, T007).

**Checkpoint**: Request operations are private to the authenticated owner and the sign-in flow resumes the requested task.

---

## Phase 4: User Story 2 - Complete the request experience on any device (Priority: P2)

**Goal**: Present a polished, consistent Persian RTL experience throughout current routes, especially the form and request list.

**Independent Test**: Inspect all current routes at 360 px, 768 px, and 1280 px; complete the form and navigate the site using keyboard controls without page-level horizontal overflow.

- [x] T009 [P] Replace the fixed-width details table with responsive field cards and improve field labels in `app/CommodityDetails.tsx`.
- [x] T010 [P] Make requester/date inputs and confirmation fields reflow cleanly on small screens in `app/ApplicatorInformations.tsx` and `app/Confirmations.tsx`.
- [x] T011 [P] Remove the fixed-width details table and improve textarea sizing and focus feedback in `app/AdditionalDetails.tsx`.
- [x] T012 Restyle the authenticated form shell, section hierarchy, actions, and submitting/error states in `app/Form.tsx` (depends on T006, T009, T010, T011).
- [x] T013 Convert the request list to a responsive, readable layout with owner-scoped empty state and accessible delete controls in `app/Show-Requests/page.tsx` (depends on T007).
- [x] T014 Make the shared navigation usable on mobile, include request-list and sign-in actions in the mobile menu, and consume shared session state in `app/Header.tsx` (depends on T002, T003).
- [x] T015 Apply consistent page backgrounds, input focus visibility, overflow safety, and reduced-motion behavior in `app/globals.css`.
- [x] T016 Add a shared branded page shell in `app/InfoPage.tsx` and use it in the existing informational routes without inventing company facts in `app/About/page.tsx`, `app/Contact/page.tsx`, `app/FormServices/page.tsx`, and `app/Products/page.tsx` (depends on T003).

**Checkpoint**: All current routes retain Persian RTL and remain usable at the specified viewport sizes.

---

## Phase 5: User Story 3 - Navigate the request experience smoothly (Priority: P3)

**Goal**: Reduce repeated account checks and keep loading and failure states responsive without caching private data.

**Independent Test**: Use the quickstart performance profile for repeated navigation, verify session status is reused across route changes, and confirm request responses remain non-cacheable.

- [ ] T017 Review session and request loading in `app/auth/AuthProvider.tsx`, `app/Header.tsx`, `app/Form.tsx`, `app/Show-Requests/page.tsx`, and `app/api/requests/route.js`; remove measured redundant work while preserving personalized no-store responses (depends on T001, T002, T006, T007, T014).
- [ ] T018 Measure interactive-page timing across the route matrix under the specified 4G-equivalent profile and record results in `specs/001-request-workflow-ux/quickstart.md` (depends on T012, T013, T014, T015, T016, T017).

**Checkpoint**: The interactive page timing target and distinguishable loading/error states are verified.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Align operational documentation and run the complete feature verification.

- [ ] T019 Document owner-only request behavior and the handling of legacy ownerless records in `README.md` (depends on T005).
- [ ] T020 Run the responsive, privacy, and performance scenarios in `specs/001-request-workflow-ux/quickstart.md`, then run `npm run lint` and `npx tsc --noEmit`; fix any regressions in the touched source files (depends on T008, T018, T019).

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Independent baseline capture; T001 must precede measured optimization.
- **Foundational (Phase 2)**: T002 precedes T003; both unblock the UI stories.
- **User Story 1 (Phase 3)**: T004 precedes T005; T005, T006, and T007 precede the end-to-end privacy verification T008.
- **User Story 2 (Phase 4)**: Responsive form-section tasks T009-T011 can proceed in parallel; T012 integrates them. T013 depends on the story 1 request-list behavior. T014 depends on the shared shell/session provider. T015 is independent. T016 depends on the shell.
- **User Story 3 (Phase 5)**: T017 depends on the shared provider and authenticated workflow; T018 depends on completion of the page refresh and performance changes.
- **Polish (Phase 6)**: Documentation follows the API decision; final verification follows all story work.

### User Story Dependencies

- **User Story 1 (P1)**: Depends on the shared provider and shell (Phase 2).
- **User Story 2 (P2)**: Depends on the shared shell; the form and list styling also depend on their story 1 behaviors.
- **User Story 3 (P3)**: Depends on the session provider and request workflow, then measures the completed UI.

### Parallel Opportunities

- T001 and T002 can run in parallel because they touch separate documentation and source files.
- After T002/T003, T004 and T006 can proceed independently; T005 follows T004.
- T009, T010, T011, and T015 touch separate files and can proceed in parallel.
- T016 can proceed alongside the form-section styling after T003.
- API/manual privacy verification is sequential after T005-T007; final performance and quality checks are after all UI changes.

## Implementation Strategy

### MVP First

1. Complete T001-T003 to establish baseline and shared session state.
2. Complete T004-T008 to deliver and verify owner-only request access.
3. Stop and validate the privacy behavior before the visual redesign.

### Incremental Delivery

1. Deliver authenticated, owner-scoped request operations.
2. Refresh the form, list, navigation, and current informational pages for mobile and accessibility.
3. Measure performance, document the behavior, and run final checks.

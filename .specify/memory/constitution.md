# Darkhast Kala Project Constitution

## Core Principles

### I. Preserve Existing Contracts
Changes MUST be based on the relevant existing code and reuse its established
Next.js App Router, API, and MongoDB patterns. Keep changes focused and preserve
current behavior unless an approved specification explicitly changes it.

### II. Protect Users and Data
Validate untrusted input at system boundaries, keep secrets out of source
control, and expose only data required by the caller. Authentication MUST NOT
be treated as authorization; access rules must be defined before restricting
routes or data. Database errors must be reported clearly without hiding failures.

### III. Keep the Experience Persian-First and Accessible
User-facing flows MUST preserve the project's Persian, right-to-left experience,
responsive layout, and established visual language. Forms and controls MUST have
clear labels, keyboard-accessible interaction, and visible error feedback.

### IV. Verify the Requested Behavior
Changes MUST be checked with the smallest relevant existing tests and quality
commands. Add focused tests for new or corrected behavior when the repository
has an appropriate test setup. Where it does not, run available lint and
type-check commands and state any remaining verification limits.

### V. Prefer the Simplest Maintainable Change
Reuse existing helpers and conventions; add dependencies, abstractions, and
configuration only when the specification requires them. Keep types explicit,
errors visible, and documentation aligned with user-facing or operational
changes.

## Technical Constraints

- The application uses Next.js App Router, React, and TypeScript, with MongoDB
  accessed through Mongoose. Continue using the existing data-access and
  connection helpers.
- MongoDB and Mongo Express are provided for local development through Docker
  Compose. Local database configuration belongs in the ignored `.env.local`;
  production secrets must be supplied by the deployment environment.
- API and UI behavior are separate concerns. A signed-in session alone does
  not grant permission to access or modify a user's requests.
- Avoid new runtime dependencies unless an existing platform or project helper
  cannot satisfy the approved requirement.

## Development Workflow

- Use Spec Kit for planned work: establish the requested outcome with
  `/speckit-specify`, resolve important ambiguity with `/speckit-clarify`, then
  plan, create tasks, analyze consistency, implement, and converge as the
  scope warrants.
- For existing bugs, use the installed Bug Triage workflow to assess the cause,
  review the proposed fix, and verify it against the original symptom.
- Keep each specification bounded and compatible with the existing application;
  do not retroactively specify the entire codebase for an isolated change.
- Review generated specifications, plans, tasks, and implementation changes
  before proceeding to the next stage. Correct source artifacts when analysis
  finds gaps, rather than bypassing them.
- Before completion, report the verification performed and any limitations.

## Governance

This constitution guides specifications, plans, implementation, and review.
When a requirement conflicts with a principle, resolve the conflict explicitly
in the specification before implementation. Amendments require a documented
rationale and review of affected templates or active feature artifacts.

Use semantic versioning: PATCH for clarification, MINOR for added or materially
expanded guidance, and MAJOR for backward-incompatible governance changes.
Review compliance during Spec Kit analysis and convergence, and whenever code
review identifies a relevant deviation.

**Version**: 1.0.0 | **Ratified**: 2026-12-15 | **Last Amended**: 2026-12-15

# Project-wide Copilot instructions

- Read `.specify/memory/constitution.md` before planning non-trivial changes.
- For a new feature or substantial change, use the Spec Kit workflow in Copilot
  Chat: specify, clarify important ambiguity, plan, create tasks, analyze,
  implement, and converge. Run the skills one at a time and review each result.
- For a bug report, use `/speckit-bug-assess`, review its diagnosis, then use
  `/speckit-bug-fix` and `/speckit-bug-test` with the same slug.
- Keep each specification bounded. Do not retroactively specify the whole
  existing application for an isolated change, and do not use the full workflow
  for trivial edits or lookups.
- Preserve the existing Next.js, TypeScript, Mongoose, MongoDB, and Persian RTL
  conventions. Keep implementation changes focused and run the smallest
  relevant checks before reporting completion.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Local MongoDB with Docker

Start MongoDB and the Mongo Express web interface with Docker Desktop running:

```bash
docker compose up -d
```

- Mongo Express: [http://localhost:8081](http://localhost:8081)
- MongoDB connection URI: `mongodb://127.0.0.1:27017/darkhast`

## Run with Docker

The application and MongoDB can be started together with Docker Compose instead of
`npm run dev`:

```bash
docker compose up --build
```

Open [http://<server-ip>:3000](http://localhost:3000) in your browser. The image
runs the production server, so the SSO flow works over plain HTTP on a LAN
address. Set `SSO_REDIRECT_URI` and `SSO_POST_LOGOUT_REDIRECT_URI` in
`.env.local` to the exact origin you use (for example
`http://192.168.13.43:3000/api/auth/sso/callback`) and register those same
values with the identity provider. Compose supplies `.env.local` to the
container at runtime; it is not baked into the image.

For a public HTTPS deployment, remove
`SSO_ALLOW_INSECURE_REDIRECTS: "true"` from `compose.yaml`, switch the redirect
URIs to HTTPS, and set `APP_FORCE_HTTPS=true` (and `SESSION_COOKIE_SECURE=true`
if the TLS proxy does not send `X-Forwarded-Proto: https`). Keep
`SESSION_SECRET` and `SSO_CLIENT_SECRET` in `.env.local` only.

## User accounts

Authentication uses usernames and MongoDB. Passwords are stored as salted
`scrypt` hashes; the signed, HTTP-only session cookie is retained for 30 days
when “مرا به خاطر بسپار” is selected, or until the browser session ends
otherwise.

Add a private `SESSION_SECRET` of at least 32 bytes to `.env.local`. Generate
one in PowerShell with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Keep the secret out of source control and configure it in the deployment
environment as well. Restart the Next.js server after setting it.

## Request privacy

Each request is associated with the account that is signed in when it is
submitted. Accounts can only view or delete their own requests; the request API
rejects anonymous operations as well. Existing request records without an
owner remain stored but are not visible to ordinary accounts unless they are
manually attributed through an approved migration.

## GitHub Spec Kit

[GitHub Spec Kit](https://github.com/github/spec-kit) is an open-source toolkit
for spec-driven development with AI coding agents. It is a development
workflow, not an application dependency: it adds project guidance and templates
under `.specify/` and Copilot skills under `.github/skills/`. The project
principles live in
`.specify/memory/constitution.md`.

Use `/speckit-*` skills in Copilot Chat, one at a time, and review each result
before continuing. For a new feature, the usual flow is:

1. `/speckit-specify` — describe the user outcome and scope.
2. `/speckit-clarify` — resolve important open questions when needed.
3. `/speckit-plan` and `/speckit-tasks` — design the change and break it down.
4. `/speckit-analyze` — check the specification, plan, and tasks for gaps.
5. `/speckit-implement` — implement the reviewed tasks.
6. `/speckit-converge` — verify the implementation against the artifacts.

For a bug, use the installed Bug Triage workflow instead of treating it as a new
feature: `/speckit-bug-assess "symptom" slug=short-name`,
`/speckit-bug-fix slug=short-name`, then
`/speckit-bug-test slug=short-name`. Assessment, fix, and verification reports
are kept together in `.specify/bugs/<short-name>/`.

Feature artifacts are created in `specs/`. The existing application is not
retroactively re-specified; use a bounded specification for each new feature or
substantial change. The `specify` CLI is for setup and integration management,
not for running the `/speckit-*` skills. After installing it with
`uv tool install specify-cli`, verify the setup with `specify version` and
`specify check`. Open a new terminal if it cannot find the `specify` command.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

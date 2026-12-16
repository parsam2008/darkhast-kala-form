# Quickstart: Secure, Responsive Request Experience

## Prerequisites

- Node.js and the project dependencies installed.
- A MongoDB instance available to the app.
- `.env.local` configured with `MONGODB_URI` and a private `SESSION_SECRET` of at least 32 bytes.

## Before-state baseline

Captured on 2026-12-16 against the running local development server after the request-ownership fix and before the responsive redesign:

- Routes visited: `/`, `/auth`, `/Show-Requests`, `/FormServices`, `/Products`, `/About`, and `/Contact`.
- Viewport widths checked: 360 px, 768 px, and 1280 px. No page-level horizontal overflow was observed at these widths.
- Unthrottled local navigation reached `DOMContentLoaded` in approximately 253-628 ms. These local development timings do not represent the specified 4G performance target.
- The browser emitted repeated account-session `401` responses while navigating signed out, indicating repeated session checks; the header logo also emitted an image aspect-ratio warning.

## Start the application

1. If using the repository's local MongoDB, start it with `docker compose up -d`.
2. Start the app with `npm run dev`.
3. Open the app in a browser and create two distinct accounts using the sign-in page.

## Verify request ownership

1. In account A, create a request and confirm it appears in the request list.
2. Sign out and open the form or request list. Confirm a sign-in prompt appears and no request data is shown.
3. Sign in as account B. Confirm account A's request is absent.
4. Attempt to delete account A's request while signed in as account B. Confirm it remains available to account A.
5. In browser developer tools, make an unauthenticated request to each request operation. Confirm each is denied with `401`.
6. Confirm request list responses do not include owner identifiers and use `Cache-Control: no-store`.

## Verify responsive UX and accessibility

1. Inspect `/`, `/auth`, `/Show-Requests`, `/FormServices`, `/Products`, `/About`, and `/Contact` at viewport widths of 360 px, 768 px, and 1280 px.
2. Verify there is no page-level horizontal overflow, text remains readable in Persian RTL, and primary controls work with keyboard navigation.
3. Submit an invalid request and confirm validation is visible and entered values remain available; then submit a valid request and verify the success path.
4. Verify loading, empty, signed-out, and error states are visually distinct.
5. After sign-in, confirm the user returns to the form and can open their request list in no more than two navigation actions.

## Quality checks

Run `npm run lint` and `npx tsc --noEmit`.

For performance measurement, use the same 4G-equivalent profile for repeated runs: 10 Mbps download, 1 Mbps upload, and 100 ms latency. Record time to an interactive page and confirm the 90th percentile is at or below 2.5 seconds.

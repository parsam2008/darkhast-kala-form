# Request API Contract

All responses containing request data or request-operation errors use `Cache-Control: no-store`. The browser does not supply or select the request owner; the server derives it from the authenticated session.

## `POST /api/requests`

Creates a request for the current authenticated account.

- **Authentication**: Required.
- **Request body**: Existing request fields: `requestUnit`, `requestDate`, `commodityDescription`, `quantity`, `priceRange`, `commodityUsage`, optional `additionalDetails`, and `confirmations`.
- **Success**: `201` with `{ "message": string, "id": string }`.
- **Unauthenticated**: `401` with a Persian sign-in message.
- **Invalid input**: `400` with a Persian validation message.
- **Session validation or persistence error**: `500` with a Persian error message.

## `GET /api/requests`

Returns the current account's requests, newest first.

- **Authentication**: Required.
- **Success**: `200` with `{ "requests": Request[] }`; owner identifiers are not returned.
- **Unauthenticated**: `401` with a Persian sign-in message.
- **Session validation or persistence error**: `500` with a Persian error message.

## `DELETE /api/requests?id=<request-id>`

Deletes one request only when it belongs to the current account.

- **Authentication**: Required.
- **Success**: `200` with `{ "message": string }`.
- **Unauthenticated**: `401` with a Persian sign-in message.
- **Invalid identifier**: `400` with a Persian validation message.
- **Missing or other-account request**: `404` with the same response, avoiding disclosure of whether another account's identifier exists.
- **Session validation or persistence error**: `500` with a Persian error message.

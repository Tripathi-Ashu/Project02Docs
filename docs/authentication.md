# Authentication and tokens

The app has two distinct browser-facing identity flows. Keep their issuers, client configuration, callback paths and tokens separate.

## Keycloak OIDC for the React app

1. `AuthProvider` uses `src/auth/oidcConfig.js`.
2. Authority is `{VITE_KEYCLOAK_URL or current-origin /keycloak}/realms/{VITE_KEYCLOAK_REALM}`; client ID is `VITE_KEYCLOAK_CLIENT_ID`.
3. The client uses Authorization Code flow (`response_type: code`) with OIDC client PKCE behavior, scope `openid profile email`, automatic silent renew and `localStorage` user store.
4. `AuthGuard` redirects unauthenticated users to Keycloak with a same-origin `returnTo`, and sends the user back to that app route after sign-in.
5. If a Keycloak token expires and silent renew fails, the guard starts sign-in again.

The Vite `/keycloak` proxy and Nginx edge `/keycloak/` proxy are optional local routing patterns. Keycloak must be configured with the same external issuer/hostname and exact redirect URIs/web origins.

## Liferay OAuth PKCE for content APIs

`src/auth/liferayAuth.js` starts a separate Authorization Code + PKCE S256 flow at Liferay `/o/oauth2/authorize`. It stores verifier/state/return path in session storage, checks state on `/liferay/callback`, and POSTs the authorization code and verifier to `/o/oauth2/token`. The resulting access token is kept in module memory, not localStorage, and `liferayFetch` sends it to Liferay requests.

On missing/expired token it starts the login redirect. On one 401, it clears the token and retries once. A Liferay token is not a Keycloak token and should not be sent to the Spring gateway.

The separate `liferaySession.js` implements a portal session hop after a fresh Keycloak sign-in. This creates/refreshes Liferay's browser session using the configured Liferay sign-in mechanism. It has loop guards and session storage flags.

## Gateway token exchange for Spring APIs

For market-intelligence calls, `gatewayClient` reads the stored Keycloak access token and POSTs it as bearer auth to `/api/spend-insights/auth/token`. Per the gateway README, external Spring Boot returns `auth_token` and optionally `refresh_token`; the frontend caches `auth_token` in memory for 25 minutes. Business API requests use that token. A 401 triggers one fresh exchange/retry. The client translates 429/503 errors to user-facing messages.

The actual token endpoint implementation and token response fields are external to this repository; the gateway's JWT validators and route policy are included here.

## Gateway validation

- The token exchange path is validated against Keycloak JWKS and configured issuer, allowed `azp`, optional audience.
- Other `/api/**` requests are checked using configured Spring token JWKS or HS256 mode.
- Refresh path is permitted without a valid access token so a refresh token can be processed by the upstream backend; it is still rate-limited.
- The gateway strips caller-supplied `X-Gateway-Secret` and `X-User-Id`, injects its configured secret and authenticated principal ID, and adds `X-Correlation-Id`.

## Important config/security notes

- Register exact redirect URLs: app root for Keycloak; `${app-origin}/liferay/callback` for Liferay.
- Use public clients with PKCE in browser code; never embed a client secret in React.
- Keep real client secrets, shared gateway secret, Liferay proxy credentials and signing secrets out of git and Vite `VITE_*` values.
- Set HTTPS and issuer values consistently. Local `mkcert` certificates are development certificates, not public trust certificates.

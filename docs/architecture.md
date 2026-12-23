# System architecture

## Scope and deployable pieces

This workspace contains four source/deployment areas:

1. `govcon360-web`: React/Vite single-page application.
2. `api-gateway`: Spring Cloud Gateway and its Redis companion service.
3. `nginx-edge`: HTTPS edge proxy for the React app and optional Keycloak path.
4. `nginx-liferay/nginx-liferay`: separate HTTPS proxy for an external Liferay DXP server.

Keycloak, Liferay DXP, Spring Boot business APIs and their databases are not implemented here. They must be provisioned independently.

## Component diagram

```mermaid
flowchart TB
  U[Browser] -->|HTTPS app.react.local.com| E[Nginx edge]
  E --> SPA[React 19 / Vite SPA]
  E -. optional /keycloak proxy .-> KC[External Keycloak]
  SPA -->|OIDC Authorization Code + PKCE| KC
  SPA -->|PKCE token + /o/c/*| LP[Nginx Liferay HTTPS proxy]
  LP -->|HTTP upstream| LF[External Liferay DXP]
  SPA -->|/api/**; Keycloak exchange then Spring token| GW[Spring Cloud Gateway :8090]
  GW --> R[(Redis 7)]
  GW -->|forward /api/**| SB[External Spring Boot APIs]
  SPA -->|/lead-api/leadworkspaceitems| VP[Vite dev/preview proxy]
  VP -->|rewrite /o/c/leadworkspaceitems| LF
```

## Browser flow

1. Browser downloads the SPA, normally through the edge proxy.
2. `AuthProvider` initializes the OIDC client. `AuthGuard` sends an unauthenticated user to Keycloak and keeps the requested return path in OIDC state.
3. After Keycloak login, the app returns to the local React origin and renders the route under `AppLayout`.
4. A Liferay request uses the separate Liferay PKCE flow/token. A `/api/**` business request uses the gateway client, which exchanges the Keycloak token for a Spring API token. Lead Prospector uses the same-origin `/lead-api/...` route, which the configured Vite proxy maps to Liferay Objects.
5. Feature API modules map backend responses to frontend-friendly models; components render or update UI state.

## API boundaries

| Browser path / target | Frontend caller | Intended service |
|---|---|---|
| `https://liferay.react.local.com/o/c/clients`, `/o/c/blogs` | `accountsApi`, Blogs page via `liferayFetch` | Liferay DXP Objects |
| `/api/spend-insights/...`, `/api/entities/...` | `marketIntelApi` via `gatewayClient` | Gateway then external Spring Boot APIs |
| `/lead-api/leadworkspaceitems...` | `leadProspectorApi` using `fetch` | Vite proxy rewrites to Liferay Objects when Vite proxy is active |
| Downloads module functions | downloads API wrapper | Local mock handlers today |
| Administration request actions | request store/hooks | Local in-memory module state today |

An API path used in frontend code does not prove the corresponding external service exists or is deployed. Configure matching upstreams at the hosting edge in production.

## Gateway security and resilience

- Gateway checks `OPTIONS` and actuator/fallback routes under configured rules; it authenticates `/api/**` calls.
- Token exchange path uses a Keycloak JWT decoder with issuer/time and configured `azp` client checks (optional audience check).
- Other `/api/**` routes use Spring token validation: JWKS if `SPRING_JWT_MODE=JWKS` and URI configured, otherwise HS256.
- Gateway rate limits via Redis: general API 20 requests/sec with burst 40; refresh 2/sec with burst 5.
- A global filter removes incoming `X-Gateway-Secret` and `X-User-Id`, injects trusted values and a correlation ID, and logs path/status/latency.
- Circuit breaker has an 8-second timeout for the general Spring API route and a structured fallback.

The sample README describes upstream token issuance/refresh behavior; token semantics and the actual business endpoint response bodies are implemented in the external Spring Boot backend, not in this repository.

## Persistence / state

No application database service or schema is in this workspace. Redis stores gateway rate-limit state. The browser uses `localStorage` for OIDC state and the Liferay access token module keeps its access token in memory. Saved lead filters and administration changes use JavaScript module-level `Map` state in the current source and are not durable across reloads.

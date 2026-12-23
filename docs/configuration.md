# Configuration reference

Values below are variable names and purposes, not production secrets. Use `.env.local`/`.env` files excluded from git and replace all examples with local valid values.

## Frontend Vite (`govcon360-web/.env.local`)

### Browser-exposed `VITE_*` values

| Variable | Purpose |
|---|---|
| `VITE_KEYCLOAK_URL` | Browser-facing Keycloak base path/origin; default is current origin plus `/keycloak` |
| `VITE_KEYCLOAK_REALM` | Realm used in OIDC authority |
| `VITE_KEYCLOAK_CLIENT_ID` | Public OIDC client ID |
| `VITE_API_GATEWAY_URL` | Optional browser-facing gateway base URL; empty means same-origin `/api/...` |

Anything prefixed `VITE_` is bundled into client-side JavaScript and must be treated as public.

### Vite server/preview proxy values (not `VITE_*`)

| Variable | Purpose |
|---|---|
| `API_GATEWAY_BASE_URL` | Required by current `vite.config.js`; target for `/api/customer-content`, `/api/entities`, `/api/spend-insights` |
| `KEYCLOAK_PROXY_TARGET` | Target for `/keycloak` proxy in Vite |
| `LIFERAY_BASE_URL` | Target for `/api/clients` and `/api/blogs` rewrite rules; proxy code has a Liferay hostname default |
| `LIFERAY_USERNAME`, `LIFERAY_PASSWORD` | Optional Basic header for those Vite Liferay proxies |
| `LIFERAY_PROXY_SECURE` | Set to string `false` only when intentionally accepting an untrusted TLS certificate for local proxying |
| `LIFERAY_LEAD_BASE_URL` | Target for `/lead-api/leadworkspaceitems`; required when using Lead Prospector Vite proxy |
| `LIFERAY_LEAD_USERNAME`, `LIFERAY_LEAD_PASSWORD` | Optional Basic header for lead upstream |

The checked-in frontend `.env.example` does not currently list all values above. In particular, add `LIFERAY_LEAD_BASE_URL` and the optional lead credentials locally if that proxy is needed.

## API gateway (`api-gateway/.env`)

| Variable | Purpose |
|---|---|
| `SPRING_PROFILES_ACTIVE` | Optional dev profile; current profile adds an ngrok warning-bypass header |
| `KEYCLOAK_JWK_SET_URI` | Keycloak public signing keys, reachable from gateway container |
| `KEYCLOAK_EXPECTED_ISSUER` | Exact Keycloak `iss` claim expected by validator |
| `KEYCLOAK_ALLOWED_CLIENTS` | Allowed `azp` client IDs (comma-separated property binding) |
| `KEYCLOAK_EXPECTED_AUDIENCE` | Optional audience check |
| `SPRING_BOOT_BASE_URL` | External business API base URL, reachable from gateway container |
| `SPRING_AUTH_TOKEN_PATH` | Keycloak-token exchange path; default `/api/spend-insights/auth/token` |
| `SPRING_AUTH_REFRESH_PATH` | Refresh path; default `/api/spend-insights/auth/refresh` |
| `SPRING_JWT_MODE` | `JWKS` or fallback `HS256` mode for Spring API token validation |
| `SPRING_JWT_JWKS_URI` | Spring public JWKS endpoint when using JWKS mode |
| `SPRING_JWT_SECRET` | HS256 secret if that mode is explicitly used |
| `GATEWAY_SHARED_SECRET` | Secret injected as `X-Gateway-Secret` to the backend |
| `REDIS_HOST`, `REDIS_PORT` | Redis endpoint; Compose sets the host to `redis` and port 6379 |

## Nginx edge (`nginx-edge/.env`)

| Variable | Purpose |
|---|---|
| `DOMAIN` | Edge hostname/certificate prefix, sample `app.react.local.com` |
| `REACT_APP1_PRIMARY` | Primary SPA upstream host:port |
| `REACT_APP1_SECONDARY_LINE` | Optional literal Nginx `server ...;` line for another replica |
| `KEYCLOAK_UPSTREAM` | Keycloak host:port for `/keycloak/` |

The sample `.env.example` points the app upstream at dummy Compose test containers. Set it to the real app hosting target for a real frontend.

## Liferay Nginx (`nginx-liferay/nginx-liferay/.env`)

| Variable | Purpose |
|---|---|
| `LIFERAY_DOMAIN` | Public hostname and certificate prefix |
| `LIFERAY_UPSTREAM` | Liferay `host:port` reachable from Nginx (no scheme/path) |
| `REQ_RATE`, `REQ_BURST`, `CONN_LIMIT` | Per-IP request and connection limits |

## Frontend path routing map

| Incoming Vite path | Upstream / rewrite |
|---|---|
| `/api/clients...` | `LIFERAY_BASE_URL`, rewrite to `/o/c/clients...` |
| `/api/blogs...` | `LIFERAY_BASE_URL`, rewrite to `/o/c/blogs...` |
| `/api/customer-content...`, `/api/entities...`, `/api/spend-insights...` | `API_GATEWAY_BASE_URL`, path preserved |
| `/lead-api/leadworkspaceitems...` | `LIFERAY_LEAD_BASE_URL`, rewrite `/lead-api` to `/o/c` |
| `/keycloak...` | `KEYCLOAK_PROXY_TARGET`, path preserved |

These are Vite dev/preview server proxy entries, not automatically active in a static Nginx production deployment.

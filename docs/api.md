# API and integration reference

This file documents frontend request paths and the gateway routes present in the workspace. The Spring Boot business API and Liferay server are external, so the backend controller implementations and full response schemas are not available here.

## Frontend request clients

| Client / file | Base/path | Auth | Used by |
|---|---|---|---|
| `liferayFetch` (`src/auth/liferayAuth.js`) | `https://liferay.react.local.com` + Liferay path | Liferay PKCE bearer token | Accounts and Blogs |
| `gatewayFetch` (`src/shared/api/gatewayClient.js`) | `VITE_API_GATEWAY_URL` + `/api/**` | Exchanges Keycloak token, then Spring API bearer token | Market intelligence |
| direct fetch (`leadProspectorApi.js`) | `/lead-api/leadworkspaceitems` | Vite proxy can add configured Basic auth to upstream; browser function itself does not attach Liferay bearer token | Lead Prospector |
| downloads wrapper | Mock handler functions | None | Downloads page |

## Liferay Object paths

### Clients

`accountsApi` uses `/o/c/clients` through `liferayObjectUrl("clients", path)` and `liferayFetch`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/o/c/clients?page={page}&pageSize=200` | Fetch all available pages, then filter/page by B2B/B2C in the frontend |
| GET | `/o/c/clients/{id}` | Read account for edit/status toggle |
| POST | `/o/c/clients` | Create account from mapped form payload |
| PATCH | `/o/c/clients/{id}` | Edit account |
| PATCH | `/o/c/clients/{id}` with `{ clientStatus }` | Activate/deactivate; partial update |
| DELETE | `/o/c/clients/{id}` | Delete client |

### Blogs

The Blogs page calls Liferay Object collection `/o/c/blogs/` with paging and query parameters assembled by the page. Inspect `features/blogs/pages/Blogs.jsx` for exact current parameter names and table behavior; the collection and method are direct Liferay calls using `liferayFetch`.

### Leads (through configured Vite proxy)

The browser-side URL is `/lead-api/leadworkspaceitems`. In `vite.config.js`, it is rewritten to `/o/c/leadworkspaceitems` and sent to `LIFERAY_LEAD_BASE_URL`. A Basic `Authorization` header is added by the server-side Vite proxy only when both `LIFERAY_LEAD_USERNAME` and `LIFERAY_LEAD_PASSWORD` are present.

| Method | Browser path | Purpose |
|---|---|---|
| GET | `/lead-api/leadworkspaceitems/?page={n}&pageSize=100` | Fetch all lead pages; frontend deduplicates by ID |
| PATCH | `/lead-api/leadworkspaceitems/{leadId}` with `{ "isWorkspaceItem": true }` | Add lead to workspace |
| PATCH | same path with `{ "isWorkspaceItem": false }` | Remove lead from workspace |
| PATCH | same path with `{ "leadWorkspaceStatus": { "key": "InEvaluation" } }` | Change workspace status; supported status keys map from UI status |

Account code is validated in the frontend function signature, but current request URLs do not add it as a query parameter or path segment. Backend scoping therefore depends on the API behavior/authentication outside the visible frontend request.

## Spring API gateway paths

`api-gateway/src/main/resources/application.yml` routes `Path=/api/**` to `SPRING_BOOT_BASE_URL`. A more specific refresh route appears first. The React market-intelligence client uses these routes:

| Method | Path | Frontend caller |
|---|---|---|
| GET | `/api/spend-insights/awards` and `/.../{awardId}` | Awards list/detail |
| GET | `/api/spend-insights/solicitations` and `/.../{solicitationNumber}` | Solicitation list/detail |
| GET | `/api/spend-insights/contracts` and `/.../{contractNumber}` | Contract list/detail; optional `accountExternalReferenceCode` on detail |
| GET | `/api/spend-insights/vehicles` and `/.../{contractKey}` | Vehicle list/detail |
| GET | `/api/entities/vendors` | Vendor entity list |
| GET | `/api/entities/agencies` | Agency entity list |
| GET | `/api/entities/offices` | Office entity list |
| GET | `/api/entities/people` | People entity list |
| POST (documented gateway contract) | `/api/spend-insights/auth/token` | Exchange Keycloak access token for backend-issued Spring token |
| POST (documented gateway contract) | `/api/spend-insights/auth/refresh` | Refresh-token flow |

List query parameters assembled by `marketIntelApi` include `page`, `size`, `keyword`, `matchType`, filter field values and optional `{field}From` / `{field}To`, plus `sortBy` / `sortDir`. The exact response schema belongs to the external Spring API. Gateway configuration documents 20 req/s + burst 40 for general routes and 2 req/s + burst 5 for refresh.

Gateway routes are limited to `/api/**`; Liferay routes and the browser `/lead-api/...` path are not Spring gateway endpoints. `/actuator/health` is the gateway health route. The rate-limit key resolver uses authenticated JWT principal ID when available and otherwise the request client's remote IP.

## Mock / browser-memory integrations

- Downloads reads, delete and file retrieval call mock handlers.
- Administration requests begin from frontend-provided/mock initial data and keep edits/deletion/permissions in JS Maps.
- Saved lead filter operations keep data in a JS Map.

These are not durable APIs and have no server endpoints in this workspace.

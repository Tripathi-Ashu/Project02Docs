# Code guide

This guide maps the main source files to their responsibilities and shows where to start for common changes.

## App startup and routing

| File | Responsibility |
|---|---|
| `govcon360-web/src/main.jsx` | Mount React, OIDC `AuthProvider`, global CSS; special-case Liferay callback |
| `govcon360-web/src/app/App.jsx` | Place `AuthGuard` around the browser router |
| `govcon360-web/src/app/router.jsx` | Root routes, shared layout, feature route arrays and placeholders |
| `govcon360-web/src/app/layout/*` | Header, nav, logo, user menu, notifications, footer and layout |
| `govcon360-web/src/auth/AuthGuard.jsx` | Require valid Keycloak auth and coordinate token expiry/Liferay hop |
| `govcon360-web/src/auth/oidcConfig.js` | Keycloak authority/client/callback and return-path handling |

## Feature source map

| Feature | Route/page source | API/data source | Notes |
|---|---|---|---|
| Accounts | `features/accounts/routes.jsx`, `pages/` | `api/accountsApi.js`, `schema.js` | Liferay clients; models map backend and form/table values |
| Blogs | `features/blogs/routes.jsx`, `pages/Blogs.jsx` | `shared/api/liferayApi.js`, `auth/liferayAuth.js` | Liferay blogs Object collection |
| Customer content | `features/customer-content/routes.jsx`, `pages/` | `api/marketIntelApi.js`, `config/marketIntelConfig.js` | Spring gateway endpoints for market intelligence |
| Lead Prospector | `leadProspectorRoutes.jsx`, `pages/lead-prospector/`, `components/lead-prospector/` | `api/leadProspectorApi.js`, `api/savedLeadFilterApi.js`, `utils/` | Liferay Object via Vite proxy plus memory-only saved filters |
| Administration | `features/administration/routes.jsx`, `pages/` | `requestStore.js`, `hooks/useRequestActions.jsx` | Current request mutation/permissions state is in memory |
| Downloads | `features/downloads/routes.jsx`, `pages/` | `api/downloadsApi.js`, `mocks/handlers.js` | Local mock files/data; no configured server API |

## API and identity files

| File | Responsibility |
|---|---|
| `src/shared/api/gatewayClient.js` | Spring token exchange and `/api/**` fetch/JSON helpers |
| `src/shared/api/liferayApi.js` | Builds `/o/c/{collection}` paths |
| `src/auth/liferayAuth.js` | Liferay PKCE authorize/callback and bearer fetch wrapper |
| `src/auth/liferaySession.js` | Liferay browser portal session hop after Keycloak sign-in |
| `src/features/customer-content/api/marketIntelApi.js` | Market-intel list/detail URLs, response unwrapping and API errors |
| `src/features/customer-content/api/leadProspectorApi.js` | Lead list paging, workspace/status PATCH and category filtering |

## Gateway source map

| File | Responsibility |
|---|---|
| `api-gateway/src/main/java/com/company/gateway/ApiGatewayApplication.java` | Spring startup, config scan and rate-limit key resolver |
| `.../config/GatewaySecurityProperties.java` | Binds `gateway.security.*` values |
| `.../config/SecurityConfig.java` | JWT decoders, route authentication rules and CORS |
| `.../filter/CorrelationAndGatewaySecretFilter.java` | Strip/inject trusted headers; add correlation logging |
| `.../filter/FallbackController.java` | Structured fallback responses |
| `api-gateway/src/main/resources/application.yml` | Gateway route predicates, Redis limiters and circuit breaker |
| `api-gateway/src/main/resources/application-dev.yml` | Dev-only request header addition |

## Common changes

### Add a frontend route

1. Create the page/component under its feature folder.
2. Add a route to that feature's `routes.jsx` (or `leadProspectorRoutes.jsx`).
3. Confirm its route array is included in `src/app/router.jsx`.
4. Add shared navigation only if users should see a navigation link.

### Add a market-intelligence dataset

1. Define its endpoint, columns, filters and sort behavior in `customer-content/config/marketIntelConfig.js`.
2. Extend `customer-content/api/marketIntelApi.js` if the existing generic flow cannot handle it.
3. Ensure the external Spring API implements the matching path and response shape.
4. Route the path to the gateway in Vite and in the production hosting proxy.

### Change a Liferay Object field

1. Update form initial values/schema and the relevant wizard field component.
2. Update `toFormValues`, `toLiferayPayload` and/or `toRow` in `accountsApi.js` as appropriate.
3. Confirm field names/types, permissions and data in the external Liferay Object definition.

### Change gateway behavior

1. Update route/rate-limit properties in `application.yml`.
2. Update token and authorization policy in `SecurityConfig.java` when needed.
3. Update `GatewaySecurityProperties.java` for newly bound config.
4. Check backend shared-secret, user-ID and correlation expectations before changing filter behavior.

### Make feature data durable

Replace module-level Maps/mock handlers with a documented service API and loading/error states. The business backend contract and database schema must be supplied separately; neither is in this workspace.

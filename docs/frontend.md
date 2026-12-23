# Frontend guide

## Stack

- React 19 + React DOM 19
- React Router 8 (`createBrowserRouter`)
- Vite 8 + React plugin
- Tailwind CSS 4 via `@tailwindcss/vite`
- TanStack Query 5 (provider currently used in AccountsRoot)
- Formik + Yup for account forms and validation
- `react-oidc-context` and `oidc-client-ts` for OIDC
- Inter font package

## Startup path

`src/main.jsx` mounts React, wraps the app in `AuthProvider`, and loads global CSS. It skips Keycloak sign-in callback handling on `/liferay/callback` so Liferay's OAuth code is not processed as a Keycloak code. `src/app/App.jsx` places `AuthGuard` around `RouterProvider`.

`AuthGuard` checks the Keycloak authentication/token state, starts an OIDC redirect when needed, handles access-token expiry, and coordinates a one-time Liferay portal sign-in hop. It shows loading/error states before route content.

## Router and layout

`src/app/router.jsx` defines `/liferay/callback`, the root `AppLayout`, feature route arrays, placeholder routes and a not-found route. The root path redirects to `/accounts`. `AppLayout` supplies common header/navigation/footer around its child route.

## Feature pattern

Feature code is grouped under `src/features/<feature>/` with route registration, pages, components, API functions, hooks, config, utilities and mock handlers as needed. Pages compose feature components and call API modules. Shared auth/API helpers are in `src/auth` and `src/shared/api`.

## Frontend API helpers

- `gatewayClient.js`: requires paths starting `/api/`; exchanges Keycloak token for a Spring API token, sends authenticated JSON requests, retries a 401 once, and maps 429/503 failures to readable errors. Empty `VITE_API_GATEWAY_URL` means same-origin.
- `liferayAuth.js`: Liferay public client PKCE login, callback token exchange, bearer requests to the configured Liferay origin, and one 401 re-login attempt.
- `liferayApi.js`: constructs Liferay Object paths such as `/o/c/clients`.
- `leadProspectorApi.js`: direct same-origin `fetch()` to `/lead-api/leadworkspaceitems`; the Vite dev/preview server rewrites it to Liferay Objects.
- `downloadsApi.js`: wrapper around mocks; replace when a real download service contract is available.

## Forms and data handling

Accounts form uses Formik/Yup schemas and wizard components. `accountsApi` maps Liferay fields to row/form models and converts values back to Liferay payload fields. Market-intelligence mapping unwraps common backend envelopes and passes through abort signals. Lead mapping/filter/date utilities are in the customer-content `utils` directory.

Do not assume all forms use a server API. Administration request data and saved lead filters include in-memory stores and need durable backend integrations if persistence is required.

## Development workflow

```bash
npm ci
npm run dev
npm run lint
npm run build
npm run preview
```

`vite.config.js` exposes the server on port 5173, permits `app.react.local.com`, and proxies selected Liferay, gateway, lead and Keycloak paths. See [Configuration](configuration.md) because some proxy settings are server-only.

# Troubleshooting

## Frontend does not start

- Confirm `npm ci` completed and use a supported Node version.
- Current Vite config requires `API_GATEWAY_BASE_URL`; missing value throws during config startup even if you are not currently opening market-intelligence screens.
- If using the custom app hostname, ensure Vite `allowedHosts` and local DNS/hosts entry match.

## Login loops or callback errors

- Check Keycloak issuer, realm, client ID, app callback URI, Web Origin and browser-facing hostname.
- Keycloak code must return to the SPA origin. Do not process `/liferay/callback` as a Keycloak callback.
- For Liferay, check OAuth client redirect URI equals `${window.location.origin}/liferay/callback`, verify state/sessionStorage and allow the React origin in CORS.
- If Liferay login redirects repeatedly, check cookies, session-hop state and configured portal sign-in client.

## API request failures

- `Token API returned HTML instead of JSON`: likely request reached the SPA fallback instead of gateway; verify `VITE_API_GATEWAY_URL` or Vite/Nginx `/api` proxy.
- Gateway `401`: check which token type the path expects, issuer, allowed `azp`, JWKS URL and token expiry.
- Gateway `429`: rate limit is active; inspect caller retry loops and wait for the bucket to refill.
- Gateway `503`: inspect gateway circuit-breaker/upstream logs and `SPRING_BOOT_BASE_URL` connectivity.
- CORS errors: compare exact browser origin with gateway allowed origins and Liferay/Nginx CORS settings.
- Liferay `401`: the separate Liferay PKCE token may be absent/expired; confirm callback/token exchange works and inspect browser network requests.
- Liferay `502`: check `LIFERAY_UPSTREAM` from inside Nginx container network.

## Lead Prospector returns 404 or HTML

- The browser path is `/lead-api/leadworkspaceitems`, not a gateway `/api/...` endpoint.
- Set `LIFERAY_LEAD_BASE_URL` for Vite and restart it. Optional Basic auth needs both lead username and password.
- In production, add a server-side rewrite/proxy; Vite config is not included in the generated static `dist/` bundle.

## Nginx fails to start or returns 502

- Check certificate/key path and filename match the configured domain.
- Check Compose port ownership. Both Nginx sample projects bind host ports 80 and 443; they cannot run together unchanged on one host.
- Check upstream host/port is reachable from the Nginx container and DNS/network is configured.
- For edge proxy, remember current Compose starts dummy frontends. Set real upstream before expecting the GovCon360 app.

## Data appears to reset

Downloads and administration actions are mock/in-memory. Saved lead filters are in-memory. Their current state is not durable across browser reloads or server restart. Use a backend API/database integration for persistent behavior.

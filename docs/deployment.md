# Deployment guide

## Local topology

For development, run Vite on host port 5173 and the gateway + Redis in Docker. Keep Keycloak, Liferay DXP and the Spring Boot business API reachable at the configured addresses. Optionally front the app with Nginx edge and Liferay with its separate Nginx proxy.

```mermaid
flowchart LR
  Browser --> Edge[Nginx HTTPS edge]
  Edge --> Vite[Vite :5173 or static app upstream]
  Vite -->|/api/**| Gateway[Gateway :8090]
  Gateway --> Redis[(Redis)]
  Gateway --> Spring[Spring API upstream]
  Vite -->|Liferay Object paths| LiferayProxy[Nginx Liferay proxy]
  LiferayProxy --> Liferay[Liferay DXP]
```

## Container services

### Gateway

```powershell
cd api-gateway
Copy-Item .env.example .env
# Edit .env with real reachable upstreams/keys/secrets.
docker compose up -d --build
docker compose ps
Invoke-RestMethod http://localhost:8090/actuator/health
```

### Nginx edge

The Compose file is a proxy test rig with dummy React replicas by default. Before using it for the real app:

1. Set `DOMAIN` and install the matching certificate/key in the mounted `certs/` folder.
2. Set `REACT_APP1_PRIMARY` to a reachable real static-server/Vite upstream and adjust replicas.
3. Set the Keycloak upstream and forwarded-header expectations.
4. Verify port 80/443 are available and the hostname resolves to the Docker host.
5. Start Nginx and check `/nginx-health`, config and logs.

```powershell
docker compose up -d nginx-edge
docker compose logs -f nginx-edge
```

### Liferay proxy

Configure `.env`, certificate/key names and reachable `LIFERAY_UPSTREAM`, then run `docker compose up -d`. Apply the example forwarded-header properties in the actual Liferay system if it must generate correct HTTPS links. This proxy uses plain HTTP from Nginx to its upstream by default.

## Production routing checklist

- Put a publicly trusted TLS certificate and DNS name at the public edge; local mkcert certs are for local trust only.
- Route `/keycloak/` to the Keycloak service if same-origin Keycloak is desired.
- Route `/api/**` to the Spring gateway and expose only the intended origin.
- Route Liferay requests to the Liferay proxy or service. The frontend's PKCE code expects the browser-facing Liferay URL configured in `liferayAuth.js`.
- Route `/lead-api/leadworkspaceitems` to an equivalent server-side rewrite/proxy if using a static frontend server. Vite's proxy does not ship inside `dist/`.
- Do not send `/o/c/*` through the Spring gateway; gateway accepts Spring `/api/**` routes only.
- Use durable server endpoints for Administration and saved filters before relying on cross-session persistence; current code stores these in memory.
- Store secrets in a secret manager/host environment; do not ship Basic credentials in browser code.
- Configure CORS, OAuth issuer/client redirect URI, gateway upstream and backend shared-secret enforcement as one consistent deployment.
- Ensure `nginx-edge` and `nginx-liferay` do not collide on host ports 80/443.

## Operations and health

| Component | Check |
|---|---|
| Vite | Browser loads app and route deep links; inspect terminal for proxy errors |
| Nginx edge | `/nginx-health`, `docker compose ps`, `docker logs nginx-edge` |
| Liferay proxy | `/nginx-health`, Nginx logs, then a real Liferay page/API request |
| Gateway | `GET :8090/actuator/health`; container logs include correlation IDs and timings |
| Redis | Compose health check runs `redis-cli ping` |
| Spring/Liferay upstream | Verify from the proxy/gateway container network; local host reachability alone is insufficient |

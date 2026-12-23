# Local setup

## What is needed

- Node.js compatible with the installed Vite 8 toolchain and npm.
- Docker Desktop / Docker Compose for `api-gateway`, Redis and either Nginx proxy.
- Reachable Keycloak, Liferay DXP and Spring Boot business API services. These are external to this workspace.
- For local HTTPS hostnames, `mkcert`, a trusted local certificate and host-file/DNS entries.

## 1. Frontend

```powershell
cd govcon360-web
npm ci
Copy-Item .env.example .env.local
```

Edit `.env.local` using [Configuration](configuration.md). The current Vite config calls `apiGatewayProxy(env)` while loading, so `API_GATEWAY_BASE_URL` is required even when you only want to work on screens. Configure `KEYCLOAK_PROXY_TARGET`, Liferay URLs and lead proxy settings if those routes are needed. The current example file is incomplete for lead proxy configuration; see the variable list in Configuration.

Start and open:

```powershell
npm run dev
```

Vite listens on port 5173. `http://localhost:5173` is allowed by the gateway CORS configuration. For `https://app.react.local.com`, configure the Nginx edge host mapping, certificate, and real frontend upstream. The checked-in `nginx-edge/docker-compose.yml` currently starts dummy SPA containers for proxy tests; its `.env.example` points to those dummy containers.

## 2. API gateway and Redis

In a separate terminal:

```powershell
cd api-gateway
Copy-Item .env.example .env
```

Edit `.env` and supply valid `KEYCLOAK_JWK_SET_URI`, issuer/client, `SPRING_BOOT_BASE_URL`, Spring token JWKS URL (or explicitly selected HS256 secret) and a strong shared secret. Then:

```powershell
docker compose up -d --build
docker compose ps
Invoke-RestMethod http://localhost:8090/actuator/health
```

Expected health response is `status: UP`. Gateway does not provide the Spring Boot API itself; configure a separately running backend reachable from the gateway container.

## 3. Liferay HTTPS proxy (optional)

`nginx-liferay` is an independent proxy to a Liferay DXP server. Configure its `.env` with the Liferay host and port, create the certificate files expected by `LIFERAY_DOMAIN`, and start it with Docker Compose. The proxy only serves Liferay; it does not start Liferay.

**Port conflict:** `nginx-liferay` and `nginx-edge` each publish `80:80` and `443:443`. They cannot both bind the same host ports on one machine simultaneously. Use separate hosts, different host ports/domains with an intentional front proxy, or change the Compose bindings and routing.

## 4. Start order

1. Start/reach external Keycloak, Liferay and Spring Boot API services.
2. Start gateway + Redis if using `/api/**`.
3. Start Liferay proxy if using its HTTPS domain.
4. Start Vite frontend.
5. Start the edge proxy only after its upstreams and port ownership are configured.

## 5. Common commands

```bash
# frontend, inside govcon360-web
npm run dev
npm run build
npm run preview
npm run lint

# gateway, inside api-gateway
docker compose up -d --build
docker compose logs -f api-gateway
docker compose ps
```

Never put private credentials in `VITE_*` variables: Vite embeds `VITE_*` values in browser code. Server-side Vite proxy variables without the prefix remain server-side, but still use local ignored env files and avoid committing secrets.

# Infrastructure guide

## Nginx edge (`nginx-edge`)

- Nginx 1.27 Alpine container publishes host ports 80/443.
- Port 80 redirects to HTTPS. Port 443 uses the configured certificate and TLS/security snippet.
- `app.react.local.com` traffic goes to the `react_app_1` upstream; upstream config uses least-connections, keepalive and passive failover.
- `/keycloak/` can be proxied to `KEYCLOAK_UPSTREAM`.
- Provides `/nginx-health`, request/connection limits, forwarded headers and structured JSON access logs.
- Current Compose file starts two dummy SPA containers to exercise proxy behavior. Its sample upstream uses those containers, not the real React/Vite server.

## Nginx Liferay proxy (`nginx-liferay/nginx-liferay`)

- Separate Nginx 1.27 Alpine container for `liferay.react.local.com`.
- Publishes ports 80/443; redirects HTTP to HTTPS; proxies to `LIFERAY_UPSTREAM` over HTTP.
- Adds forwarded host/protocol/port/client/request headers, request and connection limits, large request/header buffers and 300-second upstream timeout.
- Handles OPTIONS preflight for the configured app origin and provides `/nginx-health`.
- The Nginx Compose service does not run or manage the Liferay DXP instance. Liferay forwarded-header settings are example files and must be copied/applied in the actual Liferay installation.

## API gateway (`api-gateway`)

Spring Cloud Gateway is a reactive WebFlux service on container port 8090. Compose builds it with Java 21 / Maven in the Dockerfile and runs a Redis 7 Alpine service. Redis health is checked before gateway startup. Gateway routes `/api/**` to `SPRING_BOOT_BASE_URL` and exposes health/info actuator endpoints.

Gateway concerns in this repo:

- OAuth2 resource server and dual JWT decoder selection (Keycloak on token exchange path; Spring token on other API paths).
- CORS for `https://app.react.local.com` and `http://localhost:5173`.
- Redis request rate limiting by authenticated principal or client IP (resolver is configured in YAML/Java bean setup; review the implementation before changing).
- Circuit breaker fallback route and 8-second time limiter.
- Global correlation/security-header filter and request log.

## Spring Boot

`api-gateway` depends on a separate Spring Boot service configured as `SPRING_BOOT_BASE_URL`, with a JWKS endpoint when using JWKS mode and API endpoints under `/api/**`. No business Spring Boot application/controllers/entities/database are in this workspace. Gateway dependencies include Spring Cloud Gateway, OAuth2 Resource Server, reactive Redis, Resilience4j circuit breaker and Actuator.

## Liferay DXP

The frontend expects Headless Object APIs, especially `clients`, `blogs` and `leadworkspaceitems`. Liferay user/client setup, Object definitions, permissions and persistent storage live on the external Liferay system. Neither Liferay nor its database is in this repository.

## Port and topology constraints

Both Nginx Compose files bind host `80:80` and `443:443`; only one can own each host port. A practical local setup can use one edge proxy with explicit routes, separate hosts/VMs, or changed published ports. The checked-in edge and Liferay setups are independent examples and are not automatically joined to one Docker network.

`host.docker.internal` is configured for containers to reach services on the Docker host. For container-to-container routing, services must share a Docker network and use the service DNS name.

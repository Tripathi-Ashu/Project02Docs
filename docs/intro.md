---
slug: /
title: GovCon360 documentation
---

# GovCon360 documentation

GovCon360 is a React single-page app for accounts, market intelligence, lead prospecting, administration, blogs and downloads. This site documents the workspace and the external services it depends on.

## Where to start

| You want to | Read |
|---|---|
| Run the project locally | [Setup](setup.md), then [Configuration](configuration.md) |
| Understand how the pieces connect | [Architecture](architecture.md) and [Authentication](authentication.md) |
| Change the code | [Code guide](code-guide.md) and [Features](features.md) |
| Deploy it | [Deployment](deployment.md) and [Infrastructure](infrastructure.md) |
| Fix a problem | [Troubleshooting](troubleshooting.md) |
| Know what is mocked or missing | [Implementation status](implementation-status.md) |

## Main parts

- `govcon360-web`: React/Vite frontend.
- `api-gateway`: Spring Cloud Gateway with Redis.
- `nginx-edge` and `nginx-liferay`: HTTPS proxies.
- Keycloak, Liferay DXP and the Spring Boot business API are external services.

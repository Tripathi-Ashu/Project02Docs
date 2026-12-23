# Folder structure

```text
Project02/
├── README.md                         # Project entry point
├── docs/                             # Project documentation
├── govcon360-web/                    # React + Vite frontend
│   ├── public/                       # Static public assets
│   ├── src/
│   │   ├── app/                      # App, router, layout, generic pages
│   │   ├── auth/                     # Keycloak OIDC + Liferay PKCE/session flows
│   │   ├── shared/api/               # Gateway and Liferay path helpers
│   │   └── features/
│   │       ├── accounts/             # Client list/forms/API/data
│   │       ├── administration/       # Request screens, hooks, memory store
│   │       ├── blogs/                # Blogs page/API flow
│   │       ├── customer-content/     # Market intel, lead prospector, filters
│   │       └── downloads/            # Download UI + mocks
│   ├── vite.config.js                # Dev/preview path proxies
│   └── package.json                  # Dependencies and scripts
├── api-gateway/                      # Java Spring Cloud Gateway + Redis Compose
│   ├── src/main/java/.../ApiGatewayApplication.java # Boot app + rate-limit key resolver
│   ├── src/main/java/.../config/     # JWT, CORS and security properties
│   ├── src/main/java/.../filter/     # Correlation/header filter + fallback controller
│   ├── src/main/resources/           # Gateway routes and profiles
│   ├── Dockerfile
│   └── docker-compose.yml
├── nginx-edge/                       # App/Keycloak HTTPS edge proxy + dummy SPA rig
│   ├── templates/                    # Domain/upstream template
│   ├── snippets/                     # TLS, proxy and security headers
│   └── docker-compose.yml
└── nginx-liferay/nginx-liferay/      # Liferay HTTPS reverse proxy
    ├── templates/                    # Liferay Nginx host template
    ├── liferay/                      # Example forwarded-header configs
    └── docker-compose.yml
```

## Frontend folders in more detail

- `src/app`: root provider, browser router, page shell and generic pages.
- `src/auth`: Keycloak configuration/guard/callback, Liferay PKCE helper and Liferay session hop.
- `src/shared/api`: gateway JSON/fetch helper and Liferay Object path builder.
- `features/accounts`: account routes, list/form components, account service mapping, validation, NAICS/SIC data.
- `features/customer-content`: market intelligence and Lead Prospector pages; API/config/hooks/utils/components.
- `features/administration`: request pages, add/edit forms, actions, dialogs and in-memory request store.
- `features/blogs`: Liferay-backed blog view plus SSO helper.
- `features/downloads`: status/table UI and current mock handlers.

The `api-gateway` source does not contain the Spring Boot domain API. The proxy folders do not contain the Keycloak or Liferay server source.

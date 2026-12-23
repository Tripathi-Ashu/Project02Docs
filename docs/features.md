# Features and routes

Routes below are relative to the app origin and usually render inside the shared `AppLayout`.

## Accounts

| Route | Use |
|---|---|
| `/accounts` | Account list with B2B/B2C selection, pagination, edit/delete/status actions |
| `/accounts/new` | Create client form |
| `/accounts/:id/edit` | Edit client form |

Data calls use Liferay Objects collection `clients`. `accountsApi` fetches pages, normalizes account fields, and sends create/edit/delete/status updates. The current status toggle sends only `clientStatus` as a partial PATCH. Account status updates are persisted by Liferay if the upstream accepts the contract.

## Customer content and market intelligence

| Route | Use |
|---|---|
| `/customer-content` | Customer-content feature landing page |
| `/data/:type` | Configured dataset list / filters |
| `/data/awards/:awardId` | Award details |
| `/data/solicitations/:solicitationNumber` | Solicitation details |
| `/data/vehicles/:contractKey` | Vehicle details |
| `/data/contracts/:contractNumber` | Contract details |

Configured market-intelligence endpoints include `/api/spend-insights/awards`, `/solicitations`, `/contracts`, `/vehicles` and `/api/entities/vendors`, `/agencies`, `/offices`, `/people`. Requests use `gatewayClient` and therefore require gateway token exchange and matching external Spring API routes.

## Lead Prospector

| Route | Use |
|---|---|
| `/lead-workspace` | Leads marked for workspace and status groups |
| `/find-and-nurture` | Lead discovery / nurture workflow |
| `/procurement-notices` | Procurement-notice leads |
| `/sam.gov-leads` | SAM.gov lead category |
| `/recompetes` | Recompete lead category |

The lead client fetches paginated `/lead-api/leadworkspaceitems` records and maps them into frontend lead models. Workspace operations patch `isWorkspaceItem` and `leadWorkspaceStatus`. Category pages filter the returned leads in the frontend. This route is rewritten by Vite's dev/preview proxy; production Nginx needs an equivalent route if the app is deployed as static assets.

Saved lead filter APIs are currently in-memory `Map` state scoped by account and page title; filter data is lost when the page/module reloads.

## Administration

Routes cover affiliate, demo, collaboration, contact and user-feedback request lists and creation forms; a generic request detail route is `/administration/requests/:requestType/:requestId`, with `/administration/emails` for email UI. The request store and permissions state are in browser memory. The current source does not establish a durable server API for these actions.

## Blogs and downloads

- `/blogs`: Liferay blogs Object collection.
- `/downloads`: current list/download/delete functions use `features/downloads/mocks/handlers.js`; no durable download API is configured.

## Other / placeholder routes

`/data-management`, `/commerce`, `/marketing-management`, `/marketing-accelerator`, `/small-business-data`, `/resource-center`, `/notifications` and `/profile` are placeholder title pages in the current top-level router. They are route placeholders rather than complete feature implementations.

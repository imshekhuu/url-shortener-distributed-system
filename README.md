# 🔗 URL Shortener — Distributed System

<p align="center">
  <strong>A URL shortener built with Node.js, TypeScript, Redis, PostgreSQL, MongoDB, Apache Kafka and Nginx.</strong>
</p>

<p align="center">
  <a href="https://github.com/imshekhuu/url-shortener-distributed-system">
    <img src="https://img.shields.io/badge/GitHub-Repository-black?logo=github" alt="GitHub repository" />
  </a>
  <img src="https://img.shields.io/badge/Node.js-TypeScript-green?logo=nodedotjs" alt="Node.js and TypeScript" />
  <img src="https://img.shields.io/badge/Apache-Kafka-black?logo=apachekafka" alt="Apache Kafka" />
  <img src="https://img.shields.io/badge/PostgreSQL-Database-blue?logo=postgresql" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Redis-Cache-red?logo=redis" alt="Redis" />
  <img src="https://img.shields.io/badge/Docker-Compose-blue?logo=docker" alt="Docker Compose" />
</p>

---

## 📖 Overview

A backend URL shortener split into services and run locally with Docker Compose.
Nginx routes requests to the replicated HTTP services, while Kafka decouples
redirect click events from analytics persistence.

> **Core idea:** serve redirects from Redis when possible and process click
> analytics asynchronously.

## ✨ Features

| Feature | Description |
| --- | --- |
| URL shortening | Creates unique short codes for valid HTTP/HTTPS URLs |
| Authentication | Local user registration and login with JWT access tokens |
| Redis caching | Caches URL lookups for redirects |
| Distributed rate limiting | Applies per-IP and authenticated-user limits across API replicas using Redis |
| Kafka analytics | Publishes click events for asynchronous processing |
| PostgreSQL | Stores short URLs and click analytics |
| MongoDB | Stores user accounts |
| Request validation | Validates user data and submitted URLs |
| Instance visibility | Response headers and structured logs identify the serving replica |
| Load balancing | Nginx distributes HTTP requests across service replicas |

## 🏗️ Architecture

```mermaid
flowchart LR
    C[Client / Postman] --> N[Nginx :3000]
    N -->|load balances| A[Auth service x4]
    N -->|load balances| S[Short URL service x4]
    N -->|load balances| R[Redirect service x4]
    A --> M[(MongoDB)]
    A -->|rate-limit counters| D[(Redis)]
    S --> P[(PostgreSQL)]
    S -->|rate-limit counters| D
    R -->|cache and rate-limit counters| D
    R -->|cache miss| P
    R -->|publish click| K[Kafka]
    K --> W[Click consumers x4]
    W -->|persist analytics| P
```

### Redirect flow

1. Nginx routes the short-code request to a redirect-service replica.
2. The redirect service looks up the code in Redis.
3. If it is not cached, the service reads the original URL from PostgreSQL and
   caches it.
4. The service publishes a click event to Kafka and returns a redirect.
5. A click-consumer instance records the event and updates click totals.

## 🛠️ Technology stack

Node.js · TypeScript · Express · Nginx · Docker Compose · PostgreSQL · MongoDB ·
Redis · Apache Kafka · pnpm

## 📁 Project structure

```text
.
├── apps/
│   ├── auth-service/
│   ├── click-consumer/
│   ├── redirect-service/
│   └── shortUrl-service/
├── infra/
│   └── nginx/
├── packages/
│   ├── rate-limiter/
│   ├── shared/
│   └── utils/
├── server/
│   └── .env.example
└── docker-compose.yml
```

Each application service has its own Dockerfile. The old monolithic server code
has been removed; `server/.env.example` is retained as the local Compose
environment template.

## 🚀 Getting started

### Requirements

- Docker Desktop running with Linux containers enabled
- Node.js and pnpm 12.21.0 for building locally
- Postman or `curl.exe` for API requests

### Configure environment

Run these commands from the repository root in PowerShell:

```powershell
if (-not (Test-Path server\.env)) {
  Copy-Item server\.env.example server\.env
}
notepad server\.env
```

Set different, long values for `ACCESS_TOKEN_SECRET` and
`REFRESH_TOKEN_SECRET`. The example PostgreSQL password is for local development
only. Do not commit `server/.env`.

### Build and start the full stack

```powershell
docker compose up --build --scale auth-service=4 --scale short-url-service=4 --scale redirect-service=4 --scale click-consumer=4 -d
```

Nginx is available at `http://localhost:3000`. Compose starts four replicas of
each application service; Nginx is a single local ingress. Check startup and
health:

```powershell
docker compose ps
docker compose logs -f nginx auth-service short-url-service redirect-service click-consumer
```

The API services share Redis-backed limits across replicas. Defaults are 10
authentication requests, 30 short-URL creations, and 120 redirects per client
IP per 60 seconds. Authenticated short-URL requests are keyed by user ID.
Override these defaults with `RATE_LIMIT_WINDOW_SECONDS`,
`AUTH_RATE_LIMIT_MAX_REQUESTS`, `SHORT_URL_RATE_LIMIT_MAX_REQUESTS`, and
`REDIRECT_RATE_LIMIT_MAX_REQUESTS` in `server/.env`.

Stop the containers without deleting the database volumes:

```powershell
docker compose down
```

## 🧪 Test the API

### Health check

In Postman, send:

- **Method:** `GET`
- **URL:** `http://localhost:3000/health`

Or use PowerShell:

```powershell
curl.exe -i http://localhost:3000/health
```

### Create a short URL

In Postman, send:

- **Method:** `POST`
- **URL:** `http://localhost:3000/api/url/createUrlWithoutUser`
- **Body:** **raw** → **JSON**

```json
{
  "fullUrl": "https://example.com/"
}
```

The response contains a `shortUrl` value. The response headers
`X-Service-Name` and `X-Service-Instance` tell you which service replica handled
the request.

Equivalent PowerShell command:

```powershell
curl.exe -i -X POST http://localhost:3000/api/url/createUrlWithoutUser `
  -H "Content-Type: application/json" `
  --data-raw '{"fullUrl":"https://example.com/"}'
```

### Follow a short URL

Use the returned code in a new request:

- **Method:** `GET`
- **URL:** `http://localhost:3000/YOUR_SHORT_CODE`

The response should be HTTP `302` and include a `Location` header. The
redirect service publishes a click event to Kafka.

### Test registration and authenticated URL creation

Register a test user (use a new email if it is already registered):

- **Method:** `POST`
- **URL:** `http://localhost:3000/api/auth/register`
- **Body:** **raw** → **JSON**

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "local-test-password"
}
```

The password must contain at least six characters. Copy the `accessToken` from
the response. Then send:

- **Method:** `POST`
- **URL:** `http://localhost:3000/api/url/createUrlwithUser`
- **Authorization:** **Bearer Token**, paste the access token
- **Body:** **raw** → **JSON**

```json
{
  "fullUrl": "https://example.org/",
  "customCode": "my-test-link"
}
```

`customCode` is optional and may contain 1-32 letters, digits, underscores, or
hyphens.

## 📊 Check replicas and logs

Repeat the short-URL create request and compare the `X-Service-Instance`
response headers to see Nginx distribute traffic across replicas. You can also
make repeated requests from PowerShell:

```powershell
1..8 | ForEach-Object {
  curl.exe -sS -D - -o NUL -X POST `
    http://localhost:3000/api/url/createUrlWithoutUser `
    -H "Content-Type: application/json" `
    --data-raw '{"fullUrl":"https://example.com/"}' |
    Select-String -Pattern '^X-Service-Instance:'
}
```

View structured HTTP logs and the Nginx `upstream` address:

```powershell
docker compose logs -f nginx auth-service short-url-service redirect-service
```

Click-consumer logs include the instance that processed each click:

```powershell
docker compose logs --tail=100 click-consumer
```

Inspect URL click totals with the example database credentials:

```powershell
docker compose exec postgres psql -U postgres -d url_shortener -c "SELECT short_code, clicks FROM short_urls;"
```

## ⚡ Load test with Autocannon

Only send load tests to your own local service. Redirect requests create Kafka
events that are persisted in PostgreSQL, so large tests also grow the database.
First confirm that the short code exists, then run a small test:

```powershell
npx --yes autocannon -c 25 -a 10000 http://localhost:3000/YOUR_SHORT_CODE
```

If the stack handles that test reliably, run one million requests total with
moderate concurrency:

```powershell
npx --yes autocannon -c 100 -a 1000000 http://localhost:3000/YOUR_SHORT_CODE
```

`-a` is the total request count and `-c` is the concurrency. `-R` is a
requests-per-second target: `-R 1000000 -d 60` targets up to 60 million requests,
not one million. Avoid starting with thousands of concurrent connections.
Monitor resource use and event processing in another terminal:

```powershell
docker compose stats
docker compose logs -f nginx redirect-service click-consumer
```

## 🧠 Engineering concepts

- Service-oriented architecture
- Repository pattern
- Cache-aside strategy
- Event-driven architecture
- Kafka producer-consumer groups
- Asynchronous analytics processing
- Nginx reverse proxy and load balancing
- Per-instance request logging

## 🔧 Local build and validation

```powershell
pnpm install --frozen-lockfile
pnpm build
docker compose config -q
```

The workspace currently provides build validation but does not define an
automated `test` script. Use the HTTP/Postman steps above for API testing.

## 🛣️ Possible next steps

- Add automated API and integration tests
- Add Kafka retries and a dead-letter queue
- Add metrics and distributed tracing
- Add production-grade database and Kafka high availability

---

<p align="center">
  <strong>Built with TypeScript, PostgreSQL, MongoDB, Redis, Kafka and Docker.</strong>
</p>

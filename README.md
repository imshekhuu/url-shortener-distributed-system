# URL Shortener Distributed System

## Run the full stack with Docker Compose

Requirements: Docker Desktop running Linux containers and pnpm 12.21.0 for local builds.

1. Create the local environment file:

   ```powershell
   Copy-Item server\.env.example server\.env
   ```

2. Edit `server\.env`. Set unique, long values for `ACCESS_TOKEN_SECRET` and
   `REFRESH_TOKEN_SECRET`. The example's PostgreSQL password is suitable only
   for local development.

3. Build and start the dependencies, four instances of each application service,
   and Nginx:

   ```powershell
   docker compose up --build --scale auth-service=4 --scale short-url-service=4 --scale redirect-service=4 --scale click-consumer=4 -d
   ```

   The services are also configured with four replicas in Compose. Nginx listens
   at `http://localhost:3000` and load-balances requests across the HTTP service
   replicas. The four click consumers share work through their Kafka consumer
   group.

4. Check status and follow the logs:

   ```powershell
   docker compose ps
   docker compose logs -f nginx auth-service short-url-service redirect-service click-consumer
   ```

Stop the stack without deleting persistent database volumes:

```powershell
docker compose down
```

## Test the API and replica routing

Check the ingress health:

```powershell
curl.exe -i http://localhost:3000/health
```

Create a short URL. The `X-Service-Instance` response header identifies the
short-URL container that handled the request:

```powershell
curl.exe -i -X POST http://localhost:3000/api/url/createUrlWithoutUser `
  -H "Content-Type: application/json" `
  --data-raw '{"fullUrl":"https://example.com/"}'
```

Repeat that request several times and compare `X-Service-Instance` values to
see Nginx distribute traffic across replicas. The backend also logs a JSON
`http_request` record with its service name, instance ID, status, and duration.
Nginx logs the selected backend address (`upstream=...`).

To register a user and test the auth service:

```powershell
curl.exe -i -X POST http://localhost:3000/api/auth/register `
  -H "Content-Type: application/json" `
  --data-raw '{"name":"Test User","email":"test@example.com","password":"local-test-password"}'
```

Use the `shortUrl` value from the create response to test redirects:

```powershell
curl.exe -i http://localhost:3000/SHORT_CODE
```

The redirect service publishes a click event to Kafka. Check the click-consumer
logs for `click_processed` entries and identify the consumer instance that
processed an event:

```powershell
docker compose logs --tail=100 click-consumer
```

With the example database credentials, inspect saved click counts with:

```powershell
docker compose exec postgres psql -U postgres -d url_shortener -c "SELECT short_code, clicks FROM short_urls;"
```

## Build and validate locally

Install workspace dependencies and compile all service packages:

```powershell
pnpm install --frozen-lockfile
pnpm build
docker compose config -q
```

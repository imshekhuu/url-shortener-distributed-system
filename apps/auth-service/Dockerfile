FROM node:24-alpine

WORKDIR /workspace
RUN corepack enable && corepack prepare pnpm@12.21.0 --activate
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm --filter "@url-shortener-distributed-system/auth-service..." build

ENV NODE_ENV=production
EXPOSE 3001
CMD ["pnpm", "--filter", "@url-shortener-distributed-system/auth-service", "start"]

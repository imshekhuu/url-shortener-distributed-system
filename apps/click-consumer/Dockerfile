FROM node:24-alpine

WORKDIR /workspace
RUN corepack enable && corepack prepare pnpm@12.21.0 --activate
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm --filter "@url-shortener-distributed-system/click-consumer..." build

ENV NODE_ENV=production
CMD ["pnpm", "--filter", "@url-shortener-distributed-system/click-consumer", "start"]

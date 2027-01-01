# syntax=docker/dockerfile:1
FROM node:26-alpine AS base
RUN npm install -g pnpm@11.29.1
WORKDIR /app

# ---- deps ----
FROM base AS deps
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY apps/web/package.json apps/web/
RUN pnpm install --frozen-lockfile --filter @portfolio/web...

# ---- build ----
FROM deps AS build
COPY apps/web apps/web
RUN pnpm --filter @portfolio/web build

# ---- runtime: nginx serves static + proxies /api to the api service ----
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runner
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
USER nginx
EXPOSE 8080

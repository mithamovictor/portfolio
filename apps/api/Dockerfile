# syntax=docker/dockerfile:1
FROM node:26-alpine AS base
RUN npm install -g pnpm@11.29.1
WORKDIR /app

# ---- deps: install workspace deps for api + shared ----
FROM base AS deps
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
RUN pnpm install --frozen-lockfile --filter @portfolio/api... --filter @portfolio/shared...

# ---- build: compile shared then api ----
FROM deps AS build
COPY packages/shared packages/shared
COPY apps/api apps/api
RUN pnpm --filter @portfolio/shared build && pnpm --filter @portfolio/api build

# ---- runtime ----
FROM node:26-alpine AS runner
RUN npm install -g pnpm@11.29.1
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages/shared/node_modules ./packages/shared/node_modules
COPY --from=build /app/packages/shared/dist ./packages/shared/dist
COPY --from=build /app/packages/shared/assets ./packages/shared/assets
COPY --from=build /app/packages/shared/package.json ./packages/shared/package.json
COPY --from=build /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
WORKDIR /app/apps/api
USER node
EXPOSE 3001
CMD ["node", "dist/main.js"]

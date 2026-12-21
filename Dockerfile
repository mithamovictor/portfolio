# Stage 1: Build
FROM node:26.15.0-alpine AS builder

WORKDIR /app

RUN apk add --no-cache libc6-compat

RUN npm install -g pnpm@11.29.1

COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml ./

# Install with shamefully-hoist to ensure overrides are applied
RUN pnpm install --frozen-lockfile --shamefully-hoist

COPY . .

RUN pnpm build

# Stage 2: Runtime
FROM node:26.15.0-alpine AS runner

WORKDIR /app

RUN npm install -g pnpm@11.29.1

ENV NODE_ENV=production

# Install only production dependencies with overrides applied
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml ./
RUN pnpm install --prod --frozen-lockfile --shamefully-hoist --ignore-scripts

# Create public directory if it doesn't exist in builder and copy it
RUN mkdir -p public
COPY --from=builder /app/public* ./public/
COPY --from=builder /app/.next ./.next

# Non-default public port (3100) — avoids exposing the app on :3000
ENV PORT=3100
EXPOSE 3100
# Run next directly — `pnpm start` triggers pnpm's dep verification,
# which reinstalls node_modules on every container boot (~2min delay).
CMD ["node_modules/.bin/next", "start", "-p", "3100"]

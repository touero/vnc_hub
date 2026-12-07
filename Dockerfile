# syntax=docker/dockerfile:1

# ---- Build stage: install dependencies, build the frontend, bundle the server ----
# Build always runs on the runner's native architecture (no QEMU): the output
# (dist/, dist-server/) is arch-independent JS, so cross-arch images just copy it.
# Also avoids missing esbuild/rollup native binaries on non-x64 platforms.
FROM --platform=$BUILDPLATFORM node:22-alpine AS build
WORKDIR /app

# Optional: npm proxy for build hosts whose network blocks direct registry access,
# e.g. docker build --build-arg NPM_PROXY=http://proxy.example.com:8080 -t vnc-hub .
ARG NPM_PROXY=""

# RUN npm config set registry https://registry.npmmirror.com && npm ci
COPY package.json package-lock.json ./
RUN if [ -n "$NPM_PROXY" ]; then \
      npm config set proxy "$NPM_PROXY" && npm config set https-proxy "$NPM_PROXY"; \
    fi && \
    npm ci

COPY tsconfig.json tsconfig.app.json tsconfig.server.json vite.config.ts index.html ./
COPY src ./src
COPY server ./server

RUN npm run build && npm run build:server

# ---- Runtime stage: Node + static assets + zero-dependency bundled server ----
FROM node:22-alpine
ENV NODE_ENV=production \
    VNC_HUB_SERVER_PORT=8787
WORKDIR /app

COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/dist-server ./dist-server

# Non-root user (bundled in the official node image)
USER node
EXPOSE 8787

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null "http://127.0.0.1:${VNC_HUB_SERVER_PORT}/api/health" || exit 1

CMD ["node", "dist-server/vnc-proxy.mjs"]

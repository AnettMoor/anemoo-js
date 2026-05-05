# ── Build stage ──────────────────────────────────────────────
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# ── Production stage ─────────────────────────────────────────
FROM node:20-alpine AS production

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=89

COPY package*.json ./
RUN npm ci --omit=dev

# Copy compiled JS + non-TS assets (schema.sql) from build stage
COPY --from=build /app/dist ./dist
COPY --from=build /app/src/db/schema.sql ./dist/db/schema.sql

# Create data directory for SQLite
RUN mkdir -p /app/data

EXPOSE 89

CMD ["node", "dist/index.js"]

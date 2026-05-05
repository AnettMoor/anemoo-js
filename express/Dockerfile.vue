# ── Vue frontend build ────────────────────────────────────────
FROM node:20-alpine AS vue-build

WORKDIR /app
COPY Vue1/package*.json ./
RUN npm ci
COPY Vue1/ .
RUN npm run build

# ── Express backend build ─────────────────────────────────────
FROM node:20-alpine AS express-build

WORKDIR /app
COPY express/package*.json ./
RUN npm ci
COPY express/ .
RUN npm run build

# ── Production ────────────────────────────────────────────────
FROM node:20-alpine AS production

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=90
ENV FRONTEND_DIR=./public

COPY --from=express-build /app/package*.json ./
RUN npm ci --omit=dev

# Compiled Express JS + non-TS assets (schema.sql)
COPY --from=express-build /app/dist ./dist
COPY --from=express-build /app/src/db/schema.sql ./dist/db/schema.sql

# Vue static build output
COPY --from=vue-build /app/dist ./public

# SQLite data directory
RUN mkdir -p /app/data

EXPOSE 90

CMD ["node", "dist/index.js"]

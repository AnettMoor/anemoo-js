# ── Vue frontend build ────────────────────────────────────────
FROM node:20-alpine AS vue-build

WORKDIR /app
COPY Vue1/package*.json ./
RUN npm ci
COPY Vue1/ .

# Build with empty VITE_API_BASE_URL so API calls use relative /api paths
# (nginx will proxy them to the Express API service)
ENV VITE_API_BASE_URL=
RUN npm run build

# ── Production (nginx) ────────────────────────────────────────
FROM nginx:alpine AS production

COPY --from=vue-build /app/dist /usr/share/nginx/html
COPY express/nginx-vue.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

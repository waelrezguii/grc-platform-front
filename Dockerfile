# Stage 1: build
FROM node:20-alpine3.21 AS builder
WORKDIR /app

# Install dependencies first (layer-cached until package files change)
COPY package*.json ./
RUN npm ci

COPY . .
RUN npx ng build --configuration production

# Stage 2: serve
# nginx-unprivileged runs as UID 101 (non-root) on port 8080 out of the box.
FROM nginxinc/nginx-unprivileged:1.27-alpine3.21

COPY --from=builder /app/dist/grccyber/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 8080

# syntax=docker/dockerfile:1.7

############################
# Builder stage (Node LTS)
############################
FROM node:22-alpine AS builder
WORKDIR /app

# Build-time API URL for Vite/CRA
ARG VITE_API_URL
ARG REACT_APP_API_URL
ARG PUBLIC_URL=/

ENV VITE_API_URL=${VITE_API_URL}
ENV REACT_APP_API_URL=${REACT_APP_API_URL}
ENV PUBLIC_URL=${PUBLIC_URL}

# Install dependencies using cached layers
COPY package.json package-lock.json* npm-shrinkwrap.json* ./
RUN npm ci --no-audit --no-fund

# Copy source
COPY . .

# Build the frontend (Vite outputs to dist by default)
RUN npm run build

############################
# Runtime stage (NGINX)
############################
FROM nginx:1.27-alpine AS runtime

# Provide a hardened NGINX config with SPA fallback and security headers
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Vite build output directory
ARG BUILD_DIR=dist
COPY --from=builder /app/${BUILD_DIR} /usr/share/nginx/html

# Expose HTTP port
EXPOSE 80

# Simple HTTP healthcheck using busybox wget
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1/ >/dev/null 2>&1 || exit 1

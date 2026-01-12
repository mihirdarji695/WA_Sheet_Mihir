# syntax=docker/dockerfile:1.7

# --- Base: Official Node LTS (alpine) for small image ---
FROM node:22-alpine AS base
WORKDIR /app

# Ensure production mode inside the container
ENV NODE_ENV=production

# Install a minimal init to handle PID 1 signals properly (optional but recommended)
RUN apk add --no-cache tini

# Copy lockfiles first to maximize layer caching for dependencies
COPY package.json package-lock.json* npm-shrinkwrap.json* ./

# Install only production dependencies (no devDependencies)
RUN npm ci --omit=dev --no-audit --no-fund

# Copy the rest of the application source
COPY . .

# Use non-root user provided by the Node image
RUN chown -R node:node /app
USER node

# Expose backend port
EXPOSE 5000

# Use tini as entrypoint; start the server using the start script
ENTRYPOINT ["/sbin/tini","--"]
CMD ["npm","start"]

# Build stage for SvelteKit
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY app/package*.json ./

# Install dependencies
RUN npm ci

# Copy app source
COPY app/ ./

# Build the application
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Install PocketBase dependencies
RUN apk add --no-cache ca-certificates

# Copy built app
COPY --from=builder /app/build ./build
COPY --from=builder /app/package*.json ./

# Install production dependencies only
RUN npm ci --production

# Copy PocketBase binary and migrations
COPY pb/pocketbase /usr/local/bin/pocketbase
COPY pb/pb_migrations ./pb_migrations
RUN chmod +x /usr/local/bin/pocketbase

# Create PocketBase data directory
RUN mkdir -p /pb_data

# Expose ports
EXPOSE 3000 8090

# Environment variables
ENV NODE_ENV=production
ENV POCKETBASE_URL=http://localhost:8090

# Copy startup script
COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

ENTRYPOINT ["docker-entrypoint.sh"]

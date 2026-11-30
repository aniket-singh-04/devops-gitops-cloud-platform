# Stage 1: Dependencies (install only production packages)
FROM node:26-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev --ignore-scripts

# Stage 2: Production Runner
# (No build step needed — this is a plain Node.js app with no transpilation)
FROM node:26-alpine AS runner
WORKDIR /app

# Copy production dependencies and application source
COPY --chown=node:node --from=deps /app/node_modules ./node_modules
COPY --chown=node:node package.json index.js app.js db.js ./

# Use non-root user for security
USER node

# Expose server port
EXPOSE 4444

# Run the application
CMD ["node", "index.js"]

# Multi-stage Dockerfile for FOCEYE Production Backend
FROM node:20-alpine AS builder

WORKDIR /app

# Install build dependencies
COPY package*.json tsconfig.json ./
RUN npm ci

# Copy source files and Firestore security rules
COPY src/ ./src/
COPY firestore.rules ./firestore.rules

# Build TypeScript
RUN npm run build

# Production Runner Stage
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5001

COPY package*.json ./
RUN npm ci --omit=dev

# Copy compiled backend and Firestore security rules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/firestore.rules ./firestore.rules

EXPOSE 5001

CMD ["node", "dist/index.js"]
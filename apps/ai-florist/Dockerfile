# 1. Base Stage: Install dependencies (isolated from root monorepo Prisma 6)
FROM node:20-slim AS installer
RUN apt-get update && apt-get install -y openssl curl && rm -rf /var/lib/apt/lists/*
WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma

RUN npm ci || npm install

# 2. Build Stage
FROM node:20-slim AS builder
RUN apt-get update && apt-get install -y openssl curl && rm -rf /var/lib/apt/lists/*
WORKDIR /app

COPY --from=installer /app/node_modules ./node_modules
COPY . .

# Build-time safe defaults (real values come from Coolify Environment Variables at runtime)
ENV NEXT_TELEMETRY_DISABLED=1

RUN npx prisma generate && npm run build

# 3. Runner Stage
FROM node:20-slim AS runner
RUN apt-get update && apt-get install -y openssl curl wget && rm -rf /var/lib/apt/lists/*
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3003
ENV HOSTNAME="0.0.0.0"
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/next.config.mjs ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma

RUN mkdir -p /app/public/uploads/orders && chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3003

CMD ["sh", "-c", "npx prisma db push --skip-generate && npm start -- -p 3003 -H 0.0.0.0"]

# ============================================
# MisGastos - Dockerfile para producción
# ============================================

# Etapa 1: Dependencias
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Instalar Bun
RUN npm install -g bun

# Copiar archivos de dependencias
COPY package.json bun.lock* ./
COPY prisma ./prisma/

# Instalar dependencias
RUN bun install --frozen-lockfile

# Etapa 2: Builder
FROM node:20-alpine AS builder
WORKDIR /app

# Instalar Bun
RUN npm install -g bun

# Copiar dependencias
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Variables de entorno para build
ENV DATABASE_URL="file:./db/custom.db"
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Crear directorio de base de datos y generar Prisma
RUN mkdir -p db && bun run db:generate

# Construir la aplicación
RUN bun run build

# Etapa 3: Runner (producción)
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Crear usuario no-root para seguridad
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copiar archivos necesarios
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/db ./db
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

# Crear directorio de base de datos con permisos correctos
RUN mkdir -p /app/db && chown -R nextjs:nodejs /app/db

# Copiar script de inicio
COPY --chown=nextjs:nodejs start.sh ./start.sh
RUN chmod +x ./start.sh

USER nextjs

EXPOSE 3000

CMD ["./start.sh"]

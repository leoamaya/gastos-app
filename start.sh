#!/bin/sh
# ============================================
# Script de inicio para Docker
# ============================================

echo "🚀 Iniciando MisGastos..."

# Ejecutar migraciones de Prisma si es necesario
echo "📦 Verificando base de datos..."
npx prisma db push --skip-generate 2>/dev/null || echo "Base de datos ya configurada"

# Iniciar la aplicación
echo "✅ Iniciando servidor..."
exec node server.js

# 💰 MisGastos

Aplicación elegante para monitorear y controlar tus gastos mensuales.

## 🚀 Despliegue con Docker

```bash
# Clonar repositorio
git clone https://github.com/leoamaya/gastos-app.git
cd gastos-app

# Construir y ejecutar
docker compose up -d

# ¡Listo! Abrir http://localhost:3000
```

## ✨ Características

- 📝 Registro fácil de gastos con clasificación automática
- 💳 Soporte para tarjetas de crédito y débito
- 📊 Gráficos de gastos por categoría y tendencia mensual
- 🗓️ Agrupación mensual de gastos
- ✏️ Edición y eliminación de gastos
- 🌙 Modo oscuro automático
- 📱 Diseño responsive

## 📋 Comandos útiles

```bash
docker compose up -d        # Iniciar
docker compose down         # Detener
docker compose logs -f      # Ver logs
docker compose restart      # Reiniciar
```

## 🛠️ Tecnologías

- Next.js 16 + TypeScript
- Tailwind CSS + shadcn/ui
- Prisma + SQLite
- Recharts

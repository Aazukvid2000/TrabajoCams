#!/bin/bash

# ============================================
# SCRIPT: Inicializar repositorio Git
# ============================================
# Uso: bash init-repo.sh <url-repositorio>

set -e

echo "🚀 Inicializando repositorio Git para CafeEvents"
echo "=================================================="
echo ""

# Verificar si se proporciona URL
if [ -z "$1" ]; then
    echo "⚠️  Uso: bash init-repo.sh <url-repositorio>"
    echo ""
    echo "Ejemplos:"
    echo "  bash init-repo.sh https://github.com/usuario/CafeEvents-interfaz.git"
    echo "  bash init-repo.sh git@github.com:usuario/CafeEvents-interfaz.git"
    echo ""
    exit 1
fi

REPO_URL=$1

# Paso 1: Copiar .env.example a .env.local
echo "📋 Paso 1: Crear archivo .env.local..."
if [ ! -f .env.local ]; then
    cp .env.example .env.local
    echo "   ✅ .env.local creado"
else
    echo "   ℹ️  .env.local ya existe"
fi

# Paso 2: Instalar dependencias
echo ""
echo "📦 Paso 2: Instalar dependencias..."
npm install 2>&1 | grep -E "(added|up to date)" || true
echo "   ✅ Dependencias instaladas"

# Paso 3: Inicializar Git (si no está inicializado)
echo ""
echo "🔧 Paso 3: Inicializar Git..."
if [ ! -d .git ]; then
    git init
    echo "   ✅ Repositorio Git inicializado"
else
    echo "   ℹ️  Repositorio Git ya existe"
fi

# Paso 4: Agregar remote
echo ""
echo "🔗 Paso 4: Conectar con repositorio remoto..."
if ! git remote | grep -q origin; then
    git remote add origin "$REPO_URL"
    echo "   ✅ Remote 'origin' agregado"
else
    echo "   ℹ️  Remote 'origin' ya existe"
fi

# Paso 5: Crear rama main
echo ""
echo "🌿 Paso 5: Crear rama principal..."
if [ -z "$(git branch -l main)" ] && [ -z "$(git branch -l master)" ]; then
    git checkout -b main
    echo "   ✅ Rama 'main' creada"
else
    echo "   ℹ️  Rama principal ya existe"
fi

# Paso 6: Agregar archivos
echo ""
echo "📝 Paso 6: Agregar archivos..."
git add .
CHANGES=$(git status --short | wc -l)
echo "   ✅ $CHANGES archivos agregados"

# Paso 7: Crear commit inicial
echo ""
echo "💾 Paso 7: Crear commit inicial..."
if [ $CHANGES -gt 0 ]; then
    git commit -m "Initial commit: Backend con API REST, BD MySQL y Docker" \
        -m "- API Routes para gestión de pedidos" \
        -m "- Schema Prisma con migraciones" \
        -m "- Docker Compose para MySQL" \
        -m "- Seed script con datos iniciales" \
        -m "- Cliente TypeScript para frontend" \
        -m "- Documentación completa"
    echo "   ✅ Commit inicial creado"
else
    echo "   ℹ️  No hay cambios para hacer commit"
fi

echo ""
echo "=================================================="
echo "✅ Repositorio inicializado correctamente"
echo "=================================================="
echo ""
echo "Próximos pasos:"
echo "  1. Levantar base de datos:"
echo "     docker-compose up -d"
echo ""
echo "  2. Ejecutar migraciones:"
echo "     npx prisma migrate dev --name init"
echo ""
echo "  3. Poblar datos iniciales:"
echo "     npm run seed"
echo ""
echo "  4. Hacer push al repositorio remoto:"
echo "     git push -u origin main"
echo ""
echo "  5. Iniciar servidor:"
echo "     npm run dev"
echo ""

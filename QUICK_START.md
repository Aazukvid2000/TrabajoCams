# 🚀 GUÍA COMPLETA: Docker + GitHub Setup

Instrucciones paso a paso para usar Docker y subir el proyecto a GitHub.

---

## PARTE 1: Setup Local con Docker

### 📋 Requisitos
- Docker Desktop instalado
- Node.js 18+ instalado
- Git instalado

### 🔧 Setup (5 minutos)

**Paso 1: Copiar variables de entorno**
```bash
cp .env.example .env.local
```

**Paso 2: Levantar MySQL con Docker**
```bash
docker-compose up -d
```

Verifica que está corriendo:
```bash
docker-compose ps
```

Deberías ver:
```
NAME              STATUS
cafe_events_db    Up (healthy)
```

**Paso 3: Instalar dependencias**
```bash
npm install
```

**Paso 4: Ejecutar migraciones**
```bash
npx prisma migrate dev --name init
```

Dirá "Create your first migration?" → responde **yes**

**Paso 5: Poblar con datos de prueba**
```bash
npm run seed
```

Deberías ver:
```
✅ 6 usuarios creados
✅ 8 mesas creadas
✅ 18 productos creados
```

**Paso 6: Iniciar servidor**
```bash
npm run dev
```

✅ **Servidor está en** http://localhost:3000

---

## PARTE 2: Subir a GitHub

### 📤 Pasos (10 minutos)

**Paso 1: Crear repositorio en GitHub**

1. Ve a https://github.com/new
2. **Repository name:** `CafeEvents-interfaz`
3. **Visibility:** Private ✅
4. **NO inicialices** con README, .gitignore, license
5. Click **"Create repository"**

Copiarás la URL que aparece (ej: `https://github.com/usuario/CafeEvents-interfaz.git`)

**Paso 2: Usar script automatizado**

En tu terminal, en la carpeta del proyecto:

```bash
bash init-repo.sh https://github.com/usuario/CafeEvents-interfaz.git
```

Reemplaza `usuario` con tu usuario de GitHub.

Este script:
- ✅ Inicializa Git
- ✅ Agrega el remote
- ✅ Crea rama main
- ✅ Hace primer commit

**Paso 3: Push al repositorio**

```bash
git push -u origin main
```

Primera vez tardará ~1 minuto (sube ~200MB)

**Paso 4: Verificar en GitHub**

1. Ve a https://github.com/usuario/CafeEvents-interfaz
2. Verifica que los archivos están
3. ✅ Que `.env` NO está visible

---

## PARTE 3: Uso Diario

### 🔄 Hacer cambios locales

```bash
# Ver cambios
git status

# Agregar todos
git add .

# Commit
git commit -m "Descripción clara del cambio"

# Push
git push origin main
```

### 📥 Traer cambios de otros

```bash
git pull origin main
```

### 🌿 Crear rama para feature

```bash
# Crear rama
git checkout -b feature/mi-caracteristica

# Hacer cambios y commits
git add .
git commit -m "feat: Mi característica"

# Push de rama
git push origin feature/mi-caracteristica

# En GitHub: Abrir Pull Request y merge
```

---

## PARTE 4: Comandos Útiles

### Docker

```bash
# Ver logs
docker-compose logs -f mysql

# Parar servicios
docker-compose down

# Parar y limpiar (⚠️ borra datos)
docker-compose down -v

# Acceder a MySQL directamente
docker-compose exec mysql mysql -u cafe_user -p cafe_events
# Password: cafe_password
```

### Prisma

```bash
# Ver BD en UI
npx prisma studio
# Abre http://localhost:5555

# Crear migración
npx prisma migrate dev --name nombre-migracion

# Reset BD (⚠️ borra todo)
npx prisma migrate reset

# Ver status
npx prisma status
```

### Git

```bash
# Ver historial
git log --oneline -5

# Ver cambios
git diff

# Deshacer último commit (local)
git reset --soft HEAD~1

# Ver remotes
git remote -v

# Cambiar remote
git remote set-url origin <nueva-url>
```

---

## ✅ Checklist de Setup Completado

- [ ] Docker instalado y funcionando
- [ ] `.env.local` creado
- [ ] BD MySQL levantada (`docker-compose up -d`)
- [ ] Dependencias instaladas (`npm install`)
- [ ] Migraciones ejecutadas
- [ ] Seed ejecutado
- [ ] Servidor iniciado (`npm run dev`)
- [ ] GitHub repositorio creado
- [ ] Primer push hecho
- [ ] Cambios visibles en GitHub

---

## 🆘 Troubleshooting

### Docker no inicia

```bash
# Reiniciar Docker
docker-compose restart mysql

# Ver logs
docker-compose logs mysql
```

### Puerto 3306 en uso

```bash
# Cambiar puerto en docker-compose.yml
ports:
  - "3307:3306"  # Usa 3307 local

# Actualizar .env.local
DATABASE_URL="mysql://cafe_user:cafe_password@localhost:3307/cafe_events"
```

### Git: "origin already exists"

```bash
git remote remove origin
git remote add origin <url>
```

### Prisma sync error

```bash
npx prisma migrate reset --force
npm run seed
```

---

## 📱 Para otros desarrolladores

Cuando alguien clone el repositorio:

```bash
# 1. Clonar
git clone https://github.com/usuario/CafeEvents-interfaz.git
cd CafeEvents-interfaz

# 2. Instalar
npm install

# 3. Copiar entorno
cp .env.example .env.local

# 4. Levantar BD
docker-compose up -d

# 5. Setup BD
npx prisma migrate dev
npm run seed

# 6. Iniciar
npm run dev
```

---

## 📚 Documentación Completa

- **[README.md](README.md)** - Presentación del proyecto
- **[README_DOCKER.md](README_DOCKER.md)** - Docker y estructura
- **[BACKEND_SETUP.md](BACKEND_SETUP.md)** - Setup backend
- **[API_REFERENCE.md](API_REFERENCE.md)** - Endpoints
- **[GITHUB_SETUP.md](GITHUB_SETUP.md)** - GitHub en detalle
- **[PRE_PUSH_CHECKLIST.md](PRE_PUSH_CHECKLIST.md)** - Antes de push

---

## 🎯 Siguientes Pasos

1. ✅ Setup local completado
2. ✅ GitHub configurado
3. **Próximos:**
   - Autenticación (JWT)
   - Más casos de uso (Cocina, Eventos)
   - Testing (Jest, E2E)
   - CI/CD (GitHub Actions)

---

**¡Listo! Tu proyecto está listo para desarrollo y colaboración. 🎉**

Última actualización: 15 de abril de 2026

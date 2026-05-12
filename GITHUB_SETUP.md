# 📤 Guía: Subir Proyecto a GitHub

Complete setup para subir **CafeEvents** a un repositorio en GitHub de forma correcta y segura.

---

## 1️⃣ Crear Repositorio en GitHub

### En GitHub.com:

1. **Inicia sesión** en tu cuenta GitHub
2. **Click en +** (esquina superior derecha) → **New repository**
3. **Nombre:** `CafeEvents-interfaz`
4. **Descripción:** Sistema de gestión de restaurante y eventos
5. **Privado** ✅ (Recomendado para código privado)
6. **NO inicialices con README, .gitignore o licencia** (los tenemos)
7. **Click "Create repository"**

Copiarás la URL que aparece (ej: `https://github.com/usuario/CafeEvents-interfaz.git`)

---

## 2️⃣ Preparar Proyecto Localmente

### Verificar estado

```bash
cd /path/to/CafeEvents-interfaz

# Ver estado Git
git status

# Ver remotes configurados
git remote -v
```

### Si YA está inicializado Git:

```bash
# Cambiar remote si es necesario
git remote remove origin
git remote add origin https://github.com/usuario/CafeEvents-interfaz.git

# Verificar
git remote -v
```

### Si NO está inicializado Git:

```bash
# Usar el script automatizado
bash init-repo.sh https://github.com/usuario/CafeEvents-interfaz.git
```

---

## 3️⃣ Hacer el Primer Push

```bash
# Asegurar que estamos en rama main
git branch -M main

# Ver cambios
git status

# Agregar todos los archivos
git add .

# Crear commit inicial
git commit -m "Initial commit: Backend con API REST, BD MySQL y Docker"

# Push al repositorio remoto
git push -u origin main
```

**⏳ Primera vez tardará un poco (sube ~200MB con node_modules)**

---

## 4️⃣ Verificar en GitHub

1. Abre tu repositorio: `https://github.com/usuario/CafeEvents-interfaz`
2. Verifica que todos los archivos estén presentes
3. ✅ Revisa que `.env` y `.env.local` NO estén (protegidos por .gitignore)

---

## 🔄 Flujo Diario de Trabajo

### Traer cambios remotos

```bash
git pull origin main
```

### Hacer cambios locales

```bash
# Ver cambios
git status

# Agregar cambios
git add .

# O archivos específicos
git add archivo.ts otro.tsx

# Commit con descripción
git commit -m "Descripción clara del cambio"

# Push
git push origin main
```

### Historial

```bash
# Ver últimos commits
git log --oneline -5

# Ver diff
git diff

# Ver diff de un archivo
git diff archivo.ts
```

---

## 🌿 Trabajar con Ramas (Recomendado)

### Crear rama para feature

```bash
# Crear y cambiar a rama
git checkout -b feature/nueva-funcionalidad

# Hacer cambios y commits
git add .
git commit -m "Agregar nueva funcionalidad"

# Push de la rama
git push origin feature/nueva-funcionalidad
```

### En GitHub:

1. Abre Pull Request (PR) desde la rama
2. Revisa cambios
3. Merge a `main`

### Eliminar rama local después

```bash
git checkout main
git branch -d feature/nueva-funcionalidad
```

---

## 🔒 Proteger .env

### ✅ Verificar que está en .gitignore

```bash
cat .gitignore | grep -E "^\.env"
```

Debe mostrar:
```
.env
.env.local
```

### Si accidentalmente subiste .env:

```bash
# NO elimines el archivo local
# Solo quitalo del tracking de Git
git rm --cached .env
git rm --cached .env.local

# Commit y push
git commit -m "Remove .env from tracking"
git push origin main
```

---

## 📚 Estructura en GitHub

Tu repositorio verá así:

```
CafeEvents-interfaz/
├── app/
├── modules/
├── lib/
├── prisma/
├── docker-compose.yml
├── .env.example          ← Variables (plantilla)
├── .gitignore            ← Archivos ignorados
├── README_DOCKER.md      ← Documentación
├── package.json
└── ...
```

**No verás:**
- ❌ `.env` (protegido por .gitignore)
- ❌ `.env.local` (protegido)
- ❌ `node_modules/` (descargable con npm install)
- ❌ `.next/` (generado en build)

---

## 🚀 Compartir Proyecto con Otros

### El nuevo desarrollador hace:

```bash
# Clonar
git clone https://github.com/usuario/CafeEvents-interfaz.git
cd CafeEvents-interfaz

# Instalar dependencias
npm install

# Copiar archivo de entorno
cp .env.example .env.local
# Editar .env.local con variables reales

# Levantar BD
docker-compose up -d

# Migraciones y seed
npx prisma migrate dev --name init
npm run seed

# Iniciar
npm run dev
```

---

## ⚠️ Cambios Sensibles

### NO subas nunca:

- ❌ `.env` (credenciales)
- ❌ `.env.local` (contraseñas)
- ❌ `node_modules/` (descargable)
- ❌ `.next/` (generado)
- ❌ Archivos de log
- ❌ Claves privadas

### Sí sube:

- ✅ `.env.example` (plantilla)
- ✅ Código fuente
- ✅ Documentación
- ✅ Configuraciones (tsconfig, eslint, etc.)

---

## 🔧 Configuración Git Local

### Opcional pero recomendado

```bash
# Configurar usuario (si no lo hiciste)
git config --global user.name "Tu Nombre"
git config --global user.email "tu@email.com"

# Alias útiles
git config --global alias.st status
git config --global alias.co checkout
git config --global alias.br branch
git config --global alias.ci commit

# Ver configuración
git config --list
```

---

## 📋 Checklist Final

- ✅ Repositorio creado en GitHub
- ✅ `.gitignore` configurado
- ✅ `.env.example` presente
- ✅ `.env` no versionado
- ✅ Primer commit hecho
- ✅ Push a main completado
- ✅ Documentación incluida
- ✅ Docker compose incluido
- ✅ Package.json con scripts

---

## 🆘 Problemas Comunes

### "fatal: remote origin already exists"

```bash
git remote remove origin
git remote add origin <nueva-url>
```

### "Please commit your changes before merging"

```bash
git add .
git commit -m "Cambios locales"
git pull origin main
```

### Subí .env por accidente

```bash
git rm --cached .env
git commit -m "Remove .env"
git push
# Cambiar credenciales en los servicios
```

### Quiero deshacer último commit

```bash
git reset --soft HEAD~1  # Deshacer pero guardar cambios
# o
git reset --hard HEAD~1  # Deshacer y perder cambios
```

---

## 📞 Recursos

- **GitHub Docs:** https://docs.github.com/en/repositories
- **Git Guide:** https://git-scm.com/doc
- **GitHub CLI:** https://cli.github.com/

---

**¡Listo! Tu proyecto está en GitHub y compartible. 🎉**

# ✅ Pre-Push Checklist

Usar este checklist **antes de hacer push** a GitHub para asegurar que todo es seguro y esté correcto.

---

## 🔒 Seguridad

- [ ] `.env` NO está en staging (`git status | grep .env`)
- [ ] `.env.local` NO está en staging
- [ ] `node_modules/` NO está en staging
- [ ] Ningún archivo `.key` o `.pem` en staging
- [ ] Verificar `.gitignore` tiene `.env*` y archivos sensibles

```bash
# Verificar
git status
grep "\.env" .gitignore
```

---

## 📦 Dependencias

- [ ] `npm install` ejecutado sin errores
- [ ] `package-lock.json` está presente
- [ ] No hay paquetes no utilizados
- [ ] Todas las dependencias tienen versiones pinned

```bash
# Limpiar
npm ci  # Instalar versiones exactas
npm prune  # Remover no utilizados
```

---

## 🗄️ Base de Datos

- [ ] `prisma/schema.prisma` está actualizado
- [ ] No hay migraciones sin nombrar
- [ ] Archivo `prisma/seed.ts` está present e
- [ ] `DATABASE_URL` usa `.env.local` (no hardcodeado)

```bash
# Verificar
ls prisma/migrations/
npx prisma validate
```

---

## 🔧 Código

- [ ] No hay archivos `console.log()` en producción
- [ ] No hay `TODO` sin contexto
- [ ] No hay comentarios innecesarios
- [ ] Código sigue el formato de ESLint
- [ ] No hay variables no utilizadas

```bash
# Linter
npm run lint

# Revisar cambios
git diff
```

---

## 📝 Documentación

- [ ] `README.md` actualizado
- [ ] `.env.example` tiene todas las variables
- [ ] Archivos de documentación están actualizados
- [ ] Ejemplos de API están correctos

```bash
# Verificar que tiene
ls -la | grep -E "README|\.env\.example|BACKEND|API"
```

---

## 🧪 Testing

- [ ] Los tests pasan (si existen)
- [ ] No hay warnings en logs
- [ ] API endpoints responden correctamente

```bash
# Prueba rápida
npm run dev &
bash test-api.sh
```

---

## 📂 Archivos Importantes

Verificar que están presentes:

- [ ] `package.json` con scripts correctos
- [ ] `tsconfig.json` configurado
- [ ] `next.config.ts` si es necesario
- [ ] `docker-compose.yml` para DB
- [ ] `.gitignore` actualizado
- [ ] `.eslintrc` o similar

```bash
ls -la | grep -E "package.json|tsconfig|next.config|docker-compose|.gitignore|.eslintrc"
```

---

## 🚀 Antes del Push

```bash
# 1. Ver todos los cambios
git status
git diff

# 2. Agregar archivos
git add .

# 3. Revisar staging
git status

# 4. Commit
git commit -m "Descripción clara"

# 5. Antes de push, traer cambios remotos
git fetch origin
git rebase origin/main  # O merge

# 6. Si todo OK, push
git push origin main
```

---

## 🎯 Commit Message Estándar

```
[tipo]: Descripción corta

Descripción más larga si es necesario.
- Cambio 1
- Cambio 2
```

**Tipos:**
- `feat:` Nueva característica
- `fix:` Bug fix
- `docs:` Cambios en documentación
- `style:` Formato de código
- `refactor:` Refactorización
- `perf:` Performance
- `test:` Tests
- `chore:` Mantenimiento

**Ejemplos:**
```
feat: Agregar endpoint de pedidos

fix: Corregir validación de mesa

docs: Actualizar BACKEND_SETUP.md

chore: Actualizar dependencias
```

---

## 🔄 Después del Push

- [ ] Verificar en GitHub que se vea todo correctamente
- [ ] Revisar que `.env` NO está en historial
- [ ] Chequear que node_modules NO está
- [ ] Comprobar que documentación está presente

```bash
# Ver commit en línea
git log --oneline -5
```

---

## ⚠️ Errores Comunes

### "node_modules está en el push"

```bash
# Deshacer
git reset HEAD~1
rm -rf node_modules
git add .
git commit -m "Remove node_modules"
git push -f
```

### ".env fue subido"

```bash
# Cambiar credenciales inmediatamente
# Entonces:
git rm --cached .env
git commit -m "Remove .env from tracking"
git push
```

### "Commit incompleto"

```bash
# Ver commit anterior
git log --oneline -3

# Enmendar
git add .
git commit --amend --no-edit
git push -f  # Solo si no fue pull request
```

---

## 📋 Checklist Final

- [ ] ✅ Seguridad: Sin credenciales en staging
- [ ] ✅ Código: Sin console.log() en prod
- [ ] ✅ Tests: Sin breaking changes
- [ ] ✅ Docs: Documentación actualizada
- [ ] ✅ Commit: Mensaje claro y descriptivo
- [ ] ✅ Push: Verificado en GitHub

---

**Si pasaste todos los checks = 🟢 LISTO PARA PUSH**

---

Última actualización: 15 de abril de 2026

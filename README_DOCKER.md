# 🏢 CafeEvents - Sistema de Gestión de Restaurante y Eventos

Sistema integral para gestionar pedidos, eventos, cocina, finanzas y más en un restaurante/café. Construido con **Next.js 16**, **Prisma ORM**, **MySQL** y **Docker**.

---

## 📋 Características

✅ **Sistema Modular** - Arquitectura basada en dominios (Ventas, Cocina, Eventos, Finanzas, Admin)  
✅ **API REST** - Next.js API Routes completamente tipadas  
✅ **Base de Datos Relacional** - MySQL con Prisma ORM  
✅ **Auditoría** - Registro de todas las operaciones  
✅ **Múltiples Roles** - Mesero, Chef, Cajero, Contador, Gerente, Admin  
✅ **Docker Ready** - Setup con un solo comando  
✅ **TypeScript** - Código 100% tipado  
✅ **Datos de Prueba** - Seed script incluido  

---

## 🚀 Inicio Rápido

### Requisitos

- **Docker** y **Docker Compose**
- **Node.js** 18+ (para desarrollo)
- **Git**

### 1. Clonar el repositorio

```bash
git clone <url-repo>
cd CafeEvents-interfaz
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

```bash
# Copiar plantilla de entorno
cp .env.example .env.local
```

El archivo `.env.local` ya contiene los valores por defecto para Docker.

### 4. Levantar base de datos con Docker

```bash
docker-compose up -d
```

Esto levanta:
- 🐳 **MySQL 8** en puerto 3306
- 💾 Volumen persistente `mysql_data`
- 🏥 Health check automático

### 5. Ejecutar migraciones

```bash
npx prisma migrate dev --name init
```

### 6. Poblar datos iniciales

```bash
npm run seed
```

Crea:
- 6 usuarios (con roles)
- 8 mesas
- 18 productos
- 2 pedidos de ejemplo

### 7. Iniciar servidor de desarrollo

```bash
npm run dev
```

Accede a:
- **App:** http://localhost:3000
- **API:** http://localhost:3000/api/...

---

## 🛠️ Comandos Principales

```bash
# Desarrollo
npm run dev              # Inicia servidor en modo desarrollo

# Base de datos
npm run seed             # Pobla BD con datos iniciales
npx prisma migrate dev   # Ejecuta migraciones
npx prisma studio       # Visualiza datos en UI (http://localhost:5555)
npx prisma db push      # Sincroniza schema con BD (sin migraciones)

# Build y producción
npm run build            # Compila para producción
npm run start            # Inicia servidor de producción

# Testing
npm run test             # Ejecuta pruebas
bash test-api.sh         # Prueba todos los endpoints

# Linting
npm run lint             # Verifica código
```

---

## 🐳 Docker Compose

### Levantar servicios

```bash
docker-compose up -d
```

### Ver logs

```bash
docker-compose logs -f mysql
```

### Detener servicios

```bash
docker-compose down
```

### Limpiar volúmenes (⚠️ borra datos)

```bash
docker-compose down -v
```

### Acceder a MySQL directamente

```bash
docker-compose exec mysql mysql -u cafe_user -p cafe_events
```

---

## 📁 Estructura del Proyecto

```
CafeEvents-interfaz/
│
├── app/                          # Rutas y páginas (Next.js)
│   ├── api/
│   │   └── ventas/              # API de ventas
│   │       ├── mesas/           # GET mesas
│   │       ├── productos/        # GET productos
│   │       └── pedidos/          # POST/GET/PUT pedidos
│   ├── (auth)/                  # Rutas de autenticación
│   ├── (public)/                # Rutas públicas
│   └── dashboard/               # Dashboard por rol
│
├── modules/                      # Lógica de negocios (modular)
│   ├── ventas/                  # Módulo de ventas
│   ├── cocina/                  # Módulo de cocina
│   ├── eventos/                 # Módulo de eventos
│   ├── finanzas/                # Módulo de finanzas
│   └── admin/                   # Módulo administrativo
│
├── lib/
│   ├── prisma.ts                # Cliente Prisma
│   └── servicios-ventas.ts      # Cliente API para frontend
│
├── prisma/
│   ├── schema.prisma            # Schema de BD
│   ├── seed.ts                  # Script de datos iniciales
│   └── migrations/              # Historial de migraciones
│
├── docker-compose.yml           # Configuración de Docker
├── .env.example                 # Plantilla de variables
├── .gitignore                   # Git ignore
├── tsconfig.json                # TypeScript config
└── package.json                 # Dependencias

```

---

## 📚 Documentación

- **[BACKEND_SETUP.md](BACKEND_SETUP.md)** - Configuración detallada del backend
- **[API_REFERENCE.md](API_REFERENCE.md)** - Referencia de todos los endpoints
- **[IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md)** - Detalles técnicos
- **[FILES_GENERATED.md](FILES_GENERATED.md)** - Lista de archivos implementados

---

## 🔌 API Endpoints

### Ventas

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/ventas/mesas` | Obtiene todas las mesas |
| GET | `/api/ventas/productos` | Obtiene productos disponibles |
| POST | `/api/ventas/pedidos` | Crea nuevo pedido |
| GET | `/api/ventas/pedidos?id=X` | Obtiene pedido por ID |
| PUT | `/api/ventas/pedidos/:id` | Actualiza pedido |

**Ejemplo de uso:**

```bash
# Obtener mesas
curl http://localhost:3000/api/ventas/mesas

# Crear pedido
curl -X POST http://localhost:3000/api/ventas/pedidos \
  -H "Content-Type: application/json" \
  -d '{
    "mesaId": 2,
    "usuarioId": 1,
    "detalles": [
      {
        "productoId": 2,
        "cantidad": 2,
        "precioUnitario": 45,
        "subtotal": 90
      }
    ],
    "total": 90
  }'
```

Ver documentación completa en [API_REFERENCE.md](API_REFERENCE.md)

---

## 🗄️ Base de Datos

### Modelos principales

- **Usuario** - Roles: MESERO, CHEF, CAJERO, CONTADOR, GERENTE, ADMINISTRADOR
- **Mesa** - Estados: DISPONIBLE, EN_SERVICIO, OCUPADA
- **Producto** - Categorías: Bebidas, Desayunos, Platos, Postres
- **Pedido** - Estados: PENDIENTE, PREPARANDO, LISTO, ENTREGADO, CANCELADO
- **DetallePedido** - Items del pedido
- **Cuenta** - Pagos
- **LogAuditoria** - Auditoría de operaciones

Ver schema completo en [prisma/schema.prisma](prisma/schema.prisma)

---

## 📦 Dependencias

### Principales

- **next** - React framework
- **react** - UI library
- **@prisma/client** - ORM
- **tailwindcss** - Estilos
- **lucide-react** - Iconos

### Dev

- **typescript** - Tipado estático
- **eslint** - Linting
- **@playwright/test** - E2E testing

---

## 🧪 Testing

### Probar endpoints

```bash
bash test-api.sh
```

### Con Postman

Importar variables:
- `base_url`: http://localhost:3000/api/ventas
- `pedido_id`: (se obtiene del crear pedido)

---

## 🔐 Seguridad

- ✅ Validaciones en servidor
- ✅ Verificación de roles
- ✅ Auditoría de operaciones
- ✅ Variables sensibles en .env (no versionadas)
- 🔜 Autenticación JWT (próximo)
- 🔜 CORS configurado (próximo)

---

## 🚧 Próximos Pasos

1. **Autenticación** - JWT o Session
2. **Autorización** - Middleware de roles
3. **Más casos de uso** - Cocina, Eventos, Finanzas
4. **Testing** - Jest + Supertest
5. **Documentación Swagger**
6. **CI/CD** - GitHub Actions

---

## 🤝 Contribuir

1. **Fork** el repositorio
2. **Crea rama** para tu feature (`git checkout -b feature/AmazingFeature`)
3. **Commit** cambios (`git commit -m 'Add AmazingFeature'`)
4. **Push** a la rama (`git push origin feature/AmazingFeature`)
5. **Abre Pull Request**

### Estándares

- TypeScript (100% tipado)
- ESLint + Prettier
- Nombres descriptivos
- Comentarios en código complejo
- Incluir tests

---

## 📝 Notas

- No modificar estilos o interfaces existentes sin coordinación
- Mantener estructura modular
- Documentar cambios
- Usar tipos TypeScript

---

## 📞 Soporte

Para problemas:

1. Revisar documentación en `/docs`
2. Verificar [BACKEND_SETUP.md](BACKEND_SETUP.md)
3. Consultar [API_REFERENCE.md](API_REFERENCE.md)
4. Abrir un issue en GitHub

---

## 📜 Licencia

Este proyecto es privado. Todos los derechos reservados.

---

**Última actualización:** 15 de abril de 2026  
**Versión:** 0.1.0  
**Estado:** 🟢 En Desarrollo

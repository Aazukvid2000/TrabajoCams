# ✅ Implementación Backend - Caso de Uso "Tomar Pedido en Mesa"

## 📊 Resumen Ejecutivo

Se ha implementado un **backend completamente funcional** basado en Next.js API Routes para gestionar el caso de uso de "Tomar Pedido en Mesa" con integración a MySQL mediante Prisma ORM.

---

## 🎯 Lo Que Se Implementó

### 1. **Base de Datos (Prisma Schema)**

#### Cambios Realizados:
- ✅ Agregado enum `EstadoMesa` con estados: `DISPONIBLE`, `EN_SERVICIO`, `OCUPADA`
- ✅ Actualizado modelo `Mesa` con campo `estado` (reemplazó booleano `disponible`)
- ✅ Agregado campo `nombreCliente` a `Pedido` (para pedidos "Para llevar")
- ✅ Hecho `mesaId` opcional en `Pedido` (soporta mesa o para llevar)
- ✅ Agregadas relaciones de auditoría

#### Modelos Clave:
```
Usuarios → Pedidos → Mesas
          ↓
      DetallePedido → Productos
          ↓
      Cuentas (Pagos)
```

---

### 2. **API Routes (Next.js)**

Ubicación: `/app/api/ventas/`

#### Endpoints Implementados:

| Método | Ruta | Descripción |
|--------|------|------------|
| **GET** | `/api/ventas/mesas` | Lista todas las mesas |
| **GET** | `/api/ventas/productos` | Lista productos disponibles |
| **POST** | `/api/ventas/pedidos` | Crea un nuevo pedido |
| **GET** | `/api/ventas/pedidos?id=X` | Obtiene pedido por ID |
| **PUT** | `/api/ventas/pedidos/:id` | Actualiza estado/detalles |

---

### 3. **Lógica de Negocio Implementada**

#### POST `/api/ventas/pedidos` - Flujo Completo:

```
1. Validación de Datos ✓
   - usuarioId (Mesero) es requerido
   - detalles[] con mín. 1 producto

2. Validación de Entidades ✓
   - Mesa existe (si se proporciona)
   - Usuario es Mesero
   - Productos existen y están disponibles

3. Creación de Pedido ✓
   - Crea Pedido con estado PENDIENTE
   - Crea DetallePedido para cada item
   - Calcula totales

4. Efectos Secundarios ✓
   - Actualiza estado de Mesa a "EN_SERVICIO"
   - Registra en LogAuditoria

5. Response ✓
   - Retorna pedido completo con relaciones
```

#### Estados del Pedido:
```
PENDIENTE → PREPARANDO → LISTO → ENTREGADO
     ↘________________CANCELADO___↙
```

---

### 4. **Datos de Prueba (Seed Script)**

Archivo: `/prisma/seed.ts`

Datos creados:
- ✅ **6 Usuarios:**
  - 2 Meseros (Juan García, María López)
  - 1 Chef (Carlos Rodríguez)
  - 1 Cajero (Laura Martínez)
  - 1 Gerente (Roberto Pérez)
  - 1 Admin (Admin Sistema)

- ✅ **8 Mesas:**
  - Números 1-8
  - Capacidades: 2, 4, 6, 8 personas
  - Ubicaciones variadas
  - Estado inicial: DISPONIBLE

- ✅ **18 Productos:**
  - Bebidas: Cafés, Jugos, Refrescos (6)
  - Desayunos: Omelettes, Pancakes, Sándwiches (4)
  - Platos Principales: Pollo, Res, Salmón, Pasta, Tacos (5)
  - Postres: Flan, Tiramisú, Brownies, Helado (4)

- ✅ **2 Pedidos de Ejemplo:**
  - Pedido 1: Mesa 2, 2 productos
  - Pedido 2: Para llevar, 3 productos

---

### 5. **Configuración**

#### Variables de Entorno:
```env
# .env
DATABASE_URL="mysql://root:password@localhost:3306/cafe_events"
```

---

## 🛠️ Instrucciones de Setup

### Paso 1: Instalar dependencias
```bash
npm install
```

### Paso 2: Configurar MySQL
```bash
# Opción A: Docker
docker run -d --name mysql_cafe \
  -e MYSQL_ROOT_PASSWORD=password \
  -e MYSQL_DATABASE=cafe_events \
  -p 3306:3306 mysql:8

# Opción B: MySQL local
mysql -u root -p -e "CREATE DATABASE cafe_events;"
```

### Paso 3: Ejecutar migraciones
```bash
npx prisma migrate dev --name init
```

### Paso 4: Poblar base de datos
```bash
npm run seed
```

### Paso 5: Iniciar servidor
```bash
npm run dev
```

---

## 🧪 Testing

### Obtener Mesas:
```bash
curl http://localhost:3000/api/ventas/mesas
```

### Obtener Productos:
```bash
curl http://localhost:3000/api/ventas/productos
```

### Crear Pedido:
```bash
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
      },
      {
        "productoId": 11,
        "cantidad": 1,
        "precioUnitario": 150,
        "subtotal": 150
      }
    ],
    "total": 240,
    "observaciones": "Sin cebolla"
  }'
```

### Obtener Pedido:
```bash
curl "http://localhost:3000/api/ventas/pedidos?id=1"
```

### Actualizar Pedido:
```bash
curl -X PUT http://localhost:3000/api/ventas/pedidos/1 \
  -H "Content-Type: application/json" \
  -d '{
    "estado": "PREPARANDO",
    "usuarioId": 1
  }'
```

---

## 📁 Estructura de Archivos Creados

```
project-root/
├── .env                                   # Variables de entorno
├── .env.local                             # Locales (gitignored)
├── BACKEND_SETUP.md                       # Documentación de setup
├── API_REFERENCE.md                       # Referencia de endpoints
├── IMPLEMENTATION_SUMMARY.md              # Este archivo
│
├── app/
│   └── api/
│       └── ventas/
│           ├── mesas/
│           │   └── route.ts              # GET /api/ventas/mesas
│           ├── productos/
│           │   └── route.ts              # GET /api/ventas/productos
│           ├── pedidos/
│           │   ├── route.ts              # POST/GET /api/ventas/pedidos
│           │   └── [id]/
│           │       └── route.ts          # PUT/GET /api/ventas/pedidos/:id
│
├── prisma/
│   ├── schema.prisma                     # Schema actualizado
│   └── seed.ts                           # Script de datos iniciales
│
└── lib/
    └── prisma.ts                         # Cliente Prisma singleton
```

---

## ⚡ Características Implementadas

### ✅ Validaciones
- Usuario es Mesero
- Mesa existe
- Productos existen y están disponibles
- Detalles no vacíos
- Datos obligatorios completos

### ✅ Transacciones
- Crear pedido con detalles en una transacción
- Actualizar mesa de forma atómica
- Registrar en auditoría

### ✅ Error Handling
- 400: Datos incompletos o inválidos
- 404: Recursos no encontrados
- 500: Errores de servidor

### ✅ Auditoría
- Registra todas las operaciones (CREAR, EDITAR, VER, PAGO)
- Almacena datos anteriores y nuevos en JSON
- Índices para búsquedas rápidas

### ✅ Relaciones
- Pedido → Mesa (cascada en eliminación)
- Pedido → Usuario (Mesero)
- Pedido → DetallePedido (cascada en eliminación)
- DetallePedido → Producto

---

## 🎓 Arquitectura Modular

El diseño permite escalar fácilmente para otros módulos:

```
/api/ventas/        ← Implementado ✓
/api/cocina/        ← Próximo
/api/eventos/       ← Próximo
/api/finanzas/      ← Próximo
/api/admin/         ← Próximo
```

Cada módulo tiene su propia estructura de:
- API routes
- Tipos TypeScript
- Validaciones
- Lógica de negocio

---

## 📝 Notas Importantes

### ❌ NO Modificado:
- Interfaces de componentes
- Estilos de las vistas
- Estructura de componentes existentes

### ✅ Listo para Integración:
- Frontend puede consumir las APIs
- Tipos de respuesta coinciden con interfaces
- Datos de prueba disponibles

### 🔒 Seguridad:
- Validación en servidor
- Roles de usuario verificados
- Preparado para autenticación (próximo paso)

---

## 🚀 Próximos Pasos

1. **Autenticación** - JWT o Session
2. **Autorización** - Verificar roles en middlewares
3. **Validación Avanzada** - Zod o yup
4. **Casos de Uso Adicionales** - Cocina, Eventos, Finanzas
5. **Testing** - Jest + Supertest
6. **Documentación Swagger/OpenAPI**

---

## 📞 Soporte

Para troubleshooting, consulta:
- `BACKEND_SETUP.md` - Configuración
- `API_REFERENCE.md` - Endpoints
- `.env.local` - Variables de entorno

---

**Implementado:** 15 de abril de 2026  
**Status:** ✅ FUNCIONAL Y LISTO PARA PRUEBAS

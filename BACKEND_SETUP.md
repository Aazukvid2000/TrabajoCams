# 🚀 Backend - Setup y Configuración

## 📋 Requisitos

- **Node.js** (v18+)
- **MySQL 8** (local o remoto)
- **npm** o **yarn**

---

## 🔧 Configuración Inicial

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Configurar Variables de Entorno

Actualiza el archivo `.env` con tu conexión MySQL:

```env
DATABASE_URL="mysql://root:password@localhost:3306/cafe_events"
```

**Reemplaza:**
- `root` → tu usuario de MySQL
- `password` → tu contraseña de MySQL
- `localhost:3306` → host y puerto de tu BD
- `cafe_events` → nombre de tu BD (se crea automáticamente)

### 3. Opción A: MySQL Local (Docker)

Si tienes Docker instalado:

```bash
docker run -d \
  --name mysql_cafe_events \
  -e MYSQL_ROOT_PASSWORD=password \
  -e MYSQL_DATABASE=cafe_events \
  -p 3306:3306 \
  mysql:8
```

**O** instalado localmente:

```bash
# Crear BD
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS cafe_events;"
```

### 4. Ejecutar Migraciones

```bash
npx prisma migrate dev --name init
```

Esto:
- 🗂️ Crea las tablas en MySQL
- 📝 Genera el cliente de Prisma
- 🌱 Prepara para el seed

### 5. Poblar la Base de Datos

```bash
npm run seed
```

Esto crea:
- ✅ 6 usuarios (Meseros, Chef, Cajero, Gerente, Admin)
- ✅ 8 mesas
- ✅ 18 productos (Bebidas, Desayunos, Platos principales, Postres)
- ✅ 2 pedidos de ejemplo

---

## 📡 API Routes Disponibles

### Mesas
- **GET** `/api/ventas/mesas` - Obtener todas las mesas

### Productos
- **GET** `/api/ventas/productos` - Obtener todos los productos

### Pedidos
- **GET** `/api/ventas/pedidos?id=1` - Obtener pedido por ID
- **POST** `/api/ventas/pedidos` - Crear nuevo pedido
- **PUT** `/api/ventas/pedidos/:id` - Actualizar pedido

---

## 📝 Ejemplo: Crear un Pedido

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

---

## 🎮 Desarrollo

Inicia el servidor de desarrollo:

```bash
npm run dev
```

Accede a:
- **App:** http://localhost:3000
- **API:** http://localhost:3000/api/...
- **Prisma Studio:** `npx prisma studio` (visualizar datos)

---

## 🗄️ Estructura de la Base de Datos

### Usuarios
- ID, Nombre, Apellido, Email, Rol (MESERO, CHEF, CAJERO, GERENTE, ADMINISTRADOR, CLIENTE)

### Mesas
- ID, Número, Capacidad, Ubicación, Estado (DISPONIBLE, EN_SERVICIO, OCUPADA)

### Productos
- ID, Nombre, Descripción, Precio, Categoría, Disponible

### Pedidos
- ID, MesaID, UsuarioID (Mesero), Estado, Total, Observaciones
- **Estados:** PENDIENTE → PREPARANDO → LISTO → ENTREGADO / CANCELADO

### Detalles de Pedido
- ID, PedidoID, ProductoID, Cantidad, PrecioUnitario, Subtotal

### Cuentas
- ID, PedidoID, UsuarioID (Cajero), Subtotal, Impuesto, Total, MétodoPago, Pagada

### Auditoría
- LogAuditoria: Registra todas las operaciones (CREATE, UPDATE, DELETE, VIEW, PAGO)

---

## ⚙️ Troubleshooting

### Error: "Access denied for user 'root'@'localhost'"

```bash
# Verifica que MySQL esté corriendo
mysql -u root -p

# O si usas Docker:
docker exec -it mysql_cafe_events mysql -u root -ppassword
```

### Error: "database does not exist"

```bash
mysql -u root -p -e "CREATE DATABASE cafe_events;"
```

### Limpiar Base de Datos (para desarrollo)

```bash
npx prisma migrate reset  # ⚠️ Borra todo y re-aplica migraciones
```

---

## 📚 Caso de Uso Implementado: "Tomar Pedido en Mesa"

✅ **Flujo completamente funcional:**

1. Mesero selecciona mesa
2. Sistema obtiene mesa y productos disponibles (API)
3. Mesero agrega productos y cantidad
4. Sistema calcula total y muestra resumen
5. Mesero confirma pedido (POST /api/ventas/pedidos)
6. Sistema:
   - ✓ Valida stock de productos
   - ✓ Registra el pedido
   - ✓ Actualiza estado de mesa a "EN_SERVICIO"
   - ✓ Registra en auditoría

**Datos de prueba disponibles:**
- Mesas: 1-8 (todas disponibles)
- Mesero: Juan García (ID: 1)
- Productos: 18 items categorizados

---

## 🔄 Próximos Pasos

Cuando estés listo para el siguiente caso de uso, la estructura modular por BD permite:
- ✅ Agregar nuevas tablas sin afectar las existentes
- ✅ Crear nuevas rutas API por módulo
- ✅ Mantener la lógica separada por dominio

**Estructura lista para:** Eventos, Cocina, Finanzas, Inventario, etc.

# Configuración de Mesas - Sistema de Restaurante

## Estados de Mesas

El sistema de mesas cuenta con 3 estados principales:

- **DISPONIBLE** (Verde): Mesa sin cliente, lista para recibir nuevos clientes
- **OCUPADA** (Rojo): Mesa con cliente activo y pedido en proceso
- **APARTADA** (Azul): Mesa reservada o apartada temporalmente

## Lógica de Transición de Estados

```
DISPONIBLE
    ↓ (Al tomar un pedido)
OCUPADA
    ↓ (Al eliminar/cancelar pedido sin otros pendientes)
DISPONIBLE

DISPONIBLE
    ↓ (Cambio manual del administrador)
APARTADA
    ↓ (Manual o automático)
DISPONIBLE
```

## Ejemplo de 8 Mesas - Objeto JSON

```json
{
  "mesas": [
    {
      "id": 1,
      "numero": 1,
      "capacidad": 2,
      "ubicacion": "Ventana A",
      "estado": "DISPONIBLE",
      "fechaCreacion": "2026-04-19T10:00:00Z",
      "fechaActualizacion": "2026-04-19T10:00:00Z"
    },
    {
      "id": 2,
      "numero": 2,
      "capacidad": 2,
      "ubicacion": "Ventana B",
      "estado": "OCUPADA",
      "fechaCreacion": "2026-04-19T10:00:00Z",
      "fechaActualizacion": "2026-04-19T10:30:00Z"
    },
    {
      "id": 3,
      "numero": 3,
      "capacidad": 4,
      "ubicacion": "Rincón A",
      "estado": "DISPONIBLE",
      "fechaCreacion": "2026-04-19T10:00:00Z",
      "fechaActualizacion": "2026-04-19T10:00:00Z"
    },
    {
      "id": 4,
      "numero": 4,
      "capacidad": 4,
      "ubicacion": "Rincón B",
      "estado": "APARTADA",
      "fechaCreacion": "2026-04-19T10:00:00Z",
      "fechaActualizacion": "2026-04-19T10:15:00Z"
    },
    {
      "id": 5,
      "numero": 5,
      "capacidad": 6,
      "ubicacion": "Centro A",
      "estado": "DISPONIBLE",
      "fechaCreacion": "2026-04-19T10:00:00Z",
      "fechaActualizacion": "2026-04-19T10:00:00Z"
    },
    {
      "id": 6,
      "numero": 6,
      "capacidad": 6,
      "ubicacion": "Centro B",
      "estado": "OCUPADA",
      "fechaCreacion": "2026-04-19T10:00:00Z",
      "fechaActualizacion": "2026-04-19T10:20:00Z"
    },
    {
      "id": 7,
      "numero": 7,
      "capacidad": 8,
      "ubicacion": "Terraza A",
      "estado": "DISPONIBLE",
      "fechaCreacion": "2026-04-19T10:00:00Z",
      "fechaActualizacion": "2026-04-19T10:00:00Z"
    },
    {
      "id": 8,
      "numero": 8,
      "capacidad": 8,
      "ubicacion": "Terraza B",
      "estado": "DISPONIBLE",
      "fechaCreacion": "2026-04-19T10:00:00Z",
      "fechaActualizacion": "2026-04-19T10:00:00Z"
    }
  ]
}
```

## Script TypeScript para Inicializar 8 Mesas

### Opción 1: Seed de Prisma (Recomendado)

Actualiza o agrega al archivo `prisma/seed.ts`:

```typescript
import { prisma } from '@/lib/prisma';

async function seedMesas() {
  console.log('Seeding mesas...');

  const mesas = [
    { numero: 1, capacidad: 2, ubicacion: 'Ventana A' },
    { numero: 2, capacidad: 2, ubicacion: 'Ventana B' },
    { numero: 3, capacidad: 4, ubicacion: 'Rincón A' },
    { numero: 4, capacidad: 4, ubicacion: 'Rincón B' },
    { numero: 5, capacidad: 6, ubicacion: 'Centro A' },
    { numero: 6, capacidad: 6, ubicacion: 'Centro B' },
    { numero: 7, capacidad: 8, ubicacion: 'Terraza A' },
    { numero: 8, capacidad: 8, ubicacion: 'Terraza B' },
  ];

  for (const mesa of mesas) {
    await prisma.mesa.upsert({
      where: { numero: mesa.numero },
      update: mesa,
      create: {
        ...mesa,
        estado: 'DISPONIBLE',
      },
    });
  }

  console.log('Mesas seeded successfully!');
}

export default seedMesas;
```

### Opción 2: Ejecutar manualmente en la BD

```sql
INSERT INTO mesas (numero, capacidad, ubicacion, estado, fechaCreacion, fechaActualizacion) VALUES
(1, 2, 'Ventana A', 'DISPONIBLE', NOW(), NOW()),
(2, 2, 'Ventana B', 'DISPONIBLE', NOW(), NOW()),
(3, 4, 'Rincón A', 'DISPONIBLE', NOW(), NOW()),
(4, 4, 'Rincón B', 'DISPONIBLE', NOW(), NOW()),
(5, 6, 'Centro A', 'DISPONIBLE', NOW(), NOW()),
(6, 6, 'Centro B', 'DISPONIBLE', NOW(), NOW()),
(7, 8, 'Terraza A', 'DISPONIBLE', NOW(), NOW()),
(8, 8, 'Terraza B', 'DISPONIBLE', NOW(), NOW());
```

## Flujo de Operaciones

### 1. Al crear un nuevo Pedido
```
POST /api/ventas/pedidos
{
  "mesaId": 3,           // Mesa número 3
  "usuarioId": 5,        // ID del mesero
  "detalles": [...],
  "total": 85.50
}

Resultado:
- Pedido creado
- Mesa 3 cambia a estado "OCUPADA"
```

### 2. Al eliminar un Pedido
```
DELETE /api/ventas/pedidos/42

Resultado:
- Pedido 42 eliminado
- Si la mesa 3 NO tiene otros pedidos activos (PENDIENTE, PREPARANDO, LISTO)
- Mesa 3 cambia a estado "DISPONIBLE"
```

### 3. Cambiar estado de Mesa manualmente
```
PUT /api/ventas/mesas/4
{
  "estado": "APARTADA"
}

Resultado:
- Mesa 4 ahora está "APARTADA"
- Puede cambiar a DISPONIBLE manualmente
```

## Componentes del Cliente

### Panel de Administrador
El dashboard del administrador permite:
- Ver todas las 8 mesas con su estado actual
- Cambiar el estado manualmente (click en el indicador de color)
- Ver pedidos asociados a cada mesa
- Eliminar pedidos (libera la mesa automáticamente)

### Estados de Color en UI
- 🟢 **Verde** = DISPONIBLE
- 🔴 **Rojo** = OCUPADA
- 🔵 **Azul** = APARTADA

## API Endpoints

### Mesas
```
GET /api/ventas/mesas                    # Obtener todas las mesas
GET /api/ventas/mesas/:id                # Obtener una mesa específica
PUT /api/ventas/mesas/:id                # Actualizar estado de mesa
DELETE /api/ventas/mesas/:id             # Eliminar mesa (sin pedidos activos)
```

### Pedidos
```
POST /api/ventas/pedidos                 # Crear pedido (actualiza mesa a OCUPADA)
GET /api/ventas/pedidos                  # Obtener todos los pedidos
GET /api/ventas/pedidos/:id              # Obtener un pedido específico
PUT /api/ventas/pedidos/:id              # Actualizar estado de pedido
DELETE /api/ventas/pedidos/:id           # Eliminar pedido (libera mesa si es la última)
```

## Manejo de Errores Comunes

### Error: "No se puede eliminar una mesa con pedidos activos"
- Primero elimina todos los pedidos PENDIENTE, PREPARANDO, LISTO
- O cámbialos a ENTREGADO/CANCELADO

### Error: "Mesa no encontrada"
- Verifica que el número de mesa existe
- Las mesas tienen ID (1-8) y número (1-8)

### Mesa no se libera después de eliminar pedido
- Verifica que no haya otros pedidos con estado PENDIENTE, PREPARANDO o LISTO
- El sistema solo libera si todos los pedidos activos son eliminados


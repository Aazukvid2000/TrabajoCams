// ============================================
// API ROUTES - MÓDULO VENTAS
// ============================================

// GET /api/ventas/mesas
// Obtiene todas las mesas disponibles
// Response:
[
  {
    "id": 1,
    "numero": 1,
    "capacidad": 2,
    "ubicacion": "Entrada izquierda",
    "estado": "DISPONIBLE", // DISPONIBLE | EN_SERVICIO | OCUPADA
    "fechaCreacion": "2026-04-15T...",
    "fechaActualizacion": "2026-04-15T..."
  },
  // ...más mesas
]

// ============================================

// GET /api/ventas/productos
// Obtiene todos los productos disponibles
// Response:
[
  {
    "id": 1,
    "nombre": "Café Americano",
    "descripcion": "Café negro aromático",
    "precio": 35,
    "categoria": "Bebidas",
    "disponible": true,
    "imagenUrl": "/images/cafe-americano.jpg",
    "fechaCreacion": "2026-04-15T...",
    "fechaActualizacion": "2026-04-15T..."
  },
  // ...más productos
]

// ============================================

// POST /api/ventas/pedidos
// Crea un nuevo pedido
// Request Body:
{
  "mesaId": 2,                    // Opcional (null para "Para llevar")
  "usuarioId": 1,                 // ID del Mesero (requerido)
  "detalles": [                   // Detalles del pedido (requerido, mín. 1)
    {
      "productoId": 2,            // ID del producto (requerido)
      "cantidad": 2,              // Cantidad (requerido)
      "precioUnitario": 45,       // Precio unitario (requerido)
      "subtotal": 90,             // Subtotal = cantidad * precioUnitario
      "observaciones": "Sin espuma"
    }
  ],
  "total": 240,                   // Total del pedido (requerido)
  "observaciones": "Sin cebolla"  // Notas generales del pedido
}

// Response (201 Created):
{
  "id": 5,
  "mesaId": 2,
  "usuarioId": 1,
  "nombreCliente": null,
  "estado": "PENDIENTE",
  "total": 240,
  "observaciones": "Sin cebolla",
  "fechaCreacion": "2026-04-15T...",
  "fechaActualizacion": "2026-04-15T...",
  "detallesPedido": [
    {
      "id": 10,
      "pedidoId": 5,
      "productoId": 2,
      "cantidad": 2,
      "precioUnitario": 45,
      "subtotal": 90,
      "observaciones": "Sin espuma",
      "fechaCreacion": "2026-04-15T...",
      "producto": {
        "id": 2,
        "nombre": "Café Cappuccino",
        "precio": 45,
        // ... resto del producto
      }
    },
    // ...más detalles
  ],
  "mesa": {
    "id": 2,
    "numero": 2,
    "capacidad": 4,
    "ubicacion": "Centro",
    "estado": "EN_SERVICIO",  // Se actualiza automáticamente
    "fechaCreacion": "2026-04-15T...",
    "fechaActualizacion": "2026-04-15T..."
  },
  "usuario": {
    "id": 1,
    "nombre": "Juan",
    "apellido": "García",
    "email": "juan.garcia@cafeevents.com",
    // ... resto del usuario
  }
}

// ============================================

// GET /api/ventas/pedidos?id=5
// Obtiene un pedido específico
// Response: (mismo formato que POST)

// ============================================

// PUT /api/ventas/pedidos/:id
// Actualiza un pedido existente
// Request Body (todos los campos opcionales):
{
  "estado": "PREPARANDO",        // PENDIENTE | PREPARANDO | LISTO | ENTREGADO | CANCELADO
  "observaciones": "Cliente llegó",
  "usuarioId": 1                 // Para registrar en auditoría
}

// Response:
{
  "id": 5,
  "estado": "PREPARANDO",
  "observaciones": "Cliente llegó",
  // ... resto del pedido actualizado
}

// ============================================
// ERRORES
// ============================================

// 400 Bad Request
{ "error": "Datos incompletos: usuarioId y detalles son requeridos" }
{ "error": "Producto con ID 99 no encontrado" }
{ "error": "Producto \"Cafè Latte\" no disponible" }

// 404 Not Found
{ "error": "Mesa no encontrada" }
{ "error": "Mesero no válido o no encontrado" }
{ "error": "Pedido no encontrado" }

// 500 Internal Server Error
{ "error": "Error al crear el pedido" }
{ "error": "Error al obtener el pedido" }

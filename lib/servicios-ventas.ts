/**
 * servicio de Ventas API
 * Funciones para consumir los endpoints del módulo ventas
 */

const API_BASE_URL = '/api/ventas';

// ============================================
// TIPOS
// ============================================

export interface Mesa {
  id: number;
  numero: number;
  capacidad: number;
  ubicacion?: string;
  estado: 'DISPONIBLE' | 'OCUPADA' | 'APARTADA';
  fechaCreacion: string;
  fechaActualizacion: string;
}

export interface Producto {
  id: number;
  nombre: string;
  descripcion?: string;
  precio: number;
  categoria: string;
  disponible: boolean;
  imagenUrl?: string;
  fechaCreacion: string;
  fechaActualizacion: string;
}

export interface DetallePedido {
  id?: number;
  pedidoId?: number;
  productoId: number;
  producto?: Producto;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  observaciones?: string;
  fechaCreacion?: string;
}

export interface Pedido {
  id?: number;
  mesaId?: number | null;
  usuarioId: number;
  nombreCliente?: string;
  estado: 'PENDIENTE' | 'PREPARANDO' | 'LISTO' | 'ENTREGADO' | 'CANCELADO';
  total: number;
  observaciones?: string;
  detallesPedido?: DetallePedido[];
  mesa?: Mesa;
  usuario?: any;
  fechaCreacion?: string;
  fechaActualizacion?: string;
}

export interface CreatePedidoInput {
  mesaId?: number | null;
  usuarioId: number;
  detalles: Omit<DetallePedido, 'id' | 'pedidoId'>[];
  total: number;
  observaciones?: string;
}

export interface UpdatePedidoInput {
  estado?: Pedido['estado'];
  observaciones?: string;
  usuarioId?: number;
}

// ============================================
// SERVICIOS
// ============================================

/**
 * Obtiene todas las mesas disponibles
 */
export async function obtenerMesas(): Promise<Mesa[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/mesas`);
    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error al obtener mesas:', error);
    throw error;
  }
}

/**
 * Obtiene todos los productos disponibles
 */
export async function obtenerProductos(): Promise<Producto[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/productos`);
    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error al obtener productos:', error);
    throw error;
  }
}

/**
 * Obtiene productos agrupados por categoría
 */
export async function obtenerProductosPorCategoria(): Promise<Record<string, Producto[]>> {
  try {
    const productos = await obtenerProductos();
    return productos.reduce((acc, producto) => {
      if (!acc[producto.categoria]) {
        acc[producto.categoria] = [];
      }
      acc[producto.categoria].push(producto);
      return acc;
    }, {} as Record<string, Producto[]>);
  } catch (error) {
    console.error('Error al agrupar productos:', error);
    throw error;
  }
}

/**
 * Crea un nuevo pedido
 */
export async function crearPedido(input: CreatePedidoInput): Promise<Pedido> {
  try {
    const response = await fetch(`${API_BASE_URL}/pedidos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Error HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error al crear pedido:', error);
    throw error;
  }
}

/**
 * Obtiene un pedido por ID
 */
export async function obtenerPedido(id: number): Promise<Pedido> {
  try {
    const response = await fetch(`${API_BASE_URL}/pedidos?id=${id}`);
    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error al obtener pedido ${id}:`, error);
    throw error;
  }
}

/**
 * Actualiza un pedido existente
 */
export async function actualizarPedido(
  id: number,
  input: UpdatePedidoInput
): Promise<Pedido> {
  try {
    const response = await fetch(`${API_BASE_URL}/pedidos/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Error HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Error al actualizar pedido ${id}:`, error);
    throw error;
  }
}

/**
 * Calcula el total de un pedido basado en detalles
 */
export function calcularTotal(detalles: Omit<DetallePedido, 'id' | 'pedidoId'>[]): number {
  return detalles.reduce((sum, detalle) => sum + detalle.subtotal, 0);
}

/**
 * Calcula el subtotal de un item
 */
export function calcularSubtotal(cantidad: number, precioUnitario: number): number {
  return cantidad * precioUnitario;
}

/**
 * Obtiene descripción legible del estado del pedido
 */
export function obtenerDescripcionEstado(
  estado: Pedido['estado']
): Record<string, string> {
  const descripciones: Record<Pedido['estado'], string> = {
    PENDIENTE: 'Esperando preparación',
    PREPARANDO: 'En preparación',
    LISTO: 'Listo para servir',
    ENTREGADO: 'Entregado al cliente',
    CANCELADO: 'Pedido cancelado',
  };
  return { [estado]: descripciones[estado] };
}

/**
 * Valida que los datos del pedido sean correctos
 */
export function validarPedido(input: CreatePedidoInput): { valido: boolean; errores: string[] } {
  const errores: string[] = [];

  if (!input.usuarioId) {
    errores.push('ID de usuario (mesero) es requerido');
  }

  if (!input.detalles || input.detalles.length === 0) {
    errores.push('El pedido debe tener al menos 1 producto');
  }

  if (input.detalles && input.detalles.length > 0) {
    input.detalles.forEach((detalle, index) => {
      if (!detalle.productoId) {
        errores.push(`Detalle ${index + 1}: ID de producto es requerido`);
      }
      if (!detalle.cantidad || detalle.cantidad <= 0) {
        errores.push(`Detalle ${index + 1}: Cantidad debe ser mayor a 0`);
      }
      if (!detalle.precioUnitario || detalle.precioUnitario < 0) {
        errores.push(`Detalle ${index + 1}: Precio unitario inválido`);
      }
      if (detalle.subtotal !== detalle.cantidad * detalle.precioUnitario) {
        errores.push(`Detalle ${index + 1}: Subtotal no coincide con cantidad × precio`);
      }
    });
  }

  if (input.total !== calcularTotal(input.detalles)) {
    errores.push('Total del pedido no coincide con la suma de subtotales');
  }

  return {
    valido: errores.length === 0,
    errores,
  };
}

// ============================================
// EJEMPLO DE USO EN COMPONENTE
// ============================================

// Importar:
// import {
//   obtenerMesas,
//   obtenerProductos,
//   crearPedido,
//   calcularSubtotal,
//   validarPedido,
//   type Mesa,
//   type Producto,
//   type DetallePedido,
// } from '@/lib/servicios-ventas';
//
// const [mesas, setMesas] = useState<Mesa[]>([]);
// const [productos, setProductos] = useState<Producto[]>([]);
// const [detalles, setDetalles] = useState<Omit<DetallePedido, 'id' | 'pedidoId'>[]>([]);
//
// useEffect(() => {
//   Promise.all([obtenerMesas(), obtenerProductos()])
//     .then(([m, p]) => {
//       setMesas(m);
//       setProductos(p);
//     });
// }, []);
//
// const confirmarPedido = async () => {
//   const total = detalles.reduce((s, d) => s + d.subtotal, 0);
//   const validacion = validarPedido({
//     mesaId: mesaSeleccionada,
//     usuarioId: 1,
//     detalles,
//     total,
//   });
//   if (validacion.valido) {
//     const pedido = await crearPedido({ mesaId, usuarioId: 1, detalles, total });
//     console.log('Pedido creado:', pedido);
//   }
// };

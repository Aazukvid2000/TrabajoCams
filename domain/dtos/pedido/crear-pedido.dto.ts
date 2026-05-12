export class CrearPedidoDto {
  private constructor(
    public readonly mesaId: number,
    public readonly usuarioId: number, // El ID del mesero
    public readonly detalles: {
      productoId: number;
      cantidad: number;
      precioUnitario: number; // <--- ¡AQUÍ ESTÁ LA MAGIA PARA QUITAR EL ERROR!
      observaciones?: string;
    }[],
    public readonly observacionesGenerales?: string
  ) {}

  public static create(props: { [key: string]: any }): [string?, CrearPedidoDto?] {
    const { mesaId, usuarioId, detalles, observacionesGenerales } = props;

    // 1. Validamos los datos principales
    if (!mesaId || isNaN(Number(mesaId))) {
      return ['El ID de la mesa es requerido y debe ser un número válido'];
    }
    
    if (!usuarioId || isNaN(Number(usuarioId))) {
      return ['El ID del usuario (mesero) es requerido'];
    }

    // 2. Validamos que el pedido traiga al menos un producto
    if (!detalles || !Array.isArray(detalles) || detalles.length === 0) {
      return ['El pedido debe contener al menos un producto en los detalles'];
    }

    // 3. Validamos cada producto dentro de la lista
    for (const item of detalles) {
      if (!item.productoId || isNaN(Number(item.productoId))) {
        return ['Todos los detalles deben incluir un productoId válido'];
      }
      if (!item.cantidad || isNaN(Number(item.cantidad)) || item.cantidad <= 0) {
        return ['La cantidad de cada producto debe ser un número mayor a cero'];
      }
      // Validamos que sí o sí nos manden el precio para hacer la suma
      if (item.precioUnitario === undefined || isNaN(Number(item.precioUnitario))) {
        return ['El precio unitario es requerido para calcular el subtotal'];
      }
    }

    // Si todo sale bien, retornamos undefined para el error y la instancia
    return [
      undefined, 
      new CrearPedidoDto(mesaId, usuarioId, detalles, observacionesGenerales)
    ];
  }
}
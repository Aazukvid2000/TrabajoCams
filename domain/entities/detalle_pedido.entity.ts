// domain/entities/detalle-pedido.entity.ts

export class DetallePedido {
  constructor(
    public id: number | null,
    public pedidoId: number,
    public productoId: number,
    public cantidad: number,
    public precioUnitario: number, // Guardamos el precio del momento por si luego cambia el menú
    public observaciones: string | null = null
  ) {}

  // Este pequeño método te servirá mucho para el total de la cuenta después
  get subtotal(): number {
    return this.cantidad * this.precioUnitario;
  }

  public static create(props: {
    id?: number;
    pedidoId: number;
    productoId: number;
    cantidad: number;
    precioUnitario: number;
    observaciones?: string;
  }): DetallePedido {
    return new DetallePedido(
      props.id ?? null,
      props.pedidoId,
      props.productoId,
      props.cantidad,
      props.precioUnitario,
      props.observaciones
    );
  }
}
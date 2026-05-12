// domain/entities/Cuenta.ts

export class Cuenta{//cajero es un usuario

  constructor(
    public idCuenta: number | null,
    public Subtotal: number,
    public impuesto: number,
    public total: number,
    public SaldoPendiente: number,
    public estado: string, //pagada, pendiente,
    public descuento: string,
  ) {
    }

}
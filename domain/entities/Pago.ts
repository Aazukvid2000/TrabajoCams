// domain/entities/Pago.ts
import { Usuario } from "./Usuario";
import { TipoPago } from "@prisma/client";

export class Pago {

    constructor(
      public idPago: number | null,
      public metodoPago: TipoPago,
      public monto: number,
      public fecha: Date,
      public requiereFactura: boolean,
          //n a 1
          usuario: Usuario,
    ) {}
  }
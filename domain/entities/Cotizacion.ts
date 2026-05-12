// domain/entities/Cotizacion.ts

import { Cliente } from "./Cliente";
import { Reservacion } from "./Reservacion";

export class Cotizacion {

    constructor(
      public idCotizacion: number | null,
      public fecha: Date,
      public NPasistentes: number,
      public totalEstimado: number,
      public idMenuEvento: number,
      public SAdicionales: string,
      public idUsuario: number,
      public idSalon: number,
      reservacion?: Reservacion,
      cliente?:Cliente,
    ) {}
  }
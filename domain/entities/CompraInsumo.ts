// domain/entities/CompraInsumo.ts

import { Insumo } from "./Insumo";

export class CompraInsumo{//cajero es un usuario

    constructor(
      public idCompra: number | null,
      public idInsumo: number,
      public CantidadComprada: number,
      public precioCompra: number,//varios ingredeintes
      public Fecha: Date,//la porcion de cada ingrediente
      insumo: Insumo,

    ) {
      }
  
  }
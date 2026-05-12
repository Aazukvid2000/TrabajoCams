// domain/entities/Indumo.ts

import { CompraInsumo } from "./CompraInsumo";
import { Receta } from "./Receta";



export class Insumo{//cajero es un usuario

    constructor(
      public idIndumo: number | null,
      public nombre: string,
      public StockActual: number,
      public StockMinimo: string,
      public UnidadMedida: string[],//varios ingredeintes
      public cantidadNecesaria: number[],//la porcion de cada ingrediente
      receta: Receta,
      compras: CompraInsumo

    ) {
      }
  
  }
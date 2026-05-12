// domain/entities/Receta.ts

import { Insumo } from "./Insumo";
import { Producto } from "./Producto";

export class Receta{//cajero es un usuario

    constructor(
      public idReceta: number | null,
      public idProducto: number,
      public idInsumo: number,
      public instrucciones: string,
      public ingredientes: string[],//varios ingredeintes
      public cantidadNecesaria: number[],//la porcion de cada ingrediente
      producto: Producto,// 1 a 1
      insumos: Insumo[] = []// 1 a n

    ) {
      }
  
  }
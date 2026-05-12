// domain/entities/Producto.ts

import { MenuEvento } from "@prisma/client";
import { Receta } from "./Receta";

export class Producto{//cajero es un usuario

    constructor(
      public idProducto: number | null,
      public nombre: string,
      public instrucciones: string,
      public precio: number,
      public categoria: string,//segerencia definelas en el schema
      receta: Receta,
      menus: MenuEvento[] = [],
      


    ) {
      }
  
  }
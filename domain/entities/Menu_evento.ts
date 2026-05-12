// domain/entities/Menu_evento.ts

import { Producto } from "./Producto";
import { Evento } from "./Evento";


export class Menu_evento{//cajero es un usuario

  constructor(
   public idMenuEvento: number | null,
   public nombre: string,
   public descripcion: string,
   public costo: number,
   public numeroPorciones: number,
   evento: Evento[]=[],
   producto: Producto[]=[]
  ) {
    
  }

}
// domain/entities/Salon.ts

import { Evento } from "./Evento";


export class Salon{//cajero es un usuario

  constructor(
   public idSalon: number | null,
   public capacidadMax: number,
   evento: Evento,
  ) {
    
  }

}
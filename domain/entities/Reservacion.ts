// domain/entities/Reservacion.ts

import { EstadoReservacion } from "@prisma/client";
import { Evento } from "./Evento";
import { Cliente } from "./Cliente";
import { Cotizacion } from "./Cotizacion";

export class Reservacion{//cajero es un usuario

    constructor(
     public idReservacion: number | null,
     public idCotizacion: number,
     public idcliente: number,
     public estado:EstadoReservacion,
     public anticipo: number,
     evento: Evento,
     cliente: Cliente,
     cotizacion?: Cotizacion

  
    ) {
      
    }
  
  }
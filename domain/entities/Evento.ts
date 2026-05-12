// domain/entities/Evento.ts

import { EstadoEvento} from "@prisma/client";
import { Menu_evento } from "./Menu_evento";
import { Salon } from "./Salon";
import { Reservacion } from "./Reservacion";

export class Evento {//cajero es un usuario
  constructor(
    public idEvento: number | null,
    public idReservacion: number,
    public estado: EstadoEvento,
    Menus: Menu_evento[] = [],
    salon: Salon,
    reservacion : Reservacion


  ) {
     }

}
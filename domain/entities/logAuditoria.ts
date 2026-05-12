// domain/entities/logAuditoria.ts
import { Usuario } from "./Usuario";
import { Rol, TipoOperacion } from "@prisma/client";

export class logAuditoria{//cajero es un usuario

  constructor(
    public idlog: number | null,
    public accionRealizada: TipoOperacion,
    public fechaHora: Date,
    public modulo: string,

    //n a 1
    usuario: Usuario,
  ) {
    }
    //n a 1
    

}
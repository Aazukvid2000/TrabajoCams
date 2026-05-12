// domain/entities/Pedido.ts
import { EstadoPedido } from "@prisma/client";
import { Usuario } from "./Usuario";
import { Mesa } from "./Mesa";


export class Pedido{//cajero es un usuario

  constructor(
   public idPedido: number | null,
   public fechaHora: Date,
   public TipoPedido: string, //comer aca o llevar
   public Estado: EstadoPedido,
   public NotasEspeciales: string,

   //relacion
   public idUsuario : Usuario,
   mesa: Mesa,
  ) {
    
  }

}
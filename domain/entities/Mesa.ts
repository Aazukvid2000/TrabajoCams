// domain/entities/Mesero.ts
import { EstadoMesa } from "@prisma/client";
import { Pedido } from "./Pedido";

export class Mesa{//cajero es un usuario

  constructor(
    public idMesa: number | null,
    public estado: EstadoMesa,
    public capacidad: number,
    pedidos: Pedido[] = []
  ) {
    
  }

}
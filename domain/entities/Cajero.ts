// domain/entities/Cajero.ts
import { Usuario } from "./Usuario";
import { Rol } from "@prisma/client";
import { logAuditoria } from "./logAuditoria";
import { Pedido } from "./Pedido";

export class Cajero extends Usuario {//cajero es un usuario

  constructor(
    id: number | null,
    nombre: string,
    apellido: string,
    telefono: string,
    email: string,
    contrasena: string,
    activo: boolean = true,
    logAuditoria: logAuditoria[] = [],
    pedidos: Pedido[] = []
  ) {
    super(id, nombre, apellido,telefono, email, contrasena, Rol.CAJERO, activo);
  }

}
// domain/entities/Cliente.ts
import { Usuario } from "./Usuario";
import { Rol } from "@prisma/client";
import { logAuditoria } from "./logAuditoria";
import { Pedido } from "./Pedido";
import { Reservacion } from "./Reservacion";
import { Cotizacion } from "./Cotizacion";
export class Cliente extends Usuario {
  constructor(
    id: number | null,
    nombre: string,
    apellido: string,
    telefono: string | null,
    email: string,
    contrasena: string,
    public puntos: number,
    public tarjetaLealtad: string,
    activo: boolean = true,

  ) {
    super(
      id,
      nombre,
      apellido,
      telefono,
      email,
      contrasena,
      Rol.CLIENTE,
      activo,
    );
  }
  logAuditoria: logAuditoria[] = [];
  pedidos: Pedido[] = [];
  reservacion? : Reservacion[];
  cotizacion?: Cotizacion[];
}
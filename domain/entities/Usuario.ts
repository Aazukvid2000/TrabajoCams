// domain/entities/Usuario.ts
import { logAuditoria } from "./logAuditoria";
import {  Rol } from "@prisma/client";
import { Pedido } from "./Pedido";

export class Usuario {
  constructor(
    public id: number | null,
    public nombre: string,
    public apellido: string,
    public telefono: string | null,
    public email: string,
    private contrasena: string,
    public rol: Rol,
    public activo: boolean = true,
  ) {}

// 1 → N
  pedidos: Pedido[] = [];
  LogAuditoria: logAuditoria[] = [];

  nombreCompleto(): string {
    return `${this.nombre} ${this.apellido}`;
  }

  desactivar() {
    this.activo = false;
  }
}
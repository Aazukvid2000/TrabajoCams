"use server"; // Esto le dice a Next.js que este código se ejecuta en el backend de forma segura

// Usamos rutas relativas (con puntos) para quitar las líneas rojas
import prisma from "../lib/prisma"; 
import { CrearPedidoDto } from "../domain/dtos/pedido/crear-pedido.dto";
import { EstadoMesa } from "@prisma/client";

export async function tomarPedidoAction(dtoData: any) {
  try {
    // 1. Pasamos los datos por el "cadenero" (Tu DTO) para validarlos
    const [error, pedidoDto] = CrearPedidoDto.create(dtoData);

    if (error || !pedidoDto) {
      return { success: false, message: error };
    }

    // 2. Calculamos el total sumando el (precio * cantidad) de cada platillo
    let totalPedido = 0;
    const detallesParaPrisma = pedidoDto.detalles.map((detalle) => {
      // Como ya actualizamos el DTO, aquí ya no marca error rojo
      const precioUnitario = detalle.precioUnitario; 
      const subtotal = detalle.cantidad * precioUnitario;
      totalPedido += subtotal;

      return {
        productoId: detalle.productoId,
        cantidad: detalle.cantidad,
        precioUnitario: precioUnitario,
        subtotal: subtotal,
        observaciones: detalle.observaciones,
      };
    });

    // 3. LA MAGIA DE PRISMA: Guardamos todo en una "Transacción"
    const nuevoPedido = await prisma.$transaction(async (tx) => {
      
      // A) Creamos el pedido y sus detalles al mismo tiempo
      const pedidoCreado = await tx.pedido.create({
        data: {
          mesaId: pedidoDto.mesaId,
          usuarioId: pedidoDto.usuarioId,
          total: totalPedido,
          observaciones: pedidoDto.observacionesGenerales,
          // El estado por defecto es PENDIENTE según tu Prisma
          detallesPedido: {
            create: detallesParaPrisma,
          },
        },
      });

      // B) Cambiamos el estado de la mesa a OCUPADA
      await tx.mesa.update({
        where: { id: pedidoDto.mesaId },
        data: { estado: EstadoMesa.OCUPADA },
      });

      return pedidoCreado;
    });

    return { 
      success: true, 
      message: "¡Pedido tomado con éxito!", 
      pedidoId: nuevoPedido.id 
    };

  } catch (error) {
    console.error("Error al tomar pedido:", error);
    return { success: false, message: "Hubo un error interno al procesar el pedido" };
  }
}
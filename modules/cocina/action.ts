// src/modules/cocina/actions.ts
'use server'

import { prisma } from "@/lib/prisma";
import { EstadoPedido, EstadoPropuesta, Prisma } from "@prisma/client"; 
import { revalidatePath } from "next/cache";
import { Pedido, OrderItemStatus, ProductProposal } from "./types/chef";

export async function getInsumosInventario() {
  try {
    const insumos = await prisma.insumo.findMany({
      select: {
        id: true,
        nombre: true,
        precioUnitario: true, 
        unidadMedida: true, 
      }
    });

    return insumos.map(i => ({
      id: i.id.toString(),
      nombre: i.nombre,
      precioUnitario: i.precioUnitario ? Number(i.precioUnitario.toString()) : 0,
      unidad: i.unidadMedida || 'PZA' 
    }));
  } catch (error) {
    console.error("Error al obtener insumos:", error);
    return [];
  }
}

// 1. OBTENER PEDIDOS ADAPTADOS
export async function getPedidosCocinaReales(): Promise<Pedido[]> {
  try {
    const pedidosDb = await prisma.pedido.findMany({
      where: {
        estado: { in: [EstadoPedido.PENDIENTE, EstadoPedido.PREPARANDO, EstadoPedido.LISTO] }
      },
      include: {
        mesa: true,
        detallesPedido: {
          include: { producto: true } 
        }
      },
      orderBy: { fechaCreacion: 'asc' }
    });

    const pedidosAdaptados: Pedido[] = pedidosDb.map(pedido => {
      const ahora = new Date();
      const creacion = new Date(pedido.fechaCreacion);
      const diffMs = ahora.getTime() - creacion.getTime();
      const minutosTranscurridos = Math.floor(diffMs / 60000);

      return {
        id: pedido.id,
        mesaId: pedido.mesaId || 0,
        nombreCliente: pedido.nombreCliente || undefined,
        usuarioId: pedido.usuarioId,
        estado: pedido.estado as any, 
        total: Number(pedido.total),
        observaciones: pedido.observaciones || undefined,
        fechaCreacion: pedido.fechaCreacion.toISOString(),
        tiempoTranscurrido: minutosTranscurridos,
        detalles: pedido.detallesPedido.map(detalle => ({
          id: detalle.id,
          productoNombre: detalle.producto?.nombre || 'Producto sin nombre',
          cantidad: detalle.cantidad,
          notas: detalle.observaciones || undefined,
          estado: 'PENDIENTE' as OrderItemStatus 
        }))
      };
    });

    return pedidosAdaptados;
  } catch (error) {
    console.error("Error obteniendo pedidos:", error);
    return [];
  }
}

// 2. ACTUALIZAR ESTADO DEL PEDIDO
export async function actualizarEstadoPedidoReal(id: number, nuevoEstado: string) {
  try {
    await prisma.pedido.update({
      where: { id },
      data: { estado: nuevoEstado as EstadoPedido }
    });
    
    revalidatePath('/dashboard/chef'); 
    return { success: true };
  } catch (error) {
    console.error("Error al actualizar:", error);
    return { success: false };
  }
}

export async function getPropuestasChef() {
  try {
    const productos = await prisma.producto.findMany({
      // ✅ CORRECCIÓN 1: Filtro usando el Enum exacto de Prisma
      where: {
        estadoPropuesta: {
          in: [EstadoPropuesta.BORRADOR, EstadoPropuesta.PENDIENTE, EstadoPropuesta.RECHAZADO] 
        }
      },
      include: {
        recetas: {
          include: {
            insumo: true
          }
        }
      },
      orderBy: { fechaCreacion: 'desc' } 
    });

    return productos.map(p => {
      const costoReal = p.recetas.reduce((acc, receta) => {
        return acc + (Number(receta.cantidad) * Number(receta.insumo.precioUnitario));
      }, 0);

      return {
        id: p.id.toString(),
        nombre: p.nombre,
        descripcion: p.descripcion, 
        categoria: p.categoria,
        estado: p.estadoPropuesta === EstadoPropuesta.PENDIENTE ? 'Pendiente de Autorización' : 'Borrador',
        precioVentaSugerido: Number(p.precio),
        costoProduccion: costoReal,
        fechaCreacion: p.fechaCreacion.toISOString(),
        
        receta: p.recetas.map(r => ({
          insumoId: r.insumoId.toString(),
          nombre: r.insumo.nombre,
          cantidad: Number(r.cantidad),
          unidad: r.unidadMedida || r.insumo.unidadMedida,
          costoUnitario: Number(r.insumo.precioUnitario),
          subtotal: Number(r.cantidad) * Number(r.insumo.precioUnitario)
        }))
      };
    });
  } catch (error) {
    console.error("Error al obtener propuestas:", error);
    return [];
  }
}

export async function marcarPedidoComoListo(pedidoId: number) {
  try {
    await prisma.pedido.update({
      where: { id: pedidoId },
      data: { 
        estado: EstadoPedido.LISTO 
      },
    });

    revalidatePath('/dashboard/chef'); 
    return { success: true };
  } catch (error) {
    return { success: false, error: "Error en la DB" };
  }
}

export async function crearPropuestaReal(data: any, isDraft: boolean) {
  try {
    // ✅ CORRECCIÓN 2: Uso del Enum para crear
    const estadoFinal = isDraft ? EstadoPropuesta.BORRADOR : EstadoPropuesta.PENDIENTE;

    if (data.id) {
      await prisma.producto.update({
        where: { id: parseInt(data.id) },
        data: {
          recetas: {
            deleteMany: {}, 
          }
        }
      });

      await prisma.producto.update({
        where: { id: parseInt(data.id) },
        data: {
          nombre: data.nombre,
          descripcion: data.descripcion,
          categoria: data.categoria,
          precio: data.precioVentaSugerido,
          estadoPropuesta: estadoFinal,
          recetas: {
            create: data.receta.map((r: any) => ({
              insumoId: r.insumoId,
              cantidad: r.cantidad,
              unidadMedida: r.unidadMedida
            }))
          }
        }
      });

      return { success: true };
    } 
    else {
      const existe = await prisma.producto.findFirst({
        where: { nombre: data.nombre }
      });

      if (existe) {
        return { success: false, error: "Ya existe un producto con ese nombre. Intenta con otro." };
      }

      await prisma.producto.create({
        data: {
          nombre: data.nombre,
          descripcion: data.descripcion,
          categoria: data.categoria,
          precio: data.precioVentaSugerido,
          estadoPropuesta: estadoFinal,
          recetas: {
            create: data.receta.map((r: any) => ({
              insumoId: r.insumoId,
              cantidad: r.cantidad,
              unidadMedida: r.unidadMedida
            }))
          }
        }
      });

      return { success: true };
    }
  } catch (error: any) {
    console.error("Error en base de datos:", error);
    return { success: false, error: error.message || "Error desconocido en el servidor" };
  }
}

// 3. OBTENER PRODUCTOS AUTORIZADOS PARA MENÚS DE EVENTOS
export async function getProductosAutorizados() {
  try {
    const productos = await prisma.producto.findMany({
      where: {
        estadoPropuesta: EstadoPropuesta.AUTORIZADO // ✅ CORRECCIÓN 3: Uso del Enum en el buscador
      },
      include: {
        recetas: {
          include: { insumo: true }
        }
      }
    });

    return productos.map(p => {
      const costoBase = p.recetas.reduce((acc, r) => {
        return acc + (Number(r.cantidad) * Number(r.insumo.precioUnitario));
      }, 0);

      return {
        id: p.id.toString(),
        nombre: p.nombre,
        categoria: p.categoria,
        costoProduccion: costoBase,
        precioVenta: Number(p.precio)
      };
    });
  } catch (error) {
    console.error("Error al obtener productos autorizados:", error);
    return [];
  }
}

// --- EVENTOS / BANQUETES ---

export async function guardarPropuestaMenu(data: any, sendToAuth: boolean) {
  try {
    // ✅ AQUÍ ESTÁ LA SOLUCIÓN 2: Usar el Enum en lugar de texto ('PENDIENTE' o 'BORRADOR')
    // Esto evita que TypeScript llore porque espera el tipo EstadoPropuesta
    const estadoFinal = sendToAuth ? EstadoPropuesta.PENDIENTE : EstadoPropuesta.BORRADOR; 
    let menuGuardado;
    
    if (data.id) {
      menuGuardado = await prisma.propuestaMenu.update({
        where: { id: parseInt(data.id) },
        data: {
          nombre: data.nombre,
          descripcion: data.descripcion,
          tipoEvento: data.tipoEvento,
          paxMinimo: data.paxMinimo,
          paxMaximo: data.paxMaximo,
          precioSugeridoPorPax: data.precioSugeridoPorPax,
          notasEspeciales: data.notasEspeciales,
          estado: estadoFinal,
          items: {
            deleteMany: {}, 
            create: data.items.map((item: any) => ({
              productoId: parseInt(item.productoId),
              categoriaServicio: item.categoriaServicio,
              cantidadPorPersona: item.cantidadPorPersona,
              costoUnitarioBase: item.costoUnitarioBase,
            }))
          }
        }
      });
    } else {
      menuGuardado = await prisma.propuestaMenu.create({
        data: {
          // ✅ AQUÍ ESTÁ LA SOLUCIÓN 1: Le decimos a Prisma quién es el Chef (el ID 1 por ahora)
          chefId: 1, 

          nombre: data.nombre,
          descripcion: data.descripcion,
          tipoEvento: data.tipoEvento,
          paxMinimo: data.paxMinimo,
          paxMaximo: data.paxMaximo,
          precioSugeridoPorPax: data.precioSugeridoPorPax,
          notasEspeciales: data.notasEspeciales,
          estado: estadoFinal,
          items: {
            create: data.items.map((item: any) => ({
              productoId: parseInt(item.productoId),
              categoriaServicio: item.categoriaServicio,
              cantidadPorPersona: item.cantidadPorPersona,
              costoUnitarioBase: item.costoUnitarioBase,
            }))
          }
        }
      });
    }

    // Log de auditoría del Caso de Uso implementado
    await prisma.logAuditoria.create({
      data: {
        usuarioId: 1, 
        tabla: 'propuestas_menu',
        operacion: data.id ? 'EDITAR' : 'CREAR',
        registroId: menuGuardado.id,
        descripcion: `Menú de evento [${menuGuardado.nombre}] propuesto por Chef – ${estadoFinal}`,
      }
    });
    
    revalidatePath('/dashboard/chef'); 
    return { success: true };
  } catch (error) {
    console.error("Error guardando propuesta de menú:", error);
    return { success: false, error: "Error al guardar el menú." };
  }
}
export async function getPropuestasMenuChef() {
  try {
    const menus = await prisma.propuestaMenu.findMany({
      include: {
        items: {
          include: { producto: true }
        }
      },
      orderBy: { fechaCreacion: 'desc' }
    });

    return menus.map(m => ({
      id: m.id.toString(),
      nombre: m.nombre,
      descripcion: m.descripcion || '',
      tipoEvento: m.tipoEvento,
      paxMinimo: m.paxMinimo,
      paxMaximo: m.paxMaximo,
      precioSugeridoPorPax: Number(m.precioSugeridoPorPax),
      notasEspeciales: m.notasEspeciales || '',
      estado: m.estado === 'BORRADOR' ? 'Borrador' : (m.estado === 'PENDIENTE' ? 'Pendiente de Autorización' : 'Autorizado'),
      items: m.items.map(item => ({
        productoId: item.productoId.toString(),
        nombre: item.producto.nombre,
        categoriaServicio: item.categoriaServicio,
        cantidadPorPersona: Number(item.cantidadPorPersona),
        costoUnitarioBase: Number(item.costoUnitarioBase)
      }))
    }));
  } catch (error) {
    console.error("Error obteniendo propuestas de menús:", error);
    return [];
  }
}

export async function proponerCambioProducto(data: any) {
  const productoOriginal = await prisma.producto.findUnique({
    where: { id: data.id }
  });

  if (productoOriginal?.estadoPropuesta === EstadoPropuesta.AUTORIZADO) {
    return await prisma.producto.create({
      data: {
        nombre: `${data.nombre} (VERSIÓN NUEVA)`, 
        descripcion: data.descripcion,
        precio: data.precioSugerido,
        categoria: data.categoria,
        // ✅ CORRECCIÓN 5: Uso de Enum
        estadoPropuesta: data.enviarAAutorizar ? EstadoPropuesta.PENDIENTE : EstadoPropuesta.BORRADOR,
        disponible: false, 
        recetas: {
          create: data.receta.map((r: any) => ({
            insumoId: r.insumoId,
            cantidad: r.cantidad,
            unidadMedida: r.unidad
          }))
        }
      }
    });
  } 

  return await prisma.producto.update({
    where: { id: data.id },
    data: { 
      estadoPropuesta: data.enviarAAutorizar ? EstadoPropuesta.PENDIENTE : EstadoPropuesta.BORRADOR,
    }
  });
}


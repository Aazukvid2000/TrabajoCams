import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * POST /api/ventas/pedidos
 * Crea un nuevo pedido con sus detalles
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    let { mesaId, usuarioId, nombreCliente, detalles, observaciones, total } = body;

    // Convertir mesaId a número si viene como string
    if (mesaId) {
      mesaId = parseInt(mesaId, 10);
    }

    // Validación de datos requeridos
    if (!usuarioId || !detalles || detalles.length === 0) {
      return NextResponse.json(
        { error: 'Datos incompletos: usuarioId y detalles son requeridos' },
        { status: 400 }
      );
    }

    // Validación de mesa si existe (buscar por número, no por ID)
    if (mesaId) {
      const mesa = await prisma.mesa.findUnique({ where: { numero: mesaId } });
      if (!mesa) {
        return NextResponse.json(
          { error: `Mesa ${mesaId} no encontrada` },
          { status: 404 }
        );
      }
      // Usar el ID real de la mesa
      mesaId = mesa.id;
    }

    // Validación de usuario (mesero)
    const usuario = await prisma.usuario.findUnique({
      where: { id: usuarioId },
    });
    if (!usuario || usuario.rol !== 'MESERO') {
      return NextResponse.json(
        { error: 'Mesero no válido o no encontrado' },
        { status: 404 }
      );
    }

    // Validar stock de productos
    for (const detalle of detalles) {
      const producto = await prisma.producto.findUnique({
        where: { id: detalle.productoId },
      });
      if (!producto) {
        return NextResponse.json(
          { error: `Producto con ID ${detalle.productoId} no encontrado` },
          { status: 404 }
        );
      }
      if (!producto.disponible) {
        return NextResponse.json(
          { error: `Producto "${producto.nombre}" no disponible` },
          { status: 400 }
        );
      }
    }

    // Crear el pedido con detalles
    const pedido = await prisma.pedido.create({
      data: {
        mesaId: mesaId || undefined,
        usuarioId,
        nombreCliente: nombreCliente || undefined,
        observaciones: observaciones || undefined,
        total: total ? parseFloat(total.toString()) : 0,
        estado: 'PENDIENTE',
        detallesPedido: {
          createMany: {
            data: detalles.map((detalle: any) => ({
              productoId: parseInt(detalle.productoId, 10),
              cantidad: parseInt(detalle.cantidad, 10),
              precioUnitario: parseFloat(detalle.precioUnitario.toString()),
              subtotal: parseFloat(detalle.subtotal.toString()),
              observaciones: detalle.observaciones || undefined,
            })),
          },
        },
      },
      include: {
        detallesPedido: {
          include: { producto: true },
        },
        mesa: true,
        usuario: true,
      },
    });

    // Actualizar estado de la mesa si existe
    if (mesaId) {
      await prisma.mesa.update({
        where: { id: mesaId },
        data: { estado: 'OCUPADA' },
      });
    }

    // Registrar en auditoría (solo información esencial, no el objeto completo)
    try {
      const detallesCount = detalles.length;
      await prisma.logAuditoria.create({
        data: {
          usuarioId,
          tabla: 'pedidos',
          operacion: 'CREAR',
          registroId: pedido.id,
          datosNuevos: JSON.stringify({
            id: pedido.id,
            mesaId: pedido.mesaId,
            total: pedido.total,
            estado: pedido.estado,
            detallesCount,
          }),
          descripcion: `Pedido #${pedido.id} creado - Total: ${total}, Items: ${detallesCount}`,
        },
      });
    } catch (auditError) {
      console.warn('Error registering audit log:', auditError);
      // No bloquear la creación del pedido si falla la auditoría
    }

    return NextResponse.json(pedido, { status: 201 });
  } catch (error: any) {
    console.error('Error creating pedido:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      meta: error.meta,
    });
    return NextResponse.json(
      { 
        error: error.message || 'Error al crear el pedido',
        details: error.meta?.message || error.meta
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/ventas/pedidos
 * Obtiene todos los pedidos o uno específico por ID en query params
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    // Si hay ID, obtener pedido específico
    if (id) {
      const pedido = await prisma.pedido.findUnique({
        where: { id: parseInt(id) },
        include: {
          detallesPedido: {
            include: { producto: true },
          },
          mesa: true,
          usuario: true,
        },
      });

      if (!pedido) {
        return NextResponse.json(
          { error: 'Pedido no encontrado' },
          { status: 404 }
        );
      }

      return NextResponse.json(pedido);
    }

    // Si no hay ID, obtener todos los pedidos
    const pedidos = await prisma.pedido.findMany({
      include: {
        detallesPedido: {
          include: { producto: true },
        },
        mesa: true,
        usuario: true,
      },
      orderBy: { fechaCreacion: 'desc' },
    });

    return NextResponse.json(pedidos);
  } catch (error) {
    console.error('Error fetching pedidos:', error);
    return NextResponse.json(
      { error: 'Error al obtener pedidos' },
      { status: 500 }
    );
  }
}


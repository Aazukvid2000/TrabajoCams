import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/ventas/pedidos/:id
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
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
  } catch (error) {
    console.error('Error fetching pedido:', error);
    return NextResponse.json(
      { error: 'Error al obtener el pedido' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/ventas/pedidos/:id
 * Actualiza el estado de un pedido
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { estado } = body;

    if (!estado) {
      return NextResponse.json(
        { error: 'Estado requerido' },
        { status: 400 }
      );
    }

    const pedidoActualizado = await prisma.pedido.update({
      where: { id: parseInt(id) },
      data: { estado },
      include: {
        detallesPedido: {
          include: { producto: true },
        },
        mesa: true,
        usuario: true,
      },
    });

    return NextResponse.json(pedidoActualizado);
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Error al actualizar el pedido';
    console.error('Error updating pedido:', error);
    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/ventas/pedidos/:id
 * Elimina un pedido y libera la mesa si no hay más pedidos
 */
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const pedidoId = parseInt(id);

    // Obtener el pedido para saber la mesaId
    const pedido = await prisma.pedido.findUnique({
      where: { id: pedidoId },
    });

    if (!pedido) {
      return NextResponse.json(
        { error: 'Pedido no encontrado' },
        { status: 404 }
      );
    }

    // Eliminar primero los detalles del pedido
    await prisma.detallePedido.deleteMany({
      where: { pedidoId },
    });

    // Eliminar la cuenta si existe (con onDelete: Cascade, no debería ser necesario)
    await prisma.cuenta.deleteMany({
      where: { pedidoId },
    });

    // Luego eliminar el pedido
    const pedidoEliminado = await prisma.pedido.delete({
      where: { id: pedidoId },
    });

    // Liberar la mesa si existe
    let mesaLiberada = false;
    if (pedido.mesaId) {
      // Verificar si hay otros pedidos activos en la mesa
      const pedidosActivos = await prisma.pedido.findMany({
        where: {
          mesaId: pedido.mesaId,
          estado: { in: ['PENDIENTE', 'PREPARANDO', 'LISTO'] },
        },
      });

      // Si no hay más pedidos activos, cambiar mesa a DISPONIBLE
      if (pedidosActivos.length === 0) {
        await prisma.mesa.update({
          where: { id: pedido.mesaId },
          data: { estado: 'DISPONIBLE' },
        });
        mesaLiberada = true;
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Pedido eliminado exitosamente',
      mesaLiberada
    });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Error desconocido';
    console.error('DELETE Error:', error);
    return NextResponse.json(
      { error: 'Error al eliminar el pedido', details: errorMsg },
      { status: 500 }
    );
  }
}

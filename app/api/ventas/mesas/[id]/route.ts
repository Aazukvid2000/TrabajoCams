import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/ventas/mesas/:id
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const mesa = await prisma.mesa.findUnique({
      where: { id: parseInt(id) },
    });

    if (!mesa) {
      return NextResponse.json(
        { error: 'Mesa no encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json(mesa);
  } catch (error) {
    console.error('Error fetching mesa:', error);
    return NextResponse.json(
      { error: 'Error al obtener la mesa' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/ventas/mesas/:id
 * Actualiza el estado de una mesa
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    // Validar que el estado sea válido
    const estadosValidos = ['DISPONIBLE', 'OCUPADA', 'APARTADA'];
    if (!estadosValidos.includes(estado)) {
      return NextResponse.json(
        { error: `Estado inválido. Debe ser uno de: ${estadosValidos.join(', ')}` },
        { status: 400 }
      );
    }

    const mesaActualizada = await prisma.mesa.update({
      where: { id: parseInt(id) },
      data: { estado },
    });

    return NextResponse.json(mesaActualizada);
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Error al actualizar la mesa';
    console.error('Error updating mesa:', error);
    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/ventas/mesas/:id
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    // Verificar que no haya pedidos activos en esta mesa
    const pedidosActivos = await prisma.pedido.findMany({
      where: {
        mesaId: parseInt(id),
        estado: { in: ['PENDIENTE', 'PREPARANDO', 'LISTO'] },
      },
    });

    if (pedidosActivos.length > 0) {
      return NextResponse.json(
        { error: 'No se puede eliminar una mesa con pedidos activos' },
        { status: 400 }
      );
    }

    const mesa = await prisma.mesa.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json(mesa);
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Error al eliminar la mesa';
    console.error('Error deleting mesa:', error);
    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    );
  }
}

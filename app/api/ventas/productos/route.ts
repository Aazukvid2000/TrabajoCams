import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/ventas/productos
 * Obtiene todos los productos disponibles
 */
export async function GET() {
  try {
    const productos = await prisma.producto.findMany({
      where: { disponible: true },
      orderBy: { categoria: 'asc' },
    });

    return NextResponse.json(productos);
  } catch (error) {
    console.error('Error fetching productos:', error);
    return NextResponse.json(
      { error: 'Error al obtener productos' },
      { status: 500 }
    );
  }
}

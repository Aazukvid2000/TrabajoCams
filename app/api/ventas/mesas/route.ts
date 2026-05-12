import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/ventas/mesas
 * Obtiene todas las mesas disponibles
 */
export async function GET() {
  try {
    const mesas = await prisma.mesa.findMany({
      orderBy: { numero: 'asc' },
    });

    return NextResponse.json(mesas);
  } catch (error) {
    console.error('Error fetching mesas:', error);
    return NextResponse.json(
      { error: 'Error al obtener mesas' },
      { status: 500 }
    );
  }
}

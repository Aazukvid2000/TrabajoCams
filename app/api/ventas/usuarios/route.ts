import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/ventas/usuarios
 * Obtiene usuarios por rol
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rol = searchParams.get('rol') || 'MESERO';

    const usuarios = await prisma.usuario.findMany({
      where: { rol: rol as any, activo: true },
      select: { id: true, nombre: true, apellido: true, rol: true, email: true },
      take: 10,
    });

    // Mapear para asegurar que id es número
    const usuariosFormateados = usuarios.map(u => ({
      ...u,
      id: u.id.toString(), // Convertir a string para JSON, pero será parseado en el frontend
    }));

    return NextResponse.json(usuariosFormateados);
  } catch (error) {
    console.error('Error fetching usuarios:', error);
    return NextResponse.json(
      { error: 'Error al obtener usuarios' },
      { status: 500 }
    );
  }
}


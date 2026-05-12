import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const losParams = await params;
    const id = parseInt(losParams.id);
    const body = await request.json();
    const { tipo } = body;

    // 1. Validar que el ID sea un número válido
    if (isNaN(id)) {
      return NextResponse.json({ error: 'ID de propuesta no válido' }, { status: 400 });
    }

    // 2. Ejecutar la actualización según el tipo
    if (tipo === 'MENU_EVENTO' || tipo === 'MENU') {
      await prisma.propuestaMenu.update({
        where: { id },
        data: { estado: 'AUTORIZADO' }, // Verifica que coincida con tu Enum
      });
    } else if (tipo === 'RECETA_NUEVA' || tipo === 'RECETA') {
      await prisma.producto.update({
        where: { id },
        data: { estadoPropuesta: 'AUTORIZADO' }, 
      });
    } else {
      return NextResponse.json({ error: 'Tipo de propuesta no reconocido' }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: "Autorizado correctamente" });

  } catch (error: any) {
    console.error('Error al aprobar:', error);
    // Si Prisma lanza error porque no encontró el registro:
    return NextResponse.json({ 
      error: 'No se pudo actualizar la base de datos',
      details: error.message 
    }, { status: 500 });
  }
}
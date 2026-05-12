import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const losParams = await params;
    const id = parseInt(losParams.id);

    const body = await request.json();
    const { comentario } = body;

    if (!comentario || comentario.trim() === '') {
      return NextResponse.json(
        { error: 'El comentario es obligatorio para rechazar' },
        { status: 400 }
      );
    }

    // CAMBIO AQUÍ: de propuesta a propuestaMenu
    const propuesta = await prisma.propuestaMenu.update({
      where: { id },
      data: { 
        estado: 'RECHAZADO',
        comentario: comentario
      },
    });

    return NextResponse.json(propuesta);
  } catch (error) {
    console.error('Error en el endpoint de rechazar:', error);
    return NextResponse.json({ error: 'Error al rechazar la propuesta' }, { status: 500 });
  }
}
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const losParams = await params;
    const id = parseInt(losParams.id);
    
    // Leemos qué tipo de propuesta nos mandó el Frontend
    const body = await request.json();
    const { tipo } = body;

    if (tipo === 'MENU_EVENTO') {
      await prisma.propuestaMenu.update({
        where: { id },
        data: { estado: 'AUTORIZADO' }, 
      });
    } else {
      // Si es RECETA_NUEVA
      await prisma.producto.update({
        where: { id },
        data: { estadoPropuesta: 'AUTORIZADO' }, 
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error al aprobar:', error);
    return NextResponse.json({ error: 'Error al aprobar' }, { status: 500 });
  }
}
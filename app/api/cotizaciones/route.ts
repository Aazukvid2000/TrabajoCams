import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; // Asegúrate de que esta ruta apunte a tu instancia de Prisma

// Traer todas las cotizaciones de la BD
export async function GET() {
  try {
    const cotizaciones = await prisma.cotizacion.findMany({
      orderBy: { fechaCreacion: 'desc' },
    });
    return NextResponse.json(cotizaciones);
  } catch (error) {
    return NextResponse.json({ error: 'Error al obtener cotizaciones' }, { status: 500 });
  }
}

// Crear una nueva cotización en la BD
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { clienteNombre, clienteEmail, clienteTelefono, descripcion, monto, usuarioId } = body;

    const nuevaCotizacion = await prisma.cotizacion.create({
      data: {
        clienteNombre,
        clienteEmail: clienteEmail || 'sin@correo.com',
        clienteTelefono: clienteTelefono || '0000000000',
        descripcion,
        monto,
        usuarioId: usuarioId || 1, // OJO: Asumimos que el gerente es el ID 1 temporalmente
        estado: 'PENDIENTE',
      }
    });

    return NextResponse.json(nuevaCotizacion, { status: 201 });
  } catch (error) {
    console.error("Error al crear:", error);
    return NextResponse.json({ error: 'Error al guardar la cotización' }, { status: 500 });
  }
}
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // 1. Buscamos Menús
    const menus = await prisma.propuestaMenu.findMany({
      where: { estado: 'PENDIENTE' },
      include: { chef: true } // Intentamos traer al chef
    });

    // 2. Buscamos Recetas
    const recetas = await prisma.propuestaReceta.findMany({
      where: { estado: 'PENDIENTE' },
      include: { chef: true }
    });

    // 3. Unificamos con seguridad (Check de m.chef)
    const todasLasPropuestas = [
      ...menus.map(m => ({
        id: m.id,
        tipo: 'MENU',
        nombre: m.nombre,
        descripcion: m.descripcion,
        estado: m.estado,
        // Si m.chef existe, ponemos nombre. Si no, ponemos un texto de aviso.
        chef: m.chef ? `${m.chef.nombre} ${m.chef.apellido}` : 'Chef no encontrado',
        fechaCreacion: m.fechaCreacion
      })),
      ...recetas.map(r => ({
        id: r.id,
        tipo: 'RECETA',
        nombre: r.nombre,
        descripcion: r.descripcion,
        estado: r.estado,
        // Lo mismo aquí para las recetas
        chef: r.chef ? `${r.chef.nombre} ${r.chef.apellido}` : 'Chef no encontrado',
        fechaCreacion: r.fechaCreacion
      }))
    ];

    return NextResponse.json(todasLasPropuestas);
  } catch (error) {
    console.error('Error en API propuestas:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
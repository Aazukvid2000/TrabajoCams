/**
 * Ruta API de Administración - Roles (ADAPTADA)
 * Ubicación: app/api/admin/roles/route.ts
 * 
 * GET /api/admin/roles - Listar usuarios por rol
 * POST /api/admin/roles - Crear usuario con rol
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET: Listar usuarios por rol
 * Query params: ?rol=ADMINISTRADOR
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const rolParam = searchParams.get('rol');

    // Obtener usuarios
    const usuarios = await prisma.usuario.findMany({
      where: rolParam ? { rol: rolParam } : undefined,
      select: {
        id: true,
        nombre: true,
        apellido: true,
        email: true,
        rol: true,
        activo: true,
        fechaCreacion: true,
      },
      orderBy: { nombre: 'asc' },
    });

    return NextResponse.json(
      {
        total: usuarios.length,
        usuarios,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Error desconocido';
    console.error('Error obteniendo usuarios por rol:', errorMsg);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

/**
 * POST: Crear nuevo usuario con rol
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();

    // Validar entrada
    if (!body.nombre || typeof body.nombre !== 'string') {
      return NextResponse.json(
        { error: 'nombre es requerido' },
        { status: 400 }
      );
    }

    if (!body.email || typeof body.email !== 'string') {
      return NextResponse.json(
        { error: 'email es requerido' },
        { status: 400 }
      );
    }

    if (!body.rol || typeof body.rol !== 'string') {
      return NextResponse.json(
        { error: 'rol es requerido' },
        { status: 400 }
      );
    }

    // Crear usuario
    const usuarioCreado = await prisma.usuario.create({
      data: {
        nombre: body.nombre,
        apellido: body.apellido || '',
        email: body.email,
        contrasena: body.contrasena || 'default123',
        rol: body.rol,
        telefono: body.telefono,
        activo: true,
      },
    });

    return NextResponse.json(
      {
        mensaje: 'Usuario creado exitosamente',
        usuario: {
          id: usuarioCreado.id,
          nombre: usuarioCreado.nombre,
          email: usuarioCreado.email,
          rol: usuarioCreado.rol,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Error desconocido';
    console.error('Error creando usuario:', errorMsg);
    return NextResponse.json(
      { error: 'Error interno del servidor', detalles: errorMsg },
      { status: 500 }
    );
  }
}

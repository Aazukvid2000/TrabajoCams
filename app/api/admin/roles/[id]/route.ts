/**
 * Ruta API de Administración - Rol por ID
 * Ubicación: app/api/admin/roles/[id]/route.ts
 * 
 * GET /api/admin/roles/[id] - Obtener rol específico
 * PUT /api/admin/roles/[id] - Actualizar rol
 */

import { NextRequest, NextResponse } from 'next/server';
import { AdminService } from '@/lib/servicios-admin';
import type { UpdateRolDTO } from '@/modules/admin/types/admin';

/**
 * GET: Obtener rol por ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const rolId = parseInt(id, 10);
    if (isNaN(rolId)) {
      return NextResponse.json(
        { error: 'ID de rol inválido' },
        { status: 400 }
      );
    }

    // Obtener todos los roles y filtrar
    const roles = await AdminService.obtenerRoles();
    const rol = roles.find((r) => r.id === rolId);

    if (!rol) {
      return NextResponse.json(
        { error: 'Rol no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json(rol, { status: 200 });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Error desconocido';
    console.error('Error obteniendo rol:', errorMsg);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

/**
 * PUT: Actualizar rol
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const rolId = parseInt(id, 10);
    if (isNaN(rolId)) {
      return NextResponse.json(
        { error: 'ID de rol inválido' },
        { status: 400 }
      );
    }

    const body: UpdateRolDTO = await request.json();

    // Validar entrada
    if (body.nombre && typeof body.nombre !== 'string') {
      return NextResponse.json(
        { error: 'nombre debe ser texto' },
        { status: 400 }
      );
    }

    if (body.descripcion && typeof body.descripcion !== 'string') {
      return NextResponse.json(
        { error: 'descripción debe ser texto' },
        { status: 400 }
      );
    }

    if (body.permisos && !Array.isArray(body.permisos)) {
      return NextResponse.json(
        { error: 'permisos debe ser un array' },
        { status: 400 }
      );
    }

    // Actualizar rol
    const rolActualizado = await AdminService.actualizarRol(rolId, body);

    return NextResponse.json(
      {
        mensaje: 'Rol actualizado exitosamente',
        rol: rolActualizado,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Error desconocido';
    console.error('Error actualizando rol:', errorMsg);

    if (errorMsg.includes('Rol no encontrado')) {
      return NextResponse.json(
        { error: 'Rol no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: 'Error interno del servidor', detalles: errorMsg },
      { status: 500 }
    );
  }
}

/**
 * Ruta API de Administración - Usuario por ID
 * Ubicación: app/api/admin/usuarios/[id]/route.ts
 * 
 * GET /api/admin/usuarios/[id] - Obtener usuario específico
 * PUT /api/admin/usuarios/[id] - Actualizar usuario
 * DELETE /api/admin/usuarios/[id] - Eliminar usuario (soft delete)
 */

import { NextRequest, NextResponse } from 'next/server';
import { AdminService } from '@/lib/servicios-admin';
import { ValidadorFactory } from '@/lib/validacion';
import type { UpdateUsuarioDTO } from '@/modules/admin/types/admin';

/**
 * GET: Obtener usuario por ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const usuarioId = parseInt(id, 10);
    if (isNaN(usuarioId)) {
      return NextResponse.json(
        { error: 'ID de usuario inválido' },
        { status: 400 }
      );
    }

    const usuario = await AdminService.obtenerUsuarioPorId(usuarioId);
    if (!usuario) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    // Remover contraseña
    const { contraseña, ...usuarioSinContraseña } = usuario;

    return NextResponse.json(usuarioSinContraseña, { status: 200 });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Error desconocido';
    console.error('Error obteniendo usuario:', errorMsg);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

/**
 * PUT: Actualizar usuario
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const usuarioId = parseInt(id, 10);
    if (isNaN(usuarioId)) {
      return NextResponse.json(
        { error: 'ID de usuario inválido' },
        { status: 400 }
      );
    }

    const body: UpdateUsuarioDTO = await request.json();

    // Validar entrada
    const validador = ValidadorFactory.getUsuario();
    if (!validador.validarActualizacion(body)) {
      return NextResponse.json(
        {
          error: 'Validación fallida',
          detalles: validador.obtenerErrores(),
        },
        { status: 400 }
      );
    }

    // Actualizar usuario
    const usuarioActualizado = await AdminService.actualizarUsuario(usuarioId, body);

    // Remover contraseña
    const { contraseña, ...usuarioSinContraseña } = usuarioActualizado;

    return NextResponse.json(
      {
        mensaje: 'Usuario actualizado exitosamente',
        usuario: usuarioSinContraseña,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Error desconocido';
    console.error('Error actualizando usuario:', errorMsg);

    if (errorMsg.includes('Usuario no encontrado')) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: 'Error interno del servidor', detalles: errorMsg },
      { status: 500 }
    );
  }
}

/**
 * DELETE: Eliminar usuario (soft delete -> INACTIVO)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const usuarioId = parseInt(id, 10);
    if (isNaN(usuarioId)) {
      return NextResponse.json(
        { error: 'ID de usuario inválido' },
        { status: 400 }
      );
    }

    const usuarioEliminado = await AdminService.eliminarUsuario(usuarioId);

    return NextResponse.json(
      {
        mensaje: 'Usuario eliminado exitosamente',
        usuario: {
          id: usuarioEliminado.id,
          nombre: usuarioEliminado.nombre,
          estado: usuarioEliminado.estado,
        },
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Error desconocido';
    console.error('Error eliminando usuario:', errorMsg);

    if (errorMsg.includes('Usuario no encontrado')) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: 'Error interno del servidor', detalles: errorMsg },
      { status: 500 }
    );
  }
}

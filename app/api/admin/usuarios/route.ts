/**
 * Ruta API de Administración - Usuarios
 * Ubicación: app/api/admin/usuarios/route.ts
 * 
 * GET /api/admin/usuarios - Listar usuarios
 * POST /api/admin/usuarios - Crear usuario
 */

import { NextRequest, NextResponse } from 'next/server';
import { AdminService } from '@/lib/servicios-admin';
import { ValidadorFactory } from '@/lib/validacion';
import type { CreateUsuarioDTO, EstadoUsuario } from '@/modules/admin/types/admin';

/**
 * GET: Listar usuarios con filtros opcionales
 * Query params: ?estado=ACTIVO&rolId=1
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    
    // Obtener filtros de query params
    const estado = searchParams.get('estado') as EstadoUsuario | null;
    const rolId = searchParams.get('rolId');

    const filtro = {
      ...(estado && { estado }),
      ...(rolId && { rolId: parseInt(rolId, 10) }),
    };

    // Obtener usuarios
    const usuarios = await AdminService.obtenerUsuarios(filtro);

    // Remover contraseñas de la respuesta
    const usuariosSinContraseña = usuarios.map(({ contraseña, ...rest }) => rest);

    return NextResponse.json(
      {
        total: usuarios.length,
        usuarios: usuariosSinContraseña,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Error desconocido';
    console.error('Error obteniendo usuarios:', errorMsg);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

/**
 * POST: Crear nuevo usuario
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body: CreateUsuarioDTO = await request.json();

    // Validar entrada
    const validador = ValidadorFactory.getUsuario();
    if (!validador.validar(body)) {
      return NextResponse.json(
        {
          error: 'Validación fallida',
          detalles: validador.obtenerErrores(),
        },
        { status: 400 }
      );
    }

    // Crear usuario
    const usuarioCreado = await AdminService.crearUsuario(body);

    return NextResponse.json(
      {
        mensaje: 'Usuario creado exitosamente',
        usuario: {
          id: usuarioCreado.id,
          nombre: usuarioCreado.nombre,
          email: usuarioCreado.email,
          estado: usuarioCreado.estado,
          rolId: usuarioCreado.rolId,
          fechaCreacion: usuarioCreado.fechaCreacion,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Error desconocido';
    console.error('Error creando usuario:', errorMsg);

    if (errorMsg.includes('email ya está registrado')) {
      return NextResponse.json(
        { error: 'El email ya está registrado' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Error interno del servidor', detalles: errorMsg },
      { status: 500 }
    );
  }
}

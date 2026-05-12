/**
 * Ruta API de Autenticación - Get Current User
 * Ubicación: app/api/auth/me/route.ts
 * 
 * GET /api/auth/me
 * Obtiene la información del usuario autenticado actualmente
 */

import { NextRequest, NextResponse } from 'next/server';
import { AdminService } from '@/lib/servicios-admin';

/**
 * GET: Obtener usuario actual
 * Requiere token en header Authorization: Bearer <token>
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    // Obtener token del header
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Token no proporcionado o inválido' },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7); // Remover "Bearer "

    // TODO: Validar token con JWT cuando se implemente
    // Por ahora, parsear el token simple: token_<userId>_<timestamp>
    const tokenParts = token.split('_');
    if (tokenParts.length < 2) {
      return NextResponse.json(
        { error: 'Token inválido' },
        { status: 401 }
      );
    }

    const userId = parseInt(tokenParts[1], 10);
    if (isNaN(userId)) {
      return NextResponse.json(
        { error: 'Token inválido' },
        { status: 401 }
      );
    }

    // Obtener usuario
    const usuario = await AdminService.obtenerUsuarioPorId(userId);
    if (!usuario) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    // Obtener permisos
    const permisos = await AdminService.obtenerPermisosRol(usuario.rolId);

    return NextResponse.json({
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        estado: usuario.estado,
        rolId: usuario.rolId,
        rol: usuario.rol?.nombre,
      },
      permisos,
    });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Error desconocido';
    console.error('Error en GET /me:', errorMsg);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

/**
 * POST: Logout
 * Invalida la sesión actual
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // Crear respuesta que elimina la cookie
    const response = NextResponse.json(
      { mensaje: 'Sesión cerrada exitosamente' },
      { status: 200 }
    );

    // Limpiar cookie de autenticación
    response.cookies.delete('authToken');

    return response;
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Error desconocido';
    console.error('Error en logout:', errorMsg);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

/**
 * Ruta API de Autenticación - Login
 * Ubicación: app/api/auth/login/route.ts
 * 
 * POST /api/auth/login
 * Autentica un usuario con email y contraseña
 */

import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/servicios-admin';
import { ValidadorFactory } from '@/lib/validacion';
import type { LoginCredentials, AuthResponse } from '@/modules/admin/types/admin';

/**
 * POST: Autenticar usuario
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body: LoginCredentials = await request.json();

    // Validar entrada
    const validador = ValidadorFactory.getUsuario();
    if (!validador.validarLogin(body)) {
      return NextResponse.json(
        {
          error: 'Validación fallida',
          detalles: validador.obtenerErrores(),
        },
        { status: 400 }
      );
    }

    // Validar credenciales
    const usuarioAutenticado = await AuthService.validarCredenciales(body);
    if (!usuarioAutenticado) {
      return NextResponse.json(
        { error: 'Email o contraseña incorrectos' },
        { status: 401 }
      );
    }

    // Generar token
    const token = AuthService.generarToken(usuarioAutenticado.id);

    // Preparar respuesta
    const response: AuthResponse = {
      token,
      usuario: {
        id: usuarioAutenticado.id,
        nombre: usuarioAutenticado.nombre,
        email: usuarioAutenticado.email,
        estado: 'ACTIVO' as any, // Adaptado al schema
        rolId: usuarioAutenticado.rolId,
        fechaCreacion: new Date().toISOString(),
      },
      permiso: usuarioAutenticado.permisos,
    };

    // Crear response con cookie de sesión
    const httpResponse = NextResponse.json(response, { status: 200 });
    
    // Opcional: Agregar cookie de sesión
    httpResponse.cookies.set('authToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 días
    });

    return httpResponse;
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Error desconocido';
    console.error('Error en login:', errorMsg);
    return NextResponse.json(
      { error: 'Error interno del servidor', detalles: errorMsg },
      { status: 500 }
    );
  }
}

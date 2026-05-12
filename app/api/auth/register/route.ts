/**
 * Ruta API de Autenticación - Register
 * Ubicación: app/api/auth/register/route.ts
 * 
 * POST /api/auth/register
 * Registra un nuevo usuario (solo para admins por ahora)
 */

import { NextRequest, NextResponse } from 'next/server';
import { AdminService } from '@/lib/servicios-admin';
import { ValidadorFactory } from '@/lib/validacion';
import type { CreateUsuarioDTO } from '@/modules/admin/types/admin';

/**
 * POST: Registrar nuevo usuario
 * NOTA: En producción, esto debería estar protegido por autenticación + autorización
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

    // Verificar que rolId exista y sea válido
    if (!body.rolId || typeof body.rolId !== 'number') {
      return NextResponse.json(
        { error: 'rolId es requerido y debe ser un número' },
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
          rolId: usuarioCreado.rolId,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Error desconocido';
    console.error('Error en register:', errorMsg);

    // Manejar errores específicos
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

/**
 * Middleware de Autenticación
 * Ubicación: lib/auth-middleware.ts
 * 
 * Middleware para proteger rutas que requieren autenticación
 * y validar permisos del usuario
 */

import { NextRequest, NextResponse } from 'next/server';
import { AdminService } from './servicios-admin';
import type { UsuarioAutenticado } from '@/modules/admin/types/admin';

/**
 * Interfaz extendida de NextRequest con usuario
 */
export interface AuthenticatedRequest extends NextRequest {
  usuario?: UsuarioAutenticado;
  permisos?: string[];
}

/**
 * Clase para manejo de autenticación
 */
export class AuthMiddleware {
  /**
   * Extraer token del header Authorization
   */
  static extraerToken(request: NextRequest): string | null {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    return authHeader.substring(7);
  }

  /**
   * Extraer usuario del token
   * NOTA: Implementación simple. En producción usar JWT
   */
  static async extraerUsuarioDelToken(
    token: string
  ): Promise<UsuarioAutenticado | null> {
    try {
      // Parse token simple: token_<userId>_<timestamp>
      const tokenParts = token.split('_');
      if (tokenParts.length < 2) {
        return null;
      }

      const userId = parseInt(tokenParts[1], 10);
      if (isNaN(userId)) {
        return null;
      }

      // Obtener usuario
      const usuario = await AdminService.obtenerUsuarioPorId(userId);
      if (!usuario) {
        return null;
      }

      // Obtener permisos
      const permisos = await AdminService.obtenerPermisosRol(usuario.rolId);

      return {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
        rolId: usuario.rolId,
        permisos,
        token,
      };
    } catch (error) {
      console.error('Error extrayendo usuario del token:', error);
      return null;
    }
  }

  /**
   * Validar autenticación en una ruta
   * Uso: const autenticado = await AuthMiddleware.validarAutenticacion(request);
   */
  static async validarAutenticacion(
    request: NextRequest
  ): Promise<{ valido: boolean; usuario?: UsuarioAutenticado; error?: string }> {
    const token = this.extraerToken(request);
    if (!token) {
      return { valido: false, error: 'Token no proporcionado' };
    }

    const usuario = await this.extraerUsuarioDelToken(token);
    if (!usuario) {
      return { valido: false, error: 'Token inválido' };
    }

    return { valido: true, usuario };
  }

  /**
   * Validar que el usuario tenga un permiso específico
   */
  static tienePermiso(
    permisos: string[],
    permiso: string
  ): boolean {
    return permisos.includes(permiso);
  }

  /**
   * Validar que el usuario tenga alguno de los permisos requeridos
   */
  static tieneAlgunoPermiso(
    permisos: string[],
    permisosRequeridos: string[]
  ): boolean {
    return permisosRequeridos.some((p) => permisos.includes(p));
  }

  /**
   * Crear respuesta de error de autenticación
   */
  static respuestaNoAutenticado(mensaje = 'No autenticado'): NextResponse {
    return NextResponse.json({ error: mensaje }, { status: 401 });
  }

  /**
   * Crear respuesta de error de autorización
   */
  static respuestaNoAutorizado(mensaje = 'No autorizado'): NextResponse {
    return NextResponse.json({ error: mensaje }, { status: 403 });
  }
}

/**
 * Decorador/wrapper para proteger rutas GET
 */
export async function protegerRutaGET(
  request: NextRequest,
  handler: (request: NextRequest, usuario: UsuarioAutenticado) => Promise<NextResponse>,
  permisosRequeridos?: string[]
): Promise<NextResponse> {
  const { valido, usuario, error } = await AuthMiddleware.validarAutenticacion(request);

  if (!valido || !usuario) {
    return AuthMiddleware.respuestaNoAutenticado(error);
  }

  // Validar permisos si se especifican
  if (permisosRequeridos && permisosRequeridos.length > 0) {
    if (!AuthMiddleware.tieneAlgunoPermiso(usuario.permisos, permisosRequeridos)) {
      return AuthMiddleware.respuestaNoAutorizado('Permiso insuficiente');
    }
  }

  return handler(request, usuario);
}

/**
 * Decorador/wrapper para proteger rutas POST/PUT/DELETE
 */
export async function protegerRutaPOST(
  request: NextRequest,
  handler: (request: NextRequest, usuario: UsuarioAutenticado) => Promise<NextResponse>,
  permisosRequeridos?: string[]
): Promise<NextResponse> {
  return protegerRutaGET(request, handler, permisosRequeridos);
}

/**
 * Hook para usar en componentes cliente
 * Obtener token del localStorage
 */
export function obtenerTokenDelStorage(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('authToken');
}

/**
 * Hook para usar en componentes cliente
 * Guardar token en localStorage
 */
export function guardarTokenEnStorage(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('authToken', token);
}

/**
 * Hook para usar en componentes cliente
 * Limpiar token del localStorage
 */
export function limpiarTokenDelStorage(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('authToken');
}

/**
 * Hook para usar en componentes cliente
 * Crear headers con autenticación
 */
export function crearHeadersAutenticados(token?: string): HeadersInit {
  const authToken = token || obtenerTokenDelStorage();
  return {
    'Content-Type': 'application/json',
    ...(authToken && { Authorization: `Bearer ${authToken}` }),
  };
}

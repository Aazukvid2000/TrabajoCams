/**
 * Servicios Administrativos (ADAPTADO AL SCHEMA ACTUAL)
 * Ubicación: lib/servicios-admin.ts
 * 
 * Servicios para gestión de usuarios, autenticación y auditoría
 * NOTA: Adaptado para funcionar con el schema de Prisma existente
 */

import { prisma } from './prisma';
import type { LoginCredentials, UsuarioAutenticado } from '@/modules/admin/types/admin';

/**
 * Servicio de Administración (ADAPTADO)
 */
export class AdminService {
  /**
   * Obtener usuario por email
   */
  static async obtenerUsuarioPorEmail(email: string) {
    try {
      const usuario = await prisma.usuario.findUnique({
        where: { email },
      });
      return usuario;
    } catch (error) {
      console.error('Error obteniendo usuario por email:', error);
      return null;
    }
  }

  /**
   * Obtener usuario por ID
   */
  static async obtenerUsuarioPorId(id: number) {
    try {
      const usuario = await prisma.usuario.findUnique({
        where: { id },
      });
      return usuario;
    } catch (error) {
      console.error('Error obteniendo usuario:', error);
      throw new Error('Usuario no encontrado');
    }
  }

  /**
   * Obtener todos los usuarios
   */
  static async obtenerUsuarios(filtro?: { rol?: string; activo?: boolean }) {
    try {
      const usuarios = await prisma.usuario.findMany({
        where: filtro || undefined,
        orderBy: { fechaCreacion: 'desc' },
      });
      return usuarios;
    } catch (error) {
      console.error('Error obteniendo usuarios:', error);
      throw new Error('No se pudieron obtener los usuarios');
    }
  }

  /**
   * Crear usuario
   */
  static async crearUsuario(datos: {
    nombre: string;
    apellido: string;
    email: string;
    contrasena: string;
    rol: 'GERENTE' | 'CHEF' | 'MESERO' | 'CAJERO' | 'CONTADOR' | 'ADMINISTRADOR' | 'CLIENTE';
    telefono?: string;
  }) {
    try {
      const usuarioExistente = await this.obtenerUsuarioPorEmail(datos.email);
      if (usuarioExistente) {
        throw new Error('El email ya está registrado');
      }

      const usuario = await prisma.usuario.create({
        data: {
          nombre: datos.nombre,
          apellido: datos.apellido,
          email: datos.email,
          contrasena: datos.contrasena,
          rol: datos.rol,
          telefono: datos.telefono,
          activo: true,
        },
      });

      return usuario;
    } catch (error) {
      console.error('Error creando usuario:', error);
      throw error;
    }
  }

  /**
   * Actualizar usuario
   */
  static async actualizarUsuario(id: number, datos: Partial<{
    nombre: string;
    apellido: string;
    email: string;
    contrasena: string;
    rol: string;
    activo: boolean;
    telefono: string;
  }>) {
    try {
      const usuarioActualizado = await prisma.usuario.update({
        where: { id },
        data: datos,
      });

      return usuarioActualizado;
    } catch (error) {
      console.error('Error actualizando usuario:', error);
      throw error;
    }
  }

  /**
   * Eliminar usuario (soft delete)
   */
  static async eliminarUsuario(id: number) {
    try {
      const usuarioEliminado = await prisma.usuario.update({
        where: { id },
        data: { activo: false },
      });

      return usuarioEliminado;
    } catch (error) {
      console.error('Error eliminando usuario:', error);
      throw error;
    }
  }

  /**
   * Obtener permisos básicos del rol
   */
  static async obtenerPermisosRol(rol: string): Promise<string[]> {
    const permisos: Record<string, string[]> = {
      ADMINISTRADOR: [
        'ADMIN:READ:USUARIOS',
        'ADMIN:CREATE:USUARIOS',
        'ADMIN:UPDATE:USUARIOS',
        'ADMIN:DELETE:USUARIOS',
        'ADMIN:READ:REPORTES',
        'VENTAS:READ:PEDIDOS',
        'VENTAS:CREATE:PEDIDOS',
        'VENTAS:UPDATE:PEDIDOS',
      ],
      GERENTE: [
        'VENTAS:READ:PEDIDOS',
        'VENTAS:CREATE:PEDIDOS',
        'VENTAS:READ:REPORTES',
      ],
      MESERO: [
        'VENTAS:READ:PEDIDOS',
        'VENTAS:CREATE:PEDIDOS',
      ],
      CHEF: [
        'COCINA:READ:PEDIDOS',
        'COCINA:UPDATE:PEDIDOS',
      ],
      CAJERO: [
        'VENTAS:READ:CUENTAS',
        'VENTAS:UPDATE:CUENTAS',
      ],
      CONTADOR: [
        'FINANZAS:READ:REPORTES',
      ],
      CLIENTE: [
        'EVENTOS:READ:EVENTOS',
      ],
    };

    return permisos[rol] || [];
  }
}

/**
 * Servicio de Autenticación (ADAPTADO)
 */
export class AuthService {
  /**
   * Validar credenciales
   */
  static async validarCredenciales(
    credentials: LoginCredentials
  ): Promise<UsuarioAutenticado | null> {
    try {
      const usuario = await AdminService.obtenerUsuarioPorEmail(credentials.email);
      if (!usuario) {
        return null;
      }

      if (!usuario.activo) {
        return null;
      }

      // TODO: Usar bcryptjs.compare() cuando esté instalado
      // Por ahora comparación directa (¡NO SEGURO EN PRODUCCIÓN!)
      if (usuario.contrasena !== credentials.contraseña) {
        return null;
      }

      // Obtener permisos del rol
      const permisos = await AdminService.obtenerPermisosRol(usuario.rol);

      return {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
        rolId: -1, // No hay rolId en el schema actual
        permisos,
        token: '', // Será generado por la ruta API
      };
    } catch (error) {
      console.error('Error validando credenciales:', error);
      return null;
    }
  }

  /**
   * Validar token (placeholder para futuro JWT)
   */
  static async validarToken(token: string): Promise<UsuarioAutenticado | null> {
    try {
      if (!token) {
        return null;
      }
      // TODO: Implementar validación de JWT
      return null;
    } catch (error) {
      console.error('Error validando token:', error);
      return null;
    }
  }

  /**
   * Generar token (placeholder para futuro JWT)
   */
  static generarToken(usuarioId: number): string {
    // TODO: Implementar JWT con signing
    return `token_${usuarioId}_${Date.now()}`;
  }

  /**
   * Cambiar contraseña
   */
  static async cambiarContraseña(
    usuarioId: number,
    contraseñaActual: string,
    contraseñaNueva: string
  ): Promise<boolean> {
    try {
      const usuario = await AdminService.obtenerUsuarioPorId(usuarioId);
      if (!usuario) {
        throw new Error('Usuario no encontrado');
      }

      // TODO: Usar bcryptjs para comparar contraseña actual
      if (usuario.contrasena !== contraseñaActual) {
        throw new Error('Contraseña actual incorrecta');
      }

      await prisma.usuario.update({
        where: { id: usuarioId },
        data: { contrasena: contraseñaNueva },
      });

      return true;
    } catch (error) {
      console.error('Error cambiando contraseña:', error);
      throw error;
    }
  }
}

/**
 * Servicio de Auditoría (PLACEHOLDER)
 * Se puede mejorar agregando una tabla LogAuditoria en Prisma
 */
export class AuditService {
  /**
   * Registrar una acción en auditoría
   */
  static async registrarAccion(datos: any): Promise<void> {
    try {
      // TODO: Implementar registroulteriormente si es necesario
      console.log('[AUDIT]', datos);
    } catch (error) {
      console.error('Error registrando auditoría:', error);
      // No lanzar error, solo loguear
    }
  }

  /**
   * Obtener logs de auditoría
   */
  static async obtenerLogs(filtro?: any): Promise<any[]> {
    return [];
  }

  /**
   * Obtener logs por usuario
   */
  static async obtenerLogsUsuario(usuarioId: number): Promise<any[]> {
    return [];
  }
}

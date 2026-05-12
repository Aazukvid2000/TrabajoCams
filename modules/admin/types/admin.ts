/**
 * Tipos Administrativos
 * Ubicación: modules/admin/types/admin.ts
 * 
 * Tipos para gestión de usuarios, roles, permisos y auditoría
 */

/**
 * Estados posibles de un usuario
 */
export enum EstadoUsuario {
  ACTIVO = 'ACTIVO',
  INACTIVO = 'INACTIVO',
  SUSPENDIDO = 'SUSPENDIDO',
  BLOQUEADO = 'BLOQUEADO',
}

/**
 * Interfaz de Usuario
 * Representa un usuario del sistema
 */
export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  contraseña?: string; // Solo se incluye en operaciones de escritura
  estado: EstadoUsuario;
  rolId: number;
  rol?: Rol;
  fechaCreacion: string;
  fechaUltimaActividad?: string;
  ultimaIpLoginIntento?: string;
  intentosFallidos?: number;
}

/**
 * Interfaz de Rol
 * Define roles de usuario con permisos asociados
 */
export interface Rol {
  id: number;
  nombre: string;
  descripcion: string;
  permisos: Permiso[];
  usuarioCount?: number;
  activo: boolean;
  fechaCreacion: string;
}

/**
 * Interfaz de Permiso
 * Define permisos granulares del sistema
 */
export interface Permiso {
  id: number;
  nombre: string;
  descripcion: string;
  modulo: 'ADMIN' | 'VENTAS' | 'COCINA' | 'EVENTOS' | 'FINANZAS'; // Módulos del sistema
  accion: 'READ' | 'CREATE' | 'UPDATE' | 'DELETE' | 'EXECUTE';
  recurso: string; // Ej: 'pedidos', 'usuarios', 'mesas', etc.
  activo: boolean;
}

/**
 * Interfaz de Auditoría
 * Registra todas las acciones importantes del sistema
 */
export interface AuditoriaLog {
  id: number;
  usuarioId: number;
  usuario?: Usuario;
  accion: string;
  modulo: 'ADMIN' | 'VENTAS' | 'COCINA' | 'EVENTOS' | 'FINANZAS';
  recursoTipo: string; // Ej: 'Pedido', 'Usuario', 'Mesa', etc.
  recursoId: number; // ID del recurso afectado
  cambiosAnteriores?: Record<string, unknown>; // JSON con valores previos
  cambiosNuevos?: Record<string, unknown>; // JSON con valores nuevos
  ipOrigen: string;
  navegador?: string;
  resultadoExito: boolean;
  mensajeError?: string;
  fechaCreacion: string;
}

/**
 * DTO para crear usuario (sin incluir contraseña hasheada)
 */
export interface CreateUsuarioDTO {
  nombre: string;
  email: string;
  contraseña: string; // Se hashea antes de almacenar
  rolId: number;
}

/**
 * DTO para actualizar usuario
 */
export interface UpdateUsuarioDTO {
  nombre?: string;
  email?: string;
  contraseña?: string;
  rolId?: number;
  estado?: EstadoUsuario;
}

/**
 * DTO para crear rol
 */
export interface CreateRolDTO {
  nombre: string;
  descripcion: string;
  permisos: number[]; // IDs de permisos
}

/**
 * DTO para actualizar rol
 */
export interface UpdateRolDTO {
  nombre?: string;
  descripcion?: string;
  permisos?: number[]; // IDs de permisos
  activo?: boolean;
}

/**
 * DTO para registrar acción en auditoría
 */
export interface CreateAuditoriaDTO {
  usuarioId: number;
  accion: string;
  modulo: 'ADMIN' | 'VENTAS' | 'COCINA' | 'EVENTOS' | 'FINANZAS';
  recursoTipo: string;
  recursoId: number;
  cambiosAnteriores?: Record<string, unknown>;
  cambiosNuevos?: Record<string, unknown>;
  ipOrigen: string;
  navegador?: string;
  resultadoExito: boolean;
  mensajeError?: string;
}

/**
 * Respuesta de autenticación
 */
export interface AuthResponse {
  token: string;
  usuario: Usuario;
  permiso?: string[];
}

/**
 * Credenciales de login
 */
export interface LoginCredentials {
  email: string;
  contraseña: string;
}

/**
 * Contexto de usuario autenticado en la sesión
 */
export interface UsuarioAutenticado {
  id: number;
  email: string;
  nombre: string;
  rolId: number;
  permisos: string[]; // Array de permisos activos
  token: string;
}

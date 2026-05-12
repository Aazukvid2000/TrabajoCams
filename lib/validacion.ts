/**
 * Clases de Validación
 * Ubicación: lib/validacion.ts
 * 
 * Validadores reutilizables para diferentes entidades
 * Nota: Se pueden mejorar con zod/yup cuando se instalen
 */

/**
 * Validador base
 */
abstract class ValidadorBase {
  protected errores: string[] = [];

  obtenerErrores(): string[] {
    return this.errores;
  }

  limpiarErrores(): void {
    this.errores = [];
  }

  esValido(): boolean {
    return this.errores.length === 0;
  }
}

/**
 * Validador de Pedidos
 */
export class ValidadorPedido extends ValidadorBase {
  validar(pedido: any): boolean {
    this.limpiarErrores();

    // Validar mesaId
    if (pedido.mesaId && typeof pedido.mesaId !== 'number') {
      this.errores.push('mesaId debe ser un número');
    }

    // Validar estado
    const estadosValidos = ['PENDIENTE', 'PREPARANDO', 'LISTO', 'ENTREGADO', 'CANCELADO'];
    if (!estadosValidos.includes(pedido.estado)) {
      this.errores.push(`estado debe ser uno de: ${estadosValidos.join(', ')}`);
    }

    // Validar total
    if (typeof pedido.total !== 'number' || pedido.total < 0) {
      this.errores.push('total debe ser un número positivo');
    }

    // Validar detalles
    if (!Array.isArray(pedido.detallesPedido) || pedido.detallesPedido.length === 0) {
      this.errores.push('detallesPedido debe ser un array no vacío');
    }

    pedido.detallesPedido?.forEach((detalle: any, idx: number) => {
      if (typeof detalle.productoId !== 'number') {
        this.errores.push(`detallesPedido[${idx}].productoId debe ser un número`);
      }
      if (typeof detalle.cantidad !== 'number' || detalle.cantidad <= 0) {
        this.errores.push(
          `detallesPedido[${idx}].cantidad debe ser un número positivo`
        );
      }
      if (typeof detalle.precioUnitario !== 'number' || detalle.precioUnitario < 0) {
        this.errores.push(
          `detallesPedido[${idx}].precioUnitario debe ser un número positivo`
        );
      }
    });

    return this.esValido();
  }

  validarActualizacion(pedido: any): boolean {
    this.limpiarErrores();

    // Solo validar campos que se intenta actualizar
    if (pedido.estado !== undefined) {
      const estadosValidos = ['PENDIENTE', 'PREPARANDO', 'LISTO', 'ENTREGADO', 'CANCELADO'];
      if (!estadosValidos.includes(pedido.estado)) {
        this.errores.push(`estado debe ser uno de: ${estadosValidos.join(', ')}`);
      }
    }

    if (pedido.total !== undefined) {
      if (typeof pedido.total !== 'number' || pedido.total < 0) {
        this.errores.push('total debe ser un número positivo');
      }
    }

    return this.esValido();
  }
}

/**
 * Validador de Productos
 */
export class ValidadorProducto extends ValidadorBase {
  validar(producto: any): boolean {
    this.limpiarErrores();

    // Validar nombre
    if (!producto.nombre || typeof producto.nombre !== 'string') {
      this.errores.push('nombre es requerido y debe ser texto');
    } else if (producto.nombre.trim().length < 3) {
      this.errores.push('nombre debe tener al menos 3 caracteres');
    }

    // Validar descripción
    if (!producto.descripcion || typeof producto.descripcion !== 'string') {
      this.errores.push('descripción es requerida y debe ser texto');
    }

    // Validar precio
    if (typeof producto.precio !== 'number' || producto.precio <= 0) {
      this.errores.push('precio debe ser un número mayor a 0');
    }

    // Validar stock
    if (typeof producto.stock !== 'number' || producto.stock < 0) {
      this.errores.push('stock debe ser un número no negativo');
    }

    // Validar categoría
    if (!producto.categoria || typeof producto.categoria !== 'string') {
      this.errores.push('categoría es requerida y debe ser texto');
    }

    return this.esValido();
  }

  validarActualizacion(producto: any): boolean {
    this.limpiarErrores();

    if (producto.nombre !== undefined) {
      if (typeof producto.nombre !== 'string' || producto.nombre.trim().length < 3) {
        this.errores.push('nombre debe tener al menos 3 caracteres');
      }
    }

    if (producto.precio !== undefined) {
      if (typeof producto.precio !== 'number' || producto.precio <= 0) {
        this.errores.push('precio debe ser un número mayor a 0');
      }
    }

    if (producto.stock !== undefined) {
      if (typeof producto.stock !== 'number' || producto.stock < 0) {
        this.errores.push('stock debe ser un número no negativo');
      }
    }

    if (producto.categoria !== undefined) {
      if (typeof producto.categoria !== 'string') {
        this.errores.push('categoría debe ser texto');
      }
    }

    return this.esValido();
  }
}

/**
 * Validador de Mesas
 */
export class ValidadorMesa extends ValidadorBase {
  validar(mesa: any): boolean {
    this.limpiarErrores();

    // Validar número
    if (typeof mesa.numero !== 'number' || mesa.numero <= 0) {
      this.errores.push('número debe ser un número positivo');
    }

    // Validar capacidad
    if (typeof mesa.capacidad !== 'number' || mesa.capacidad <= 0) {
      this.errores.push('capacidad debe ser un número positivo');
    }

    // Validar estado
    const estadosValidos = ['DISPONIBLE', 'OCUPADA', 'APARTADA'];
    if (!estadosValidos.includes(mesa.estado)) {
      this.errores.push(`estado debe ser uno de: ${estadosValidos.join(', ')}`);
    }

    return this.esValido();
  }

  validarActualizacion(mesa: any): boolean {
    this.limpiarErrores();

    if (mesa.numero !== undefined) {
      if (typeof mesa.numero !== 'number' || mesa.numero <= 0) {
        this.errores.push('número debe ser un número positivo');
      }
    }

    if (mesa.capacidad !== undefined) {
      if (typeof mesa.capacidad !== 'number' || mesa.capacidad <= 0) {
        this.errores.push('capacidad debe ser un número positivo');
      }
    }

    if (mesa.estado !== undefined) {
      const estadosValidos = ['DISPONIBLE', 'OCUPADA', 'APARTADA'];
      if (!estadosValidos.includes(mesa.estado)) {
        this.errores.push(`estado debe ser uno de: ${estadosValidos.join(', ')}`);
      }
    }

    return this.esValido();
  }
}

/**
 * Validador de Usuarios Administrativos
 */
export class ValidadorUsuario extends ValidadorBase {
  validar(usuario: any): boolean {
    this.limpiarErrores();

    // Validar nombre
    if (!usuario.nombre || typeof usuario.nombre !== 'string') {
      this.errores.push('nombre es requerido y debe ser texto');
    } else if (usuario.nombre.trim().length < 3) {
      this.errores.push('nombre debe tener al menos 3 caracteres');
    }

    // Validar email
    if (!usuario.email || !this.validarEmail(usuario.email)) {
      this.errores.push('email es requerido y debe ser válido');
    }

    // Validar contraseña
    if (!usuario.contraseña || usuario.contraseña.length < 6) {
      this.errores.push('contraseña debe tener al menos 6 caracteres');
    }

    // Validar rolId
    if (typeof usuario.rolId !== 'number' || usuario.rolId <= 0) {
      this.errores.push('rolId debe ser un número positivo');
    }

    return this.esValido();
  }

  validarActualizacion(usuario: any): boolean {
    this.limpiarErrores();

    if (usuario.nombre !== undefined) {
      if (typeof usuario.nombre !== 'string' || usuario.nombre.trim().length < 3) {
        this.errores.push('nombre debe tener al menos 3 caracteres');
      }
    }

    if (usuario.email !== undefined) {
      if (!this.validarEmail(usuario.email)) {
        this.errores.push('email debe ser válido');
      }
    }

    if (usuario.contraseña !== undefined) {
      if (usuario.contraseña.length < 6) {
        this.errores.push('contraseña debe tener al menos 6 caracteres');
      }
    }

    if (usuario.rolId !== undefined) {
      if (typeof usuario.rolId !== 'number' || usuario.rolId <= 0) {
        this.errores.push('rolId debe ser un número positivo');
      }
    }

    return this.esValido();
  }

  validarLogin(credenciales: any): boolean {
    this.limpiarErrores();

    if (!credenciales.email || !this.validarEmail(credenciales.email)) {
      this.errores.push('email es requerido y debe ser válido');
    }

    if (!credenciales.contraseña || credenciales.contraseña.length < 6) {
      this.errores.push('contraseña es requerida y debe tener al menos 6 caracteres');
    }

    return this.esValido();
  }

  private validarEmail(email: string): boolean {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }
}

/**
 * Factoría de validadores
 * Proporciona validadores reutilizables
 */
export class ValidadorFactory {
  private static pedido = new ValidadorPedido();
  private static producto = new ValidadorProducto();
  private static mesa = new ValidadorMesa();
  private static usuario = new ValidadorUsuario();

  static getPedido(): ValidadorPedido {
    return this.pedido;
  }

  static getProducto(): ValidadorProducto {
    return this.producto;
  }

  static getMesa(): ValidadorMesa {
    return this.mesa;
  }

  static getUsuario(): ValidadorUsuario {
    return this.usuario;
  }
}

/**
 * Funciones de utilidad para validación
 */
export const validacionUtils = {
  /**
   * Validar que un valor sea un número positivo
   */
  esNumeroPositivo(valor: any): boolean {
    return typeof valor === 'number' && valor > 0;
  },

  /**
   * Validar que un valor sea un email válido
   */
  esEmailValido(email: string): boolean {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  },

  /**
   * Validar que un valor sea una fecha ISO válida
   */
  esFechaValida(fecha: string): boolean {
    try {
      const parsed = new Date(fecha);
      return !isNaN(parsed.getTime());
    } catch {
      return false;
    }
  },

  /**
   * Sanitizar entrada de texto
   */
  sanitizarTexto(texto: string): string {
    return texto
      .trim()
      .replace(/[<>]/g, '')
      .substring(0, 500);
  },

  /**
   * Validar rango de números
   */
  estEnRango(valor: number, min: number, max: number): boolean {
    return valor >= min && valor <= max;
  },

  /**
   * Validar array no vacío
   */
  esArrayNoVacio(arr: any[]): boolean {
    return Array.isArray(arr) && arr.length > 0;
  },
};

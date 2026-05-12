/**
 * Funciones de servicio para gestión de mesas
 * Ubicación: lib/servicios-mesas.ts
 */

export interface Mesa {
  id: number;
  numero: number;
  capacidad: number;
  ubicacion?: string;
  estado: 'DISPONIBLE' | 'OCUPADA' | 'APARTADA';
  fechaCreacion: string;
  fechaActualizacion: string;
}

export interface ResultadoOperacion<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Obtiene todas las mesas
 */
export async function obtenerMesas(): Promise<ResultadoOperacion<Mesa[]>> {
  try {
    const response = await fetch('/api/ventas/mesas');
    
    if (!response.ok) {
      const error = await response.json();
      return {
        success: false,
        error: error.error || 'Error al obtener mesas',
      };
    }

    const mesas = await response.json();
    return {
      success: true,
      data: mesas,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Error de conexión',
    };
  }
}

/**
 * Obtiene una mesa específica
 */
export async function obtenerMesa(mesaId: number): Promise<ResultadoOperacion<Mesa>> {
  try {
    const response = await fetch(`/api/ventas/mesas/${mesaId}`);
    
    if (!response.ok) {
      const error = await response.json();
      return {
        success: false,
        error: error.error || 'Mesa no encontrada',
      };
    }

    const mesa = await response.json();
    return {
      success: true,
      data: mesa,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Error de conexión',
    };
  }
}

/**
 * Actualiza el estado de una mesa
 * Estados válidos: DISPONIBLE, OCUPADA, APARTADA
 */
export async function actualizarEstadoMesa(
  mesaId: number,
  nuevoEstado: 'DISPONIBLE' | 'OCUPADA' | 'APARTADA'
): Promise<ResultadoOperacion<Mesa>> {
  try {
    // Validar estado
    const estadosValidos = ['DISPONIBLE', 'OCUPADA', 'APARTADA'];
    if (!estadosValidos.includes(nuevoEstado)) {
      return {
        success: false,
        error: `Estado inválido. Debe ser uno de: ${estadosValidos.join(', ')}`,
      };
    }

    const response = await fetch(`/api/ventas/mesas/${mesaId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado: nuevoEstado }),
    });

    if (!response.ok) {
      const error = await response.json();
      return {
        success: false,
        error: error.error || 'Error al actualizar la mesa',
      };
    }

    const mesaActualizada = await response.json();
    return {
      success: true,
      data: mesaActualizada,
      message: `Mesa ${mesaId} actualizada a ${nuevoEstado}`,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Error de conexión',
    };
  }
}

/**
 * Elimina una mesa
 */
export async function eliminarMesa(mesaId: number): Promise<ResultadoOperacion<Mesa>> {
  try {
    const response = await fetch(`/api/ventas/mesas/${mesaId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const error = await response.json();
      return {
        success: false,
        error: error.error || 'Error al eliminar la mesa',
      };
    }

    const mesaEliminada = await response.json();
    return {
      success: true,
      data: mesaEliminada,
      message: `Mesa ${mesaId} eliminada exitosamente`,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Error de conexión',
    };
  }
}

/**
 * Marca una mesa como disponible
 */
export async function liberarMesa(mesaId: number): Promise<ResultadoOperacion<Mesa>> {
  return actualizarEstadoMesa(mesaId, 'DISPONIBLE');
}

/**
 * Marca una mesa como ocupada
 */
export async function ocuparMesa(mesaId: number): Promise<ResultadoOperacion<Mesa>> {
  return actualizarEstadoMesa(mesaId, 'OCUPADA');
}

/**
 * Marca una mesa como apartada
 */
export async function apartarMesa(mesaId: number): Promise<ResultadoOperacion<Mesa>> {
  return actualizarEstadoMesa(mesaId, 'APARTADA');
}

/**
 * Obtiene información estadística sobre las mesas
 */
export async function obtenerEstadisticasMesas(): Promise<ResultadoOperacion<{
  total: number;
  disponibles: number;
  ocupadas: number;
  apartadas: number;
  porcentajeOcupacion: number;
}>> {
  try {
    const resultado = await obtenerMesas();
    
    if (!resultado.success || !resultado.data) {
      return {
        success: false,
        error: resultado.error || 'Error al obtener mesas',
      };
    }

    const mesas = resultado.data;
    const total = mesas.length;
    const disponibles = mesas.filter(m => m.estado === 'DISPONIBLE').length;
    const ocupadas = mesas.filter(m => m.estado === 'OCUPADA').length;
    const apartadas = mesas.filter(m => m.estado === 'APARTADA').length;
    const porcentajeOcupacion = total > 0 ? (ocupadas / total) * 100 : 0;

    return {
      success: true,
      data: {
        total,
        disponibles,
        ocupadas,
        apartadas,
        porcentajeOcupacion: Math.round(porcentajeOcupacion),
      },
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Error de conexión',
    };
  }
}

/**
 * Hook para usar en componentes React
 * Ejemplo de uso:
 * 
 * const { mesas, cargar, actualizar } = useMesas();
 * 
 * useEffect(() => {
 *   cargar();
 * }, []);
 */
export function useMesas() {
  return {
    obtenerMesas,
    obtenerMesa,
    actualizarEstadoMesa,
    eliminarMesa,
    liberarMesa,
    ocuparMesa,
    apartarMesa,
    obtenerEstadisticasMesas,
  };
}

/**
 * Componente de Tabla de Pedidos Mejorado
 * Ubicación: modules/admin/components/PedidosTable.tsx
 * 
 * Este componente incluye:
 * - Eliminación de pedidos con manejo de errores
 * - Cambio de estados
 * - Liberación automática de mesas
 * - Feedback visual mejorado
 */

'use client';

import { useState, useCallback, ReactNode } from 'react';
import { Trash2, CheckCircle, Clock, AlertCircle, Loader } from 'lucide-react';

interface DetallePedido {
  id: number;
  productoId?: number;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  observaciones?: string;
  producto?: {
    nombre: string;
    descripcion?: string;
  };
}

interface Pedido {
  id: number;
  mesaId?: number;
  estado: 'PENDIENTE' | 'PREPARANDO' | 'LISTO' | 'ENTREGADO' | 'CANCELADO';
  total: number;
  fechaCreacion: string;
  nombreCliente?: string;
  mesa?: { 
    id: number;
    numero: number;
    estado: string;
  };
  detallesPedido: DetallePedido[];
}

interface PedidosTableProps {
  pedidos: Pedido[];
  loading?: boolean;
  onPedidoEliminado?: (pedidoId: number) => void;
  onEstadoCambiado?: (pedidoId: number, estado: string) => void;
}

export default function PedidosTable({
  pedidos,
  onPedidoEliminado,
  onEstadoCambiado,
}: PedidosTableProps) {
  const [eliminandoPedidos, setEliminandoPedidos] = useState<Set<number>>(new Set());
  const [errores, setErrores] = useState<Map<number, string>>(new Map());
  const [actualizandoEstados, setActualizandoEstados] = useState<Set<number>>(new Set());

  const getEstadoColor = (estado: string) => {
    const colores: Record<string, string> = {
      PENDIENTE: 'bg-yellow-100 text-yellow-800',
      PREPARANDO: 'bg-blue-100 text-blue-800',
      LISTO: 'bg-green-100 text-green-800',
      ENTREGADO: 'bg-gray-100 text-gray-800',
      CANCELADO: 'bg-red-100 text-red-800',
    };
    return colores[estado] || 'bg-gray-100 text-gray-800';
  };

  const getEstadoIcon = (estado: string): ReactNode => {
    const iconos: Record<string, ReactNode> = {
      PENDIENTE: <Clock size={12} className="inline mr-1" />,
      PREPARANDO: <AlertCircle size={12} className="inline mr-1" />,
      LISTO: <CheckCircle size={12} className="inline mr-1" />,
      ENTREGADO: <CheckCircle size={12} className="inline mr-1" />,
    };
    return iconos[estado] || null;
  };

  const deletePedido = useCallback(async (pedidoId: number) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este pedido?')) return;

    setEliminandoPedidos((prev: Set<number>) => new Set([...prev, pedidoId]));
    const nuevoErrores = new Map(errores);

    try {
      const response = await fetch(`/api/ventas/pedidos/${pedidoId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.ok) {
        const data = await response.json() as { mesaLiberada?: boolean };
        nuevoErrores.delete(pedidoId);
        setErrores(nuevoErrores);
        
        // Notify parent component
        onPedidoEliminado?.(pedidoId);
        
        // Show success message
        console.log(`Pedido #${pedidoId} eliminado${data.mesaLiberada ? ' - Mesa liberada' : ''}`);
      } else {
        const data = await response.json() as { error?: string };
        const errorMsg = data.error || 'Error desconocido al eliminar';
        nuevoErrores.set(pedidoId, errorMsg);
        setErrores(nuevoErrores);
        console.error('Delete error:', data);
      }
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : 'Error de conexión';
      console.error('Error eliminando pedido:', error);
      nuevoErrores.set(pedidoId, errorMsg);
      setErrores(nuevoErrores);
    } finally {
      setEliminandoPedidos((prev: Set<number>) => {
        const nuevo = new Set(prev);
        nuevo.delete(pedidoId);
        return nuevo;
      });
    }
  }, [errores, onPedidoEliminado]);

  const cambiarEstado = useCallback(async (pedidoId: number, nuevoEstado: string) => {
    setActualizandoEstados((prev: Set<number>) => new Set([...prev, pedidoId]));

    try {
      const response = await fetch(`/api/ventas/pedidos/${pedidoId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado }),
      });

      if (response.ok) {
        onEstadoCambiado?.(pedidoId, nuevoEstado);
        console.log(`Pedido #${pedidoId} actualizado a ${nuevoEstado}`);
      } else {
        const data = await response.json() as { error?: string };
        alert(`Error: ${data.error || 'No se pudo actualizar'}`);
      }
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : 'Error desconocido';
      console.error('Error actualizando estado:', errorMsg);
      alert('Error al actualizar el estado');
    } finally {
      setActualizandoEstados((prev: Set<number>) => {
        const nuevo = new Set(prev);
        nuevo.delete(pedidoId);
        return nuevo;
      });
    }
  }, [onEstadoCambiado]);

  const formatearHora = (fecha: string) => {
    return new Date(fecha).toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (pedidos.length === 0) {
    return (
      <div className="text-center py-12 bg-[#f6f3ee] rounded-lg border border-[#c3c8c1]/20">
        <p className="text-[#434843]/60">No hay pedidos pendientes</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {pedidos.map((pedido: Pedido) => (
        <div
          key={pedido.id}
          className="border border-[#c3c8c1]/20 rounded-lg p-4 hover:border-[#334537] transition-all bg-white"
        >
          {/* Encabezado */}
          <div className="flex justify-between items-start mb-3">
            <div className="flex-1">
              <p className="font-bold text-[#334537]">
                #{pedido.id} • {pedido.mesa
                  ? `Mesa ${pedido.mesa.numero}`
                  : pedido.nombreCliente || 'Para Llevar'}
              </p>
              <p className="text-sm text-[#434843]/60">
                ${Number(pedido.total).toFixed(2)} • {pedido.detallesPedido.length} items • {formatearHora(pedido.fechaCreacion)}
              </p>
            </div>
            <button
              onClick={() => deletePedido(pedido.id)}
              disabled={eliminandoPedidos.has(pedido.id)}
              className="p-2 hover:bg-red-100 rounded transition-all disabled:opacity-50 disabled:cursor-not-allowed ml-2"
              title="Eliminar pedido"
            >
              {eliminandoPedidos.has(pedido.id) ? (
                <Loader size={16} className="text-red-600 animate-spin" />
              ) : (
                <Trash2 size={16} className="text-red-600" />
              )}
            </button>
          </div>

          {/* Mostrar error si existe */}
          {errores.has(pedido.id) && (
            <div className="mb-3 p-2 bg-red-100 border border-red-300 rounded text-xs text-red-700">
              ⚠️ Error: {errores.get(pedido.id)}
            </div>
          )}

          {/* Botones de estado */}
          <div className="flex flex-wrap gap-2 mb-3">
            {['PENDIENTE', 'PREPARANDO', 'LISTO', 'ENTREGADO'].map((estado: string) => (
              <button
                key={estado}
                onClick={() => cambiarEstado(pedido.id, estado)}
                disabled={actualizandoEstados.has(pedido.id)}
                className={`px-3 py-1 text-xs font-bold rounded transition-all disabled:opacity-50 ${
                  pedido.estado === estado
                    ? getEstadoColor(estado) + ' ring-2 ring-offset-1'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {actualizandoEstados.has(pedido.id) ? (
                  <Loader size={12} className="inline mr-1 animate-spin" />
                ) : (
                  getEstadoIcon(estado)
                )}
                {estado}
              </button>
            ))}
          </div>

          {/* Detalles del pedido */}
          <div className="pt-3 border-t border-[#c3c8c1]/20 text-xs text-[#434843]/60">
            <p className="font-semibold mb-2">Items:</p>
            {pedido.detallesPedido.slice(0, 3).map((detalle: DetallePedido, idx: number) => (
              <p key={idx} className="ml-2">
                • {detalle.producto?.nombre || 'Producto'} x{detalle.cantidad} = ${detalle.subtotal.toFixed(2)}
                {detalle.observaciones && <span className="italic"> ({detalle.observaciones})</span>}
              </p>
            ))}
            {pedido.detallesPedido.length > 3 && (
              <p className="ml-2 font-semibold">
                • +{pedido.detallesPedido.length - 3} items más
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

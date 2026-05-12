'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { RefreshCw, Trash2, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import AutorizacionesView from './autorizaciones'; // <-- Nuestra pantalla

interface Pedido {
  id: number;
  mesaId?: number;
  estado: string;
  total: number;
  fechaCreacion: string;
  nombreCliente?: string;
  mesa?: { numero: number };
  detallesPedido: any[];
}

interface Mesa {
  id: number;
  numero: number;
  capacidad: number;
  estado: string;
}

// Renombramos esto temporalmente para poder usar el Suspense de Next.js
function AdminDashboardContent() {
  const searchParams = useSearchParams();
  const vistaActual = searchParams.get('view');

  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [loading, setLoading] = useState(false);
  const [eliminandoPedidos, setEliminandoPedidos] = useState<Set<number>>(new Set());
  const [errores, setErrores] = useState<Map<number, string>>(new Map());

  const cargarDatos = async () => {
    setLoading(true);
    try {
      const [pedidosRes, mesasRes] = await Promise.all([
        fetch('/api/ventas/pedidos'),
        fetch('/api/ventas/mesas'),
      ]);
      const pedidosData = await pedidosRes.json();
      const mesasData = await mesasRes.json();
      setPedidos(Array.isArray(pedidosData) ? pedidosData : []);
      setMesas(Array.isArray(mesasData) ? mesasData : []);
      setErrores(new Map());
    } catch (error) {
      console.error('Error cargando datos:', error);
      alert('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Si estamos en autorizaciones, NO necesitamos recargar los pedidos cada 3 segundos
    if (vistaActual === 'autorizaciones') return;

    cargarDatos();
    const interval = setInterval(cargarDatos, 3000);
    return () => clearInterval(interval);
  }, [vistaActual]);

  const cambiarEstado = async (pedidoId: number, nuevoEstado: string) => {
    try {
      const response = await fetch(`/api/ventas/pedidos/${pedidoId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado }),
      });

      if (response.ok) {
        cargarDatos();
      } else {
        const data = await response.json();
        alert(`Error: ${data.error || 'No se pudo actualizar el estado'}`);
      }
    } catch (error) {
      console.error('Error actualizando estado:', error);
      alert('Error al actualizar el estado del pedido');
    }
  };

  const cambiarEstadoMesa = async (mesaId: number, nuevoEstado: string) => {
    try {
      const response = await fetch(`/api/ventas/mesas/${mesaId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado }),
      });

      if (response.ok) {
        cargarDatos();
      } else {
        const data = await response.json();
        alert(`Error: ${data.error || 'No se pudo actualizar la mesa'}`);
      }
    } catch (error) {
      console.error('Error actualizando mesa:', error);
      alert('Error al actualizar el estado de la mesa');
    }
  };

  const eliminarMesa = async (mesaId: number) => {
    if (!confirm('¿Estás seguro de que deseas eliminar esta mesa?')) return;

    try {
      const response = await fetch(`/api/ventas/mesas/${mesaId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        cargarDatos();
      } else {
        const data = await response.json();
        alert(`No se puede eliminar: ${data.error}`);
      }
    } catch (error) {
      console.error('Error eliminando mesa:', error);
      alert('Error al eliminar la mesa');
    }
  };

  const deletePedido = async (pedidoId: number) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este pedido?')) return;

    setEliminandoPedidos((prev: Set<number>) => new Set([...prev, pedidoId]));
    const nuevoErrores = new Map(errores);

    try {
      const response = await fetch(`/api/ventas/pedidos/${pedidoId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.ok) {
        const data = await response.json();
        // Actualizar estado local inmediatamente
        setPedidos((prev: Pedido[]) => prev.filter((p: Pedido) => p.id !== pedidoId));
        nuevoErrores.delete(pedidoId);
        setErrores(nuevoErrores);
        // Luego recargar datos del servidor para sincronizar todo
        setTimeout(cargarDatos, 300);
      } else {
        const data = await response.json();
        const errorMsg = data.error || 'Error desconocido al eliminar';
        nuevoErrores.set(pedidoId, errorMsg);
        setErrores(nuevoErrores);
        console.error('Error response:', data);
      }
    } catch (error: any) {
      console.error('Error eliminando pedido:', error);
      const errorMsg = error.message || 'Error de conexión';
      nuevoErrores.set(pedidoId, errorMsg);
      setErrores(nuevoErrores);
    } finally {
      setEliminandoPedidos((prev: Set<number>) => {
        const nuevo = new Set(prev);
        nuevo.delete(pedidoId);
        return nuevo;
      });
    }
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'PENDIENTE': return 'bg-yellow-100 text-yellow-800';
      case 'PREPARANDO': return 'bg-blue-100 text-blue-800';
      case 'LISTO': return 'bg-green-100 text-green-800';
      case 'ENTREGADO': return 'bg-gray-100 text-gray-800';
      case 'CANCELADO': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getMesaEstadoColor = (estado: string) => {
    switch (estado) {
      case 'DISPONIBLE': return 'bg-green-500 hover:bg-green-600';
      case 'OCUPADA': return 'bg-red-500 hover:bg-red-600';
      case 'APARTADA': return 'bg-blue-500 hover:bg-blue-600';
      default: return 'bg-gray-500';
    }
  };

  // 🔥 AQUÍ DECIDIMOS QUÉ PANTALLA MOSTRAR 🔥
  if (vistaActual === 'autorizaciones') {
    return <AutorizacionesView />;
  }

  return (
    <div className="min-h-screen bg-[#fcf9f4] p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="font-headline text-4xl text-[#334537] italic">
              Panel de Administración
            </h1>
            <p className="text-[#434843] text-sm mt-2">
              Control en tiempo real de pedidos y mesas
            </p>
          </div>
          <button
            onClick={cargarDatos}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-[#334537] text-white rounded-lg hover:bg-[#4a5d4e] transition-all disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Actualizar
          </button>
        </div>

        {/* Grid de contenidos */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Mesas */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-[#c3c8c1]/20 p-6">
              <h2 className="font-headline text-2xl text-[#334537] italic mb-6">
                Mesas ({mesas.length})
              </h2>
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {mesas.map((mesa: Mesa) => (
                  <div
                    key={mesa.id}
                    className="flex items-center justify-between p-3 bg-[#f6f3ee] rounded-lg border border-[#c3c8c1]/20 hover:border-[#334537] transition-all"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div
                        className={`w-4 h-4 rounded-full ${getMesaEstadoColor(mesa.estado)} cursor-pointer relative group`}
                        title={`Estado actual: ${mesa.estado}`}
                      >
                        {/* Dropdown de estados */}
                        <div className="absolute left-0 top-6 hidden group-hover:block bg-white border border-[#c3c8c1] rounded shadow-lg z-10">
                          {['DISPONIBLE', 'OCUPADA', 'APARTADA'].map(estado => (
                            <button
                              key={estado}
                              onClick={() => cambiarEstadoMesa(mesa.id, estado)}
                              className={`block w-full px-3 py-1 text-xs text-left hover:bg-[#f6f3ee] ${
                                mesa.estado === estado ? 'font-bold text-[#334537]' : 'text-[#434843]'
                              }`}
                            >
                              {estado}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="font-bold text-[#334537]">Mesa {mesa.numero}</p>
                        <p className="text-xs text-[#434843]/60">
                          Cap: {mesa.capacidad} • {mesa.estado}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => eliminarMesa(mesa.id)}
                      className="p-1 hover:bg-red-100 rounded transition-all"
                      title="Eliminar mesa"
                    >
                      <Trash2 size={16} className="text-red-600" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Pedidos */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-[#c3c8c1]/20 p-6">
              <h2 className="font-headline text-2xl text-[#334537] italic mb-6">
                Pedidos Activos ({pedidos.length})
              </h2>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {pedidos.length === 0 ? (
                  <p className="text-[#434843]/60 text-center py-8">
                    No hay pedidos pendientes
                  </p>
                ) : (
                  pedidos.map((pedido) => (
                    <div
                      key={pedido.id}
                      className="border border-[#c3c8c1]/20 rounded-lg p-4 hover:border-[#334537] transition-all"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <p className="font-bold text-[#334537]">
                            #{pedido.id} -{' '}
                            {pedido.mesa
                              ? `Mesa ${pedido.mesa.numero}`
                              : pedido.nombreCliente || 'Para Llevar'}
                          </p>
                          <p className="text-sm text-[#434843]/60">
                            ${Number(pedido.total).toFixed(2)} •{' '}
                            {pedido.detallesPedido.length} items
                          </p>
                        </div>
                        <button
                          onClick={() => deletePedido(pedido.id)}
                          disabled={eliminandoPedidos.has(pedido.id)}
                          className="p-1 hover:bg-red-100 rounded transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Eliminar pedido"
                        >
                          <Trash2 
                            size={16} 
                            className={eliminandoPedidos.has(pedido.id) ? 'text-red-400 animate-spin' : 'text-red-600'} 
                          />
                        </button>
                      </div>

                      {/* Mostrar error si existe */}
                      {errores.has(pedido.id) && (
                        <div className="mb-3 p-2 bg-red-100 border border-red-300 rounded text-xs text-red-700">
                          Error: {errores.get(pedido.id)}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2">
                        {['PENDIENTE', 'PREPARANDO', 'LISTO', 'ENTREGADO'].map((estado) => (
                          <button
                            key={estado}
                            onClick={() => cambiarEstado(pedido.id, estado)}
                            className={`px-3 py-1 text-xs font-bold rounded transition-all ${
                              pedido.estado === estado
                                ? getEstadoColor(estado) + ' ring-2 ring-offset-1'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            {estado === 'PENDIENTE' && <Clock size={12} className="inline mr-1" />}
                            {estado === 'PREPARANDO' && (
                              <AlertCircle size={12} className="inline mr-1" />
                            )}
                            {estado === 'LISTO' && (
                              <CheckCircle size={12} className="inline mr-1" />
                            )}
                            {estado}
                          </button>
                        ))}
                      </div>

                      {/* Detalles del pedido */}
                      <div className="mt-3 pt-3 border-t border-[#c3c8c1]/20 text-xs text-[#434843]/60">
                        {pedido.detallesPedido.slice(0, 2).map((detalle, idx) => (
                          <p key={idx}>
                            • {detalle.producto?.nombre || 'Producto'} x{detalle.cantidad}
                          </p>
                        ))}
                        {pedido.detallesPedido.length > 2 && (
                          <p>
                            • +{pedido.detallesPedido.length - 2} más
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Envolvemos el componente principal en Suspense para que Next.js no llore por el useSearchParams
export default function AdminDashboard() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-[#334537]">Cargando módulo...</div>}>
      <AdminDashboardContent />
    </Suspense>
  );
}
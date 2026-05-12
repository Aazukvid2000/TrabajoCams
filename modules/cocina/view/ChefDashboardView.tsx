// src/modules/cocina/view/ChefDashboardView.tsx
'use client';

// 1. IMPORTA useEffect
import React, { useState, useEffect } from 'react'; 
import { Clock, TrendingUp, Utensils, ChefHat, CheckCircle2, ListFilter } from 'lucide-react';
import { OrderTicket } from '../components/OrderTicket';
import { StatCard } from '../components/StatCard';

import { OrderStatus, Pedido, ProductProposal } from '../types/chef';
import { actualizarEstadoPedidoReal, crearPropuestaReal, getPedidosCocinaReales } from '../action';
type DashboardFilter = 'COLA' | 'PREPARANDO' | 'LISTOS';

export const ChefDashboardView = () => {
  //const [pedidos, setPedidos] = useState<Pedido[]>(MOCK_PEDIDOS_COCINA); se quita esta simulacio

  // 2. INICIALIZA VACÍO, YA NO USES EL MOCK
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [activeFilter, setActiveFilter] = useState<DashboardFilter>('COLA');

  // const handleUpdateOrderStatus = (id: number, nextStatus: OrderStatus) => {
  //   setPedidos(prev => prev.map(p => p.id === id ? { ...p, estado: nextStatus } : p));
  // };

  // 3. AGREGA UN ESTADO DE CARGA
  const [loading, setLoading] = useState(true);
  // Filtrado dinámico basado en la pestaña seleccionada

  // 4. AGREGA ESTE useEffect PARA TRAER LOS DATOS REALES AL ABRIR LA PÁGINA
  useEffect(() => {
    const fetchPedidos = async () => {
      setLoading(true);
      const datosReales = await getPedidosCocinaReales();
      setPedidos(datosReales);
      setLoading(false);
    };

    fetchPedidos();
    
    // Esto hace que la pantalla busque nuevos pedidos cada 15 segundos automáticamente
    const interval = setInterval(fetchPedidos, 15000);
    return () => clearInterval(interval);
  }, []);
  const handleSaveProposal = async (data: ProductProposal, isDraft: boolean) => {
    // Llamamos a la base de datos real
    const result = await crearPropuestaReal(data, isDraft);
    
    // Retornamos el resultado para que el formulario sepa si mostrar el modal de éxito o un error
    return result; 
  };
  // 5. ACTUALIZA TU FUNCIÓN PARA QUE DE VERDAD GUARDE EN MYSQL
  const handleUpdateOrderStatus = async (id: number, nextStatus: OrderStatus) => {
    // Cambio visual rápido (para que no se sienta lento)
    setPedidos(prev => prev.map(p => p.id === id ? { ...p, estado: nextStatus } : p));
    
    // Cambio real en la base de datos
    await actualizarEstadoPedidoReal(id, nextStatus); 
  };

  const filteredPedidos = pedidos.filter(p => {
    if (activeFilter === 'COLA') return p.estado === 'PENDIENTE';
    if (activeFilter === 'PREPARANDO') return p.estado === 'PREPARANDO';
    if (activeFilter === 'LISTOS') return p.estado === 'LISTO';
    return false;
  });

  // Estadísticas globales (independientes del filtro)
  const stats = {
    cola: pedidos.filter(p => p.estado === 'PENDIENTE').length,
    preparando: pedidos.filter(p => p.estado === 'PREPARANDO').length,
    listos: pedidos.filter(p => p.estado === 'LISTO').length,
    entregados: pedidos.filter(p => p.estado === 'ENTREGADO').length
  };

  // 6. MUESTRA UN MENSAJE MIENTRAS CARGA LA BASE DE DATOS
  if (loading) {
    return <div className="h-screen flex items-center justify-center font-bold text-2xl text-[#1a3d2e]">Conectando con la cocina...</div>;
  }

  return (
    <div className="space-y-10 pb-20 animate-in fade-in duration-700">
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 border-b border-[#334537]/5 pb-8">
        <div>
          <span className="label-caps text-[#C5A059] mb-2 block uppercase tracking-widest text-[10px] font-black">
            Operación en Vivo
          </span>
          <h1 className="serif-display text-5xl md:text-6xl text-[#1a3d2e]">
            Panel de Control
          </h1>
        </div>

        {/* SELECTOR DE FLUJO (Tipo Pastilla) */}
        <div className="bg-[#f6f3ee] p-1.5 rounded-full flex gap-1 border border-[#334537]/10 shadow-inner overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveFilter('COLA')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300 whitespace-nowrap ${activeFilter === 'COLA' ? 'bg-[#1a3d2e] text-white shadow-lg' : 'text-[#1a3d2e]/40 hover:text-[#1a3d2e]'
              }`}
          >
            <ListFilter size={14} />
            En Cola ({stats.cola})
          </button>
          <button
            onClick={() => setActiveFilter('PREPARANDO')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300 whitespace-nowrap ${activeFilter === 'PREPARANDO' ? 'bg-[#1a3d2e] text-white shadow-lg' : 'text-[#1a3d2e]/40 hover:text-[#1a3d2e]'
              }`}
          >
            <ChefHat size={14} />
            Cocina ({stats.preparando})
          </button>
          <button
            onClick={() => setActiveFilter('LISTOS')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300 whitespace-nowrap ${activeFilter === 'LISTOS' ? 'bg-[#1a3d2e] text-white shadow-lg' : 'text-[#1a3d2e]/40 hover:text-[#1a3d2e]'
              }`}
          >
            <CheckCircle2 size={14} />
            Listos ({stats.listos})
          </button>
        </div>
      </header>

      {/* MÉTRICAS RÁPIDAS */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard label="Cola Actual" value={stats.cola} icon={Clock} />
        <StatCard label="En Fuego" value={stats.preparando} icon={ChefHat} />
        <StatCard label="Tiempo Promedio" value="14 min" icon={TrendingUp} trend="Óptimo" />
        <StatCard label="Total Hoy" value={stats.entregados} icon={Utensils} />
      </section>

      {/* GRID DINÁMICO DE TICKETS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 min-h-[400px]">
        {filteredPedidos.length > 0 ? (
          filteredPedidos.map(p => (
            <div key={p.id} className="animate-in slide-in-from-bottom-4 duration-500">
              <OrderTicket
                pedido={p}
                onUpdateStatus={handleUpdateOrderStatus}
              />

              {/* Botón especial para 'LISTOS': Marcar como recogido por mesero */}
              {activeFilter === 'LISTOS' && (
                <button
                  onClick={() => handleUpdateOrderStatus(p.id, 'ENTREGADO')}
                  className="w-full mt-4 py-3 bg-[#d3e8d5] hover:bg-[#1a3d2e] hover:text-white text-[#1a3d2e] rounded-full text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <CheckCircle2 size={14} />
                  Confirmar Entrega a Mesero
                </button>
              )}
            </div>
          ))
        ) : (
          <div className="col-span-full py-32 text-center border-2 border-dashed border-[#c3c8c1] rounded-[3rem] bg-white/30">
            <p className="font-headline italic text-2xl text-[#c3c8c1]">
              {activeFilter === 'COLA' && "No hay pedidos nuevos"}
              {activeFilter === 'PREPARANDO' && "Cocina despejada"}
              {activeFilter === 'LISTOS' && "Todo ha sido recogido"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
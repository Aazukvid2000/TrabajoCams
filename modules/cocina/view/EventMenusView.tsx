'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Search, Sparkles, ArrowLeft } from 'lucide-react';
import { EventMenuCard } from '../components/EventMenuCard';
import { EventMenuForm } from '../components/EventMenuForm';
import { getPropuestasMenuChef, guardarPropuestaMenu } from '../action'; // <-- Importamos acciones reales
import { EventMenuProposal } from '../types/chef';

type EventFilter = 'TODOS' | 'AUTORIZADOS' | 'PENDIENTES' | 'BORRADOR';

export const EventMenusView = () => {
  const [view, setView] = useState<'LIST' | 'FORM'>('LIST');
  const [selectedProposal, setSelectedProposal] = useState<EventMenuProposal | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<EventFilter>('TODOS');

  // <-- ESTADOS REALES -->
  const [menus, setMenus] = useState<EventMenuProposal[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // <-- CARGAR DATOS -->
  const loadMenus = async () => {
    setIsLoading(true);
    const data = await getPropuestasMenuChef();
    setMenus(data as any);
    setIsLoading(false);
  };

  useEffect(() => {
    loadMenus();
  }, [view]); // Recarga cuando volvemos a la lista

  // --- LÓGICA DE FLUJO ---
  const handleCreateNew = () => {
    setSelectedProposal(null);
    setView('FORM');
  };

  const handleEdit = (menu: EventMenuProposal) => {
    setSelectedProposal(menu);
    setView('FORM');
  };

  const handleBack = () => {
    setView('LIST');
    setSelectedProposal(null);
  };

  // --- FILTRADO REAL ---
  const filteredMenus = menus.filter(menu => {
    const matchesSearch = menu.nombre.toLowerCase().includes(searchTerm.toLowerCase());
    if (activeFilter === 'TODOS') return matchesSearch;
    const statusMap: Record<EventFilter, string> = {
      TODOS: '',
      AUTORIZADOS: 'Autorizado',
      PENDIENTES: 'Pendiente de Autorización',
      BORRADOR: 'Borrador'
    };
    return matchesSearch && menu.estado === statusMap[activeFilter];
  });

  // --- GUARDADO REAL ---
  const handleSaveMenu = async (data: EventMenuProposal, sendToAuth: boolean) => {
    await guardarPropuestaMenu(data, sendToAuth);
    // El onBack del formulario se encargará de regresarnos a la vista de lista, 
    // y el useEffect volverá a cargar los datos frescos de la BD.
  };

  // --- RENDERIZADO CONDICIONAL ---

  if (view === 'FORM') {
    return (
      <div className="space-y-8 animate-in slide-in-from-right duration-500">
        <header className="flex items-center gap-6">
          <button 
            onClick={handleBack}
            className="p-4 bg-white border border-[#1a3d2e]/10 rounded-full text-[#1a3d2e] hover:bg-[#1a3d2e] hover:text-white transition-all shadow-sm"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <span className="label-caps text-[#C5A059] mb-1 block">Configuración de Banquete</span>
            <h1 className="serif-display text-4xl text-[#1a3d2e]">
              {selectedProposal ? `Editando: ${selectedProposal.nombre}` : 'Nueva Propuesta de Menú'}
            </h1>
          </div>
        </header>

        <div className="bg-white rounded-[2.5rem] p-10 border border-[#1a3d2e]/5 shadow-sm">
          <EventMenuForm 
            initialData={selectedProposal} 
            onBack={handleBack} 
            onSave={handleSaveMenu} // Pasamos la función real
          />
        </div>
      </div>
    );
  }

  // VISTA 1: LISTADO
  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[#C5A059]">
            <Sparkles size={16} />
            <span className="text-[10px] uppercase tracking-[0.3em] font-bold">Planificación Estratégica</span>
          </div>
          <h1 className="serif-display text-5xl md:text-6xl text-[#1a3d2e]">Menús de Eventos</h1>
          <p className="text-[#5f5e5e] text-sm max-w-xl font-body italic">
            Diseña experiencias gastronómicas. Recuerda que toda modificación genera una nueva propuesta para revisión.
          </p>
        </div>
        <button 
          onClick={handleCreateNew}
          className="bg-[#1a3d2e] text-white px-10 py-5 rounded-full font-label text-[10px] font-black uppercase tracking-[0.3em] hover:bg-[#263329] transition-all shadow-xl shadow-[#1a3d2e]/20 flex items-center gap-2 active:scale-95"
        >
          <Plus size={16} /> Proponer Nuevo Menú
        </button>
      </header>

      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row justify-between items-center gap-6 bg-white p-4 rounded-[2.5rem] border border-[#334537]/5 shadow-sm">
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-[#434843]/30" size={18} />
            <input 
              type="text"
              placeholder="Buscar banquete por nombre..."
              className="w-full pl-14 pr-6 py-4 bg-[#f6f3ee]/50 rounded-full border-none focus:ring-2 focus:ring-[#1a3d2e]/10 outline-none text-sm font-body"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 p-1 bg-[#f6f3ee]/80 rounded-full w-full lg:w-auto overflow-x-auto no-scrollbar shadow-inner">
            {(['TODOS', 'AUTORIZADOS', 'PENDIENTES', 'BORRADOR'] as EventFilter[]).map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`px-6 py-2.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all duration-300 ${
                  activeFilter === f 
                  ? "bg-[#1a3d2e] text-white shadow-lg" 
                  : "text-[#1a3d2e]/40 hover:text-[#1a3d2e]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 text-center text-[#434843]/40 italic font-body">
          Cargando propuestas de menús...
        </div>
      ) : filteredMenus.length === 0 ? (
        <div className="py-20 text-center text-[#434843]/40 italic font-body">
          No hay menús registrados. ¡Crea el primero!
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-10">
          {filteredMenus.map((menu) => (
            <EventMenuCard 
              key={menu.id} 
              menu={menu} 
              onView={handleEdit} 
            />
          ))}    
        </div>
      )}
    </div>
  );
};
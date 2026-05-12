// src/modules/ventas/views/MesasView.tsx
'use client';
import { useState, useEffect } from 'react';
import { MESAS_MOCK } from '../mocks/mesas.mock';
import { MesaCard } from '../components/MesaCard';
import { Plus } from 'lucide-react';

interface Mesa {
  id: number;
  numero: number;
  capacidad: number;
  estado: string;
}

interface Props {
  onSelectMesa: (id: number) => void;
  onParaLlevar: () => void;
  hideAction?: boolean;
}

export const MesasView = ({ onSelectMesa, onParaLlevar, hideAction = false }: Props) => {
  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarMesas = async () => {
      try {
        const response = await fetch('/api/ventas/mesas');
        const data = await response.json();
        if (Array.isArray(data)) {
          setMesas(data);
        } else {
          setMesas(MESAS_MOCK);
        }
      } catch (error) {
        console.error('Error loading mesas:', error);
        setMesas(MESAS_MOCK);
      } finally {
        setLoading(false);
      }
    };
    
    cargarMesas();
  }, []);

  // Cálculo de estadísticas rápidas para el contexto del mesero
  const totalMesas = mesas.length;
  const disponibles = mesas.filter(m => m.estado === 'DISPONIBLE').length;
  const enServicio = totalMesas - disponibles;

  const mesasParaMostrar = mesas.map(mesa => ({
    id: mesa.id,
    numero: mesa.numero,
    capacidad: mesa.capacidad,
    disponible: mesa.estado === 'DISPONIBLE',
    estado: mesa.estado
  }));

  return (
    <div className="flex flex-col gap-12 bg-transparent">
      
      {/* HEADER DE LA VISTA: Estilo Editorial */}
      <header className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div className="max-w-2xl">
          <h1 className="font-headline text-5xl text-[#334537] font-light mb-4 italic tracking-wide">
            Plano de Mesas
          </h1>
          <p className="text-[#434843] font-body leading-relaxed text-sm">
            Gestión en tiempo real del salón principal. Monitoreo de disponibilidad y servicio activo para la optimización de la experiencia del cliente.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">

          {/* Botón de Acción Principal */}
          {!hideAction && (
            <button 
              onClick={onParaLlevar}
              className="flex items-center gap-2 bg-[#334537] text-white px-7 py-3.5 rounded-full font-bold text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-[#334537]/20 hover:bg-[#4a5d4e] transition-all active:scale-95"
            >
              <Plus size={14} />
              Orden para llevar
            </button>
          )}
        </div>
      </header>

      {/* GRID DE MESAS */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {loading ? (
          <div className="col-span-full text-center py-12 text-[#434843]/60">
            Cargando mesas...
          </div>
        ) : mesasParaMostrar.length === 0 ? (
          <div className="col-span-full text-center py-12 text-[#434843]/60">
            No hay mesas disponibles
          </div>
        ) : (
          mesasParaMostrar.map((mesa) => (
            <MesaCard 
              key={mesa.id} 
              mesa={mesa} 
              onClick={() => onSelectMesa(mesa.id)} 
            />
          ))
        )}
      </div>
    </div>
  );
};
'use client';
import { useState, useEffect } from 'react';
import { RefreshCw, X, Utensils, BookOpen } from 'lucide-react';

interface Propuesta {
  id: number;
  tipo: 'MENU' | 'RECETA'; // Esto es clave
  nombre: string;
  descripcion: string | null;
  estado: string;
  chef: string;
  fechaCreacion: string;
}

export default function AutorizacionesView() {
  const [propuestas, setPropuestas] = useState<Propuesta[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [rechazandoId, setRechazandoId] = useState<number | null>(null);
  const [rechazandoTipo, setRechazandoTipo] = useState<string | null>(null);
  const [comentario, setComentario] = useState("");

  const cargarPropuestas = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/propuestas');
      const data = await response.json();
      setPropuestas(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error al cargar propuestas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarPropuestas();
  }, []);

  const aprobarPropuesta = async (id: number, tipo: string) => {
    // Mapeamos el tipo para que el backend lo entienda
    // Si el frontend dice 'MENU', mandamos 'MENU_EVENTO'
    const tipoBackend = tipo === 'MENU' ? 'MENU_EVENTO' : 'RECETA_NUEVA';
  
    try {
      const response = await fetch(`/api/admin/propuestas/${id}/aprobar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipo: tipoBackend }), // <--- Ahora sí coinciden
      });
  
      if (response.ok) {
        alert("¡Propuesta autorizada con éxito! 🎉");
        cargarPropuestas(); 
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.error || 'No se pudo aprobar'}`);
      }
    } catch (error) {
      console.error('Error al aprobar propuesta:', error);
    }
  };

  const confirmarRechazo = async (id: number, tipo: string) => {
    if (!comentario.trim()) {
      alert("El comentario es OBLIGATORIO para rechazar, mi amor 🥺");
      return;
    }

    try {
      const response = await fetch(`/api/admin/propuestas/${id}/rechazar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comentario, tipo }), // Mandamos comentario y tipo
      });
      
      if (response.ok) {
        setRechazandoId(null); 
        setRechazandoTipo(null);
        setComentario(""); 
        cargarPropuestas(); 
      } else {
        alert('Error al rechazar la propuesta');
      }
    } catch (error) {
      console.error('Error al rechazar propuesta:', error);
    }
  };

  // ✅ AQUÍ ESTÁ LA CORRECCIÓN DEL FILTRO ('AUTORIZADO')
  const propuestasPendientes = propuestas.filter(p => p.estado !== 'AUTORIZADO' && p.estado !== 'RECHAZADA');

  return (
    <div className="min-h-screen bg-[#fcf9f4] p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="font-headline text-4xl text-[#334537] italic">
              Autorizaciones
            </h1>
            <p className="text-[#434843] text-sm mt-2">
              Propuestas de productos y menús de eventos enviadas por el Chef
            </p>
          </div>
          <button
            onClick={cargarPropuestas}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-[#334537] text-white rounded-lg hover:bg-[#4a5d4e] transition-all disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Actualizar
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {propuestasPendientes.length === 0 ? (
            <p className="text-[#434843]/60 italic">No hay propuestas pendientes por revisar. ¡Todo al día! ✨</p>
          ) : (
            propuestasPendientes.map((propuesta, index) => (
              <div
                // Usamos index para evitar choque de IDs en React
                key={`${propuesta.tipo}-${propuesta.id}-${index}`} 
                className="bg-white rounded-lg shadow-sm border border-[#c3c8c1]/20 p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  {/* Etiqueta visual para distinguir qué estamos aprobando */}
                  {propuesta.tipo === 'MENU' ? (
                    <span className="flex items-center gap-1 text-xs font-bold px-3 py-1 bg-blue-100 text-blue-800 rounded-full">
                      <BookOpen size={14} /> Banquete / Evento
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs font-bold px-3 py-1 bg-orange-100 text-orange-800 rounded-full">
                      <Utensils size={14} /> Nueva Receta
                    </span>
                  )}
                  <h2 className="font-headline text-2xl text-[#334537] italic">
                    {propuesta.nombre}
                  </h2>
                </div>
                
                <p className="text-[#434843] mb-4">{propuesta.descripcion}</p>
                <p className="text-sm text-[#434843]/60 mb-4">
                  Enviado por: {propuesta.chef} el {new Date(propuesta.fechaCreacion).toLocaleDateString()}
                </p>
                
                {rechazandoId === propuesta.id && rechazandoTipo === propuesta.tipo ? (
                  <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                    <p className="text-sm text-red-800 mb-2 font-medium">Motivo del rechazo (Obligatorio):</p>
                    <textarea 
                      className="w-full p-2 border border-red-300 rounded focus:outline-none focus:ring-2 focus:ring-red-400 mb-3 text-sm"
                      rows={3}
                      value={comentario}
                      onChange={(e) => setComentario(e.target.value)}
                      placeholder="Escribe por qué se rechaza esta propuesta..."
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => confirmarRechazo(propuesta.id, propuesta.tipo)}
                        className="px-4 py-2 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-all"
                      >
                        Confirmar Rechazo
                      </button>
                      <button
                        onClick={() => { setRechazandoId(null); setRechazandoTipo(null); setComentario(""); }}
                        className="px-4 py-2 bg-gray-200 text-gray-700 text-sm rounded hover:bg-gray-300 transition-all flex items-center gap-1"
                      >
                        <X size={16} /> Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-4">
                    <button
                      onClick={() => aprobarPropuesta(propuesta.id, propuesta.tipo)}
                      className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all"
                    >
                      Aprobar
                    </button>
                    <button
                      onClick={() => { setRechazandoId(propuesta.id); setRechazandoTipo(propuesta.tipo); }}
                      className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all"
                    >
                      Rechazar
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
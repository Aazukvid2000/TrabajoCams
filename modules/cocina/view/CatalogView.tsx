'use client';

import React, { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
import { CatalogRow } from '../components/CatalogRow';
import { RecipeDetailDrawer } from '../components/RecipeDetailDrawer';
import { getProductosAutorizados } from '../action'; // <-- Importamos la acción real
import { BaseCategory } from '../types/chef';

type FilterType = 'Todos' | BaseCategory;

export const CatalogView = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('Todos');
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  
  // <-- ESTADO PARA LOS DATOS REALES -->
  const [productos, setProductos] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // <-- CARGAMOS LOS DATOS AL ABRIR LA PANTALLA -->
  useEffect(() => {
    const cargarCatalogo = async () => {
      setIsLoading(true);
      const datos = await getProductosAutorizados();
      setProductos(datos);
      setIsLoading(false);
    };
    cargarCatalogo();
  }, []);

  // Filtro combinado: Búsqueda por texto + Categoría (Usando datos reales)
  const filteredProducts = productos.filter(p => {
    const matchesSearch = p.nombre.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeFilter === 'Todos' ? true : p.categoria === activeFilter;
    return matchesSearch && matchesCategory;
  });

  const filterOptions: FilterType[] = ['Todos', 'Comida', 'Bebida', 'Postre'];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <header className="flex justify-between items-center">
        <div className="space-y-1">
          <h2 className="font-headline italic text-4xl text-[#1a3d2e]">Catálogo de Recetas</h2>
          <p className="text-[#434843]/60 text-xs uppercase tracking-widest font-bold italic">Base de datos de escandallos activos</p>
        </div>
      </header>

      <div className="space-y-6">
        <div className="flex justify-between items-center bg-white p-4 rounded-[1.5rem] border border-[#334537]/5 shadow-sm">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-[#1a3d2e]/20" size={18} />
            <input 
              type="text"
              placeholder="Buscar por nombre..."
              className="w-full pl-12 pr-4 py-3 bg-[#f6f3ee]/50 rounded-full border-none focus:ring-2 focus:ring-[#1a3d2e]/10 text-sm outline-none font-body"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-4 px-4 text-[#1a3d2e]/30">
             <Filter size={18} className="cursor-pointer hover:text-[#1a3d2e] transition-colors" />
          </div>
        </div>

        <div className="flex items-center gap-3 animate-in slide-in-from-left duration-500">
          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#1a3d2e]/40 ml-2">Filtrar por:</span>
          <div className="bg-[#f6f3ee]/80 p-1 rounded-full flex gap-1 border border-[#1a3d2e]/5 shadow-inner">
            {filterOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setActiveFilter(opt)}
                className={`px-6 py-2 rounded-full text-[9px] font-black uppercase tracking-widest transition-all duration-300 ${
                  activeFilter === opt 
                    ? 'bg-[#1a3d2e] text-white shadow-md' 
                    : 'text-[#1a3d2e]/40 hover:text-[#1a3d2e] hover:bg-white/50'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-[#334537]/5 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#f6f3ee]/50 border-b border-[#334537]/10 text-[10px] uppercase tracking-[0.2em] font-black text-[#434843]/60">
              <th className="py-5 pl-8">Producto</th>
              <th className="py-5">Costo Base</th>
              <th className="py-5">Venta Público</th>
              <th className="py-5">Margen Bruto</th>
              <th className="py-5 pr-8 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-xs italic text-[#434843]/40">Cargando catálogo...</td>
              </tr>
            ) : filteredProducts.map((product) => {
               // Calculamos el margen bruto dinámicamente
               const margen = product.precioVenta > 0 
                ? ((product.precioVenta - product.costoProduccion) / product.precioVenta) * 100 
                : 0;

               return (
                <CatalogRow 
                  key={product.id}
                  nombre={product.nombre}
                  categoria={product.categoria}
                  costo={product.costoProduccion}
                  precioVenta={product.precioVenta}
                  margen={margen}
                  onEdit={() => setSelectedProduct(product)} 
                />
              )
            })}
          </tbody>
        </table>
        
        {!isLoading && filteredProducts.length === 0 && (
          <div className="py-24 text-center">
            <p className="font-headline italic text-2xl text-[#434843]/20">No se encontraron productos</p>
          </div>
        )}
      </div>

      <RecipeDetailDrawer 
        product={selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
      />
    </div>
  );
};
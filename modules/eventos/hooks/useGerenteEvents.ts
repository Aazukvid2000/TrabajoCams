'use client';

import { useState, useEffect } from 'react';
import { Reservacion, VenueType, ReservationStatus } from '../types/gerente';
import { MOCK_RESERVACIONES } from '../mocks/gerente.mock';

export const useGerenteEvents = () => {
  // ==========================================
  // 1. ESTADOS
  // ==========================================
  // Reservaciones (Se queda con el mock por ahora)
  const [reservations, setReservations] = useState<Reservacion[]>(MOCK_RESERVACIONES);
  
  // Cotizaciones (Vacío al inicio, se llenará con la BD real)
  const [quotes, setQuotes] = useState<any[]>([]);
  
  const [isProcessing, setIsProcessing] = useState(false);

  // ==========================================
  // 2. LÓGICA DE COTIZACIONES (Base de Datos Real)
  // ==========================================
  const fetchQuotes = async () => {
    try {
      const res = await fetch('/api/cotizaciones');
      if (res.ok) {
        const data = await res.json();
        setQuotes(data);
      }
    } catch (error) {
      console.error("Error trayendo cotizaciones:", error);
    }
  };

  // Cargar las cotizaciones al abrir la pantalla
  useEffect(() => {
    fetchQuotes();
  }, []);

  const createQuote = async (nuevaCotizacion: any) => {
    setIsProcessing(true);
    
    try {
      const res = await fetch('/api/cotizaciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clienteNombre: nuevaCotizacion.clienteNombre || 'Cliente Nuevo',
          clienteEmail: nuevaCotizacion.clienteEmail || 'sin@correo.com',
          clienteTelefono: nuevaCotizacion.clienteTelefono || '0000000000',
          descripcion: `Cotización para ${nuevaCotizacion.asistentes} personas. Salón: ${nuevaCotizacion.salon}`,
          monto: nuevaCotizacion.total,
          usuarioId: 1 // TODO: Cambiar por el ID real del gerente logueado
        })
      });

      if (res.ok) {
        await fetchQuotes(); // Recargamos la lista para ver la nueva
        setIsProcessing(false);
        return true;
      } else {
        const err = await res.json();
        alert(`Error al guardar: ${err.error || 'Desconocido'}`);
        setIsProcessing(false);
        return false;
      }
    } catch (error) {
      alert("Error de conexión con el servidor.");
      setIsProcessing(false);
      return false;
    }
  };

  // ==========================================
  // 3. LÓGICA DE RESERVACIONES (Mocks Originales)
  // ==========================================
  const validateLeadTime = (date: string) => {
    const eventDate = new Date(date);
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 15);
    return eventDate >= minDate;
  };

  const validatePaxCapacity = (pax: number, venue: VenueType) => {
    if (venue === 'CAFETERIA') return pax >= 20 && pax <= 50;
    if (venue === 'SALON_EVENTOS') return pax >= 100 && pax <= 250;
    return false;
  };

  const calculateAnticipo = (total: number) => {
    return total * 0.5;
  };

  const createReservation = async (data: Partial<Reservacion>) => {
    setIsProcessing(true);
    
    if (data.fechaEvento && !validateLeadTime(data.fechaEvento)) {
      alert("Error: La reservación debe concretarse con un mínimo de 15 días de antelación.");
      setIsProcessing(false);
      return false;
    }

    if (data.pax && data.salon && !validatePaxCapacity(data.pax, data.salon as VenueType)) {
      alert("Error: El número de personas no coincide con la capacidad del salón seleccionado.");
      setIsProcessing(false);
      return false;
    }

    console.log("Registrando reservación y enviando confirmación PDF al cliente.");
    setIsProcessing(false);
    return true;
  };

  const updateReservationStatus = (id: string, newStatus: ReservationStatus) => {
    setReservations(prev => prev.map(res => 
      res.id === id ? { ...res, estado: newStatus } : res
    ));
  };

  // ==========================================
  // 4. RETORNO DEL HOOK
  // ==========================================
  return { 
    // Cotizaciones
    quotes, 
    createQuote,
    
    // Reservaciones
    reservations, 
    createReservation, 
    calculateAnticipo, 
    updateReservationStatus,
    
    // Generales
    isProcessing
  };
};
// src/modules/ventas/hooks/usePedido.ts
import { useState } from 'react';
import { Producto } from '../types/producto';
import { DetallePedido, Pedido } from '../types/pedido';

export const usePedido = (mesaId: number, usuarioId: number, pedidoExistente?: Pedido) => {
  const [detalles, setDetalles] = useState<DetallePedido[]>(pedidoExistente?.detalles || []);

  // Convertir mesaId a número si es string
  const mesaIdNumero = typeof mesaId === 'string' ? parseInt(mesaId, 10) : mesaId;

  const agregarProducto = (producto: Producto) => {
    if (!producto.disponible) return; 

    setDetalles((prev) => {
      const existe = prev.find((d) => d.productoId === producto.id);
      if (existe) {
        return prev.map((d) =>
          d.productoId === producto.id
            ? { ...d, cantidad: d.cantidad + 1, subtotal: (d.cantidad + 1) * Number(producto.precio) }
            : d
        );
      }
      return [...prev, {
        productoId: producto.id,
        producto,
        cantidad: 1,
        precioUnitario: Number(producto.precio),
        subtotal: Number(producto.precio),
        observaciones: ""
      }];
    });
  };

  const actualizarNota = (productoId: number, nota: string) => {
    setDetalles(prev => prev.map(d => 
      d.productoId === productoId ? { ...d, observaciones: nota } : d
    ));
  };

  const actualizarCantidad = (productoId: number, nuevaCantidad: number) => {
    if (nuevaCantidad < 1) return;
    setDetalles(prev => prev.map(d => 
      d.productoId === productoId 
        ? { ...d, cantidad: nuevaCantidad, subtotal: nuevaCantidad * d.precioUnitario } 
        : d
    ));
  };

  const eliminarProducto = (productoId: number) => {
    setDetalles((prev) => prev.filter((d) => d.productoId !== productoId));
  };

  // S2: Anulación del pedido (Limpia el estado sin generar cobro)
  const anularPedido = () => {
    setDetalles([]);
  };

  const obtenerTotal = () => detalles.reduce((acc, item) => acc + item.subtotal, 0);

  const enviarPedido = async () => {
    if (detalles.length === 0) return;
    
    // Obtener usuario mesero actual desde la API
    try {
      const usuariosRes = await fetch('/api/ventas/usuarios?rol=MESERO');
      const usuarios = await usuariosRes.json();
      
      if (!usuarios || usuarios.length === 0) {
        alert("Error: No hay meseros disponibles en el sistema");
        return;
      }

      const meseroId = parseInt(usuarios[0].id, 10); // Convertir a número

      const detallesData = detalles.map(d => ({
        productoId: typeof d.productoId === 'string' ? parseInt(d.productoId, 10) : d.productoId,
        cantidad: d.cantidad,
        precioUnitario: Number(d.precioUnitario),
        subtotal: Number(d.subtotal),
        observaciones: d.observaciones || "",
      }));

      // Convertir mesaId a número y solo incluir si es válido
      const mesaIdFinal = mesaIdNumero > 0 ? mesaIdNumero : null;

      const pedidoData = {
        mesaId: mesaIdFinal,
        usuarioId: meseroId,
        nombreCliente: mesaIdFinal ? null : "Cliente Para Llevar",
        detalles: detallesData,
        total: obtenerTotal(),
      };

      console.log("📤 Enviando pedido:", pedidoData);

      const response = await fetch('/api/ventas/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pedidoData),
      });
      
      const resultado = await response.json();
      
      if (response.ok) {
        console.log("✅ Pedido creado correctamente:", resultado);
        setDetalles([]);
        return resultado;
      } else {
        console.error("❌ Error:", resultado?.error || resultado);
        alert("Error: " + (resultado?.error || "No se pudo crear el pedido"));
      }
    } catch (error) {
      console.error('Error en enviarPedido:', error);
      alert("Error de conexión al servidor");
    }
  };

  return { 
    detalles, 
    agregarProducto, 
    eliminarProducto, 
    actualizarNota, 
    actualizarCantidad,
    anularPedido,
    total: obtenerTotal(), 
    enviarPedido 
  };
};
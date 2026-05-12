import { prisma } from '../lib/prisma';

async function main() {
  console.log('🌱 Iniciando seed de base de datos...');

  // Limpiar datos existentes (solo para desarrollo)
  console.log('🗑️  Limpiando datos existentes...');
  await prisma.logAuditoria.deleteMany();
  await prisma.cuenta.deleteMany();
  await prisma.pedido.deleteMany();
  await prisma.detallePedido.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.mesa.deleteMany();
  await prisma.producto.deleteMany();
  // 1. Limpiar datos existentes para evitar duplicados al re-ejecutar
  // El orden importa si tienes relaciones, pero para Insumos es directo:
  await prisma.insumo.deleteMany();

  // ============================================
  // CREAR insumos
  // ============================================
  const insumos = [
    {
      nombre: 'Harina de Trigo',
      descripcion: 'Harina refinada para repostería',
      unidadMedida: 'KG',
      precioUnitario: 18.50,
      cantidadStock: 50,
      cantidadMinima: 10,
      disponible: true,
    },
    {
      nombre: 'Mantequilla Sin Sal',
      descripcion: 'Mantequilla de vaca 80% grasa',
      unidadMedida: 'KG',
      precioUnitario: 145.00,
      cantidadStock: 20,
      cantidadMinima: 5,
      disponible: true,
    },
    {
      nombre: 'Pistacho Pelado',
      descripcion: 'Pistacho iraní de alta calidad',
      unidadMedida: 'KG',
      precioUnitario: 850.00,
      cantidadStock: 5,
      cantidadMinima: 1,
      disponible: true,
    },
    {
      nombre: 'Leche Entera',
      descripcion: 'Leche fresca pasteurizada',
      unidadMedida: 'LTS',
      precioUnitario: 24.00,
      cantidadStock: 30,
      cantidadMinima: 6,
      disponible: true,
    },
    {
      nombre: 'Huevo Blanco',
      descripcion: 'Huevo grande seleccionado',
      unidadMedida: 'PZA',
      precioUnitario: 3.50,
      cantidadStock: 360,
      cantidadMinima: 60,
      disponible: true,
    },
  ];

  for (const item of insumos) {
    await prisma.insumo.create({
      data: item,
    });
  }

  console.log('✅ Seeding completado con éxito.');



  // ============================================
  // CREAR USUARIOS
  // ============================================
  console.log('👥 Creando usuarios...');
  const usuarios = await prisma.usuario.createMany({
    data: [
      {
        nombre: 'Juan',
        apellido: 'García',
        email: 'juan.garcia@cafeevents.com',
        telefono: '555-0001',
        contrasena: 'password123', // En producción usar hash
        rol: 'MESERO',
        activo: true,
      },
      {
        nombre: 'María',
        apellido: 'López',
        email: 'maria.lopez@cafeevents.com',
        telefono: '555-0002',
        contrasena: 'password123',
        rol: 'MESERO',
        activo: true,
      },
      {
        nombre: 'Carlos',
        apellido: 'Rodríguez',
        email: 'carlos.rodriguez@cafeevents.com',
        telefono: '555-0003',
        contrasena: 'password123',
        rol: 'CHEF',
        activo: true,
      },
      {
        nombre: 'Laura',
        apellido: 'Martínez',
        email: 'laura.martinez@cafeevents.com',
        telefono: '555-0004',
        contrasena: 'password123',
        rol: 'CAJERO',
        activo: true,
      },
      {
        nombre: 'Roberto',
        apellido: 'Pérez',
        email: 'roberto.perez@cafeevents.com',
        telefono: '555-0005',
        contrasena: 'password123',
        rol: 'GERENTE',
        activo: true,
      },
      {
        nombre: 'Admin',
        apellido: 'Sistema',
        email: 'admin@cafeevents.com',
        telefono: '555-0006',
        contrasena: 'password123',
        rol: 'ADMINISTRADOR',
        activo: true,
      },
    ],
  });

  console.log(`✅ ${usuarios.count} usuarios creados`);

  // ============================================
  // CREAR MESAS
  // ============================================
  console.log('🪑 Creando mesas...');
  const mesasData = [
    { numero: 1, capacidad: 2, ubicacion: 'Entrada izquierda', estado: 'DISPONIBLE' as const },
    { numero: 2, capacidad: 4, ubicacion: 'Centro', estado: 'DISPONIBLE' as const },
    { numero: 3, capacidad: 4, ubicacion: 'Centro', estado: 'DISPONIBLE' as const },
    { numero: 4, capacidad: 6, ubicacion: 'Fondo derecha', estado: 'DISPONIBLE' as const },
    { numero: 5, capacidad: 2, ubicacion: 'Bar', estado: 'DISPONIBLE' as const },
    { numero: 6, capacidad: 8, ubicacion: 'Salón privado', estado: 'DISPONIBLE' as const },
    { numero: 7, capacidad: 4, ubicacion: 'Terraza', estado: 'DISPONIBLE' as const },
    { numero: 8, capacidad: 4, ubicacion: 'Terraza', estado: 'DISPONIBLE' as const },
  ];

  let mesasCount = 0;
  for (const mesaData of mesasData) {
    await prisma.mesa.create({
      data: mesaData,
    });
    mesasCount++;
  }

  console.log(`✅ ${mesasCount} mesas creadas`);

  // ============================================
  // CREAR PRODUCTOS
  // ============================================
  console.log('🍽️  Creando productos...');
  const productos = await prisma.producto.createMany({
    data: [
      // ===== BEBIDAS CALIENTES =====
      {
        nombre: 'Café Espresso',
        descripcion: 'Café concentrado y aromático',
        precio: 30,
        categoria: 'Bebidas',
        disponible: true,
        imagenUrl: '/images/ui/cafe.jpg',

        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Café Americano',
        descripcion: 'Café negro suave',
        precio: 35,
        categoria: 'Bebidas',
        disponible: true,
        imagenUrl: '/images/ui/cafe.jpg',

        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Café Con Leche',
        descripcion: 'Café con leche caliente',
        precio: 40,
        categoria: 'Bebidas',
        disponible: true,
        imagenUrl: '/images/ui/cafe.jpg',

        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Cappuccino',
        descripcion: 'Café con espuma de leche cremosa',
        precio: 50,
        categoria: 'Bebidas',
        disponible: true,
        imagenUrl: '/images/ui/bebida1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Latte',
        descripcion: 'Café con mucha leche y espuma suave',
        precio: 50,
        categoria: 'Bebidas',
        disponible: true,
        imagenUrl: '/images/ui/bebida2.jpg',
        estadoPropuesta: 'AUTORIZADO',
      },
      {
        nombre: 'Macchiato',
        descripcion: 'Espresso con toque de leche',
        precio: 45,
        categoria: 'Bebidas',
        disponible: true,
        imagenUrl: '/images/ui/cafe.jpg',

        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Mocha',
        descripcion: 'Café con leche y chocolate',
        precio: 55,
        categoria: 'Bebidas',
        disponible: true,
        imagenUrl: '/images/ui/bebida3.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Té Caliente',
        descripcion: 'Té negro, verde o herbal',
        precio: 30,
        categoria: 'Bebidas',
        disponible: true,
        imagenUrl: '/images/ui/cafe.jpg',

        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Chocolate Caliente',
        descripcion: 'Chocolate cremoso y delicioso',
        precio: 45,
        categoria: 'Bebidas',
        disponible: true,
        imagenUrl: '/images/ui/bebida1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },

      // ===== BEBIDAS FRÍAS =====
      {
        nombre: 'Café Helado',
        descripcion: 'Café frío refrescante',
        precio: 40,
        categoria: 'Bebidas',
        disponible: true,
        imagenUrl: '/images/ui/bebida2.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Frappé',
        descripcion: 'Café congelado con hielo',
        precio: 50,
        categoria: 'Bebidas',
        disponible: true,
        imagenUrl: '/images/ui/bebida3.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Jugo de Naranja Natural',
        descripcion: 'Jugo fresco exprimido',
        precio: 35,
        categoria: 'Bebidas',
        disponible: true,
        imagenUrl: '/images/ui/bebida1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Jugo de Manzana',
        descripcion: 'Jugo natural de manzana',
        precio: 35,
        categoria: 'Bebidas',
        disponible: true,
        imagenUrl: '/images/ui/bebida2.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Batido de Fresa',
        descripcion: 'Batido cremoso de fresa',
        precio: 45,
        categoria: 'Bebidas',
        disponible: true,
        imagenUrl: '/images/ui/bebida3.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Batido de Plátano',
        descripcion: 'Batido natural de plátano',
        precio: 45,
        categoria: 'Bebidas',
        disponible: true,
        imagenUrl: '/images/ui/bebida1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Agua Mineral',
        descripcion: 'Agua mineral fría',
        precio: 20,
        categoria: 'Bebidas',
        disponible: true,
        imagenUrl: '/images/ui/bebida2.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Refresco',
        descripcion: 'Refresco frío (cola, lima, naranja)',
        precio: 25,
        categoria: 'Bebidas',
        disponible: true,
        imagenUrl: '/images/ui/bebida3.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },

      // ===== DESAYUNOS =====
      {
        nombre: 'Omelette de Jamón y Queso',
        descripcion: 'Omelette con jamón, queso y tostadas',
        precio: 95,
        categoria: 'Desayunos',
        disponible: true,
        imagenUrl: '/images/ui/comida1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Huevos Revueltos',
        descripcion: 'Huevos revueltos con pan tostado',
        precio: 85,
        categoria: 'Desayunos',
        disponible: true,
        imagenUrl: '/images/ui/comida2.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Pancakes con Fresas',
        descripcion: 'Pancakes esponjosos con fresas y miel',
        precio: 85,
        categoria: 'Desayunos',
        disponible: true,
        imagenUrl: '/images/ui/postre1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Waffle con Chocolate',
        descripcion: 'Waffle crujiente con chocolate derretido',
        precio: 90,
        categoria: 'Desayunos',
        disponible: true,
        imagenUrl: '/images/ui/postre2.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Sándwich Desayuno',
        descripcion: 'Pan tostado con huevo, jamón y queso',
        precio: 70,
        categoria: 'Desayunos',
        disponible: true,
        imagenUrl: '/images/ui/comida1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Avena con Frutas',
        descripcion: 'Avena cremosa con frutas frescas',
        precio: 65,
        categoria: 'Desayunos',
        disponible: true,
        imagenUrl: '/images/ui/comida2.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Yogur Griego con Granola',
        descripcion: 'Yogur griego con granola y miel',
        precio: 55,
        categoria: 'Desayunos',
        disponible: true,
        imagenUrl: '/images/ui/postre1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Croissant',
        descripcion: 'Croissant tostado y crujiente',
        precio: 45,
        categoria: 'Desayunos',
        disponible: true,
        imagenUrl: '/images/ui/postre2.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },

      // ===== COMIDAS Y PLATOS PRINCIPALES =====
      {
        nombre: 'Sándwich de Pollo a la Parrilla',
        descripcion: 'Pollo grillado, tomate, lechuga y mayonesa',
        precio: 110,
        categoria: 'Comida',
        disponible: true,
        imagenUrl: '/images/ui/comida1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Sándwich de Jamón y Queso',
        descripcion: 'Jamón, queso, tomate y pepinillo',
        precio: 90,
        categoria: 'Comida',
        disponible: true,
        imagenUrl: '/images/ui/comida2.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Ensalada César',
        descripcion: 'Ensalada fresca con pollo, queso parmesano',
        precio: 125,
        categoria: 'Comida',
        disponible: true,
        imagenUrl: '/images/ui/comida1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Ensalada de Frutas',
        descripcion: 'Ensalada fresca con frutas de temporada',
        precio: 85,
        categoria: 'Comida',
        disponible: true,
        imagenUrl: '/images/ui/comida2.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Pasta a la Carbonara',
        descripcion: 'Pasta con salsa cremosa, jamón y queso',
        precio: 130,
        categoria: 'Comida',
        disponible: true,
        imagenUrl: '/images/ui/comida1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Pasta Bolognesa',
        descripcion: 'Pasta con salsa de carne molida',
        precio: 120,
        categoria: 'Comida',
        disponible: true,
        imagenUrl: '/images/ui/comida2.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Pechuga de Pollo Grillada',
        descripcion: 'Pechuga tierna con verduras y puré',
        precio: 160,
        categoria: 'Comida',
        disponible: true,
        imagenUrl: '/images/ui/comida1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Filete de Res',
        descripcion: 'Filete jugoso con salsa y acompañamientos',
        precio: 180,
        categoria: 'Comida',
        disponible: true,
        imagenUrl: '/images/ui/comida2.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Salmón a la Mantequilla',
        descripcion: 'Salmón fresco con limón y aceitunas',
        precio: 190,
        categoria: 'Comida',
        disponible: true,
        imagenUrl: '/images/ui/comida1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Hamburguesa Premium',
        descripcion: 'Hamburguesa con queso, jamón y cebolla',
        precio: 115,
        categoria: 'Comida',
        disponible: true,
        imagenUrl: '/images/ui/comida2.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Pizza Margherita',
        descripcion: 'Pizza con tomate, mozzarella y albahaca',
        precio: 130,
        categoria: 'Comida',
        disponible: true,
        imagenUrl: '/images/ui/comida1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Pizza Pepperoni',
        descripcion: 'Pizza con pepperoni y queso mozzarella',
        precio: 140,
        categoria: 'Comida',
        disponible: true,
        imagenUrl: '/images/ui/comida2.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Quesadilla de Queso',
        descripcion: 'Quesadilla con queso derretido y jalapeños',
        precio: 100,
        categoria: 'Comida',
        disponible: true,
        imagenUrl: '/images/ui/comida1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Tacos al Pastor',
        descripcion: 'Tacos con carne al pastor, cebolla y cilantro (3 piezas)',
        precio: 105,
        categoria: 'Comida',
        disponible: true,
        imagenUrl: '/images/ui/comida2.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },

      // ===== POSTRES Y DULCES =====
      {
        nombre: 'Tiramisú',
        descripcion: 'Postre italiano clásico con capas de mascarpone',
        precio: 70,
        categoria: 'Postres',
        disponible: true,
        imagenUrl: '/images/ui/postre1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Pastel de Chocolate',
        descripcion: 'Pastel de chocolate rico y esponjoso',
        precio: 65,
        categoria: 'Postres',
        disponible: true,
        imagenUrl: '/images/ui/postre2.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Cheesecake',
        descripcion: 'Cheesecake cremoso con salsa de frutas',
        precio: 75,
        categoria: 'Postres',
        disponible: true,
        imagenUrl: '/images/ui/postre3.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Flan Casero',
        descripcion: 'Flan cremoso con caramelo',
        precio: 50,
        categoria: 'Postres',
        disponible: true,
        imagenUrl: '/images/ui/postre1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Brownie de Chocolate',
        descripcion: 'Brownie caliente con helado',
        precio: 55,
        categoria: 'Postres',
        disponible: true,
        imagenUrl: '/images/ui/postre2.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Helado de Vainilla',
        descripcion: 'Helado cremoso de vainilla',
        precio: 45,
        categoria: 'Postres',
        disponible: true,
        imagenUrl: '/images/ui/postre3.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Helado de Chocolate',
        descripcion: 'Helado cremoso de chocolate',
        precio: 45,
        categoria: 'Postres',
        disponible: true,
        imagenUrl: '/images/ui/postre1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Fruta Fresca',
        descripcion: 'Plato con frutas frescas de temporada',
        precio: 60,
        categoria: 'Postres',
        disponible: true,
        imagenUrl: '/images/ui/postre2.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Pie de Limón',
        descripcion: 'Pie casero con limón y merengue',
        precio: 55,
        categoria: 'Postres',
        disponible: true,
        imagenUrl: '/images/ui/postre3.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Donas Glaseadas',
        descripcion: 'Donas caseras glaseadas (3 piezas)',
        precio: 40,
        categoria: 'Postres',
        disponible: true,
        imagenUrl: '/images/ui/postre1.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Galletas de Chocolate',
        descripcion: 'Galletas caseras de chocolate (4 piezas)',
        precio: 35,
        categoria: 'Postres',
        disponible: true,
        imagenUrl: '/images/ui/postre2.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
      {
        nombre: 'Pudín de Vainilla',
        descripcion: 'Pudín casero cremoso con vainilla',
        precio: 50,
        categoria: 'Postres',
        disponible: true,
        imagenUrl: '/images/ui/postre3.jpg',
        estadoPropuesta: 'AUTORIZADO'
      },
    ],
  });

  console.log(`✅ ${productos.count} productos creados`);

  // ============================================
  // CREAR PEDIDOS DE EJEMPLO
  // ============================================
  console.log('📝 Creando pedidos de ejemplo...');

  // Obtener mesero y mesa
  const mesero = await prisma.usuario.findFirst({
    where: { rol: 'MESERO' },
  });

  const mesa2 = await prisma.mesa.findUnique({
    where: { numero: 2 },
  });

  // Obtener algunos productos para los pedidos
  const producto1 = await prisma.producto.findFirst({
    where: { nombre: 'Cappuccino' },
  });

  const producto2 = await prisma.producto.findFirst({
    where: { nombre: 'Pechuga de Pollo Grillada' },
  });

  const producto3 = await prisma.producto.findFirst({
    where: { nombre: 'Tacos al Pastor' },
  });

  const producto4 = await prisma.producto.findFirst({
    where: { nombre: 'Agua Mineral' },
  });

  const producto5 = await prisma.producto.findFirst({
    where: { nombre: 'Brownie de Chocolate' },
  });

  if (mesero && mesa2 && producto1 && producto2) {
    // Pedido 1: Mesa 2 con múltiples productos
    const precio1 = Number(producto1.precio);
    const precio2 = Number(producto2.precio);
    const pedido1 = await prisma.pedido.create({
      data: {
        mesaId: mesa2.id,
        usuarioId: mesero.id,
        estado: 'PENDIENTE',
        total: (precio1 * 2) + precio2,
        observaciones: 'Sin cebolla en la ensalada',
        detallesPedido: {
          createMany: {
            data: [
              {
                productoId: producto1.id,
                cantidad: 2,
                precioUnitario: precio1,
                subtotal: precio1 * 2,
              },
              {
                productoId: producto2.id,
                cantidad: 1,
                precioUnitario: precio2,
                subtotal: precio2,
              },
            ],
          },
        },
      },
      include: {
        detallesPedido: true,
      },
    });

    console.log(`✅ Pedido 1 creado (ID: ${pedido1.id})`);
  }

  if (mesero && producto3 && producto4 && producto5) {
    // Pedido 2: Para llevar (sin mesa)
    const precio3 = Number(producto3.precio);
    const precio4 = Number(producto4.precio);
    const precio5 = Number(producto5.precio);
    const pedido2Data: any = {
      usuarioId: mesero.id,
      estado: 'PENDIENTE',
      total: precio3 + precio4 + precio5,
      observaciones: 'Cliente llama al llegar',
      detallesPedido: {
        createMany: {
          data: [
            {
              productoId: producto3.id,
              cantidad: 1,
              precioUnitario: precio3,
              subtotal: precio3,
            },
            {
              productoId: producto4.id,
              cantidad: 1,
              precioUnitario: precio4,
              subtotal: precio4,
            },
            {
              productoId: producto5.id,
              cantidad: 1,
              precioUnitario: precio5,
              subtotal: precio5,
            },
          ],
        },
      },
    };

    const pedido2 = await prisma.pedido.create({
      data: pedido2Data,
      include: {
        detallesPedido: true,
      },
    });

    console.log(`✅ Pedido 2 (Para llevar) creado (ID: ${pedido2.id})`);
  }

  console.log('✅ Seed completado correctamente');
  console.log('───────────────────────────────');
  console.log('📊 Resumen:');
  console.log(`  • ${usuarios.count} usuarios`);
  console.log(`  • ${mesasCount} mesas`);
  console.log(`  • ${productos.count} productos`);
}

main()
  .catch((e) => {
    console.error('❌ Error en el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

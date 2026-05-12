#!/bin/bash

# ============================================
# SCRIPT DE PRUEBA - API VENTAS
# ============================================
# Uso: bash test-api.sh

BASE_URL="http://localhost:3000/api/ventas"

echo "🧪 PRUEBAS API - MÓDULO VENTAS"
echo "=============================="
echo ""

# 1. Obtener Mesas
echo "📍 1. Obtener Mesas..."
echo "GET $BASE_URL/mesas"
echo ""
curl -s "$BASE_URL/mesas" | jq '.' || echo "Error: Servidor no responde"
echo ""
echo "───────────────────────────────────────"
echo ""

# 2. Obtener Productos
echo "🍽️  2. Obtener Productos..."
echo "GET $BASE_URL/productos"
echo ""
curl -s "$BASE_URL/productos" | jq '.' || echo "Error: Servidor no responde"
echo ""
echo "───────────────────────────────────────"
echo ""

# 3. Crear Pedido
echo "📝 3. Crear Pedido (Mesa 2)..."
echo "POST $BASE_URL/pedidos"
echo ""

PEDIDO_PAYLOAD='{
  "mesaId": 2,
  "usuarioId": 1,
  "detalles": [
    {
      "productoId": 2,
      "cantidad": 2,
      "precioUnitario": 45,
      "subtotal": 90
    },
    {
      "productoId": 11,
      "cantidad": 1,
      "precioUnitario": 150,
      "subtotal": 150
    }
  ],
  "total": 240,
  "observaciones": "Sin cebolla"
}'

echo "Payload:"
echo "$PEDIDO_PAYLOAD" | jq '.'
echo ""
echo "Response:"
RESPONSE=$(curl -s -X POST "$BASE_URL/pedidos" \
  -H "Content-Type: application/json" \
  -d "$PEDIDO_PAYLOAD")

echo "$RESPONSE" | jq '.'

# Extraer ID del pedido creado
PEDIDO_ID=$(echo "$RESPONSE" | jq '.id // empty')

echo ""
echo "───────────────────────────────────────"
echo ""

# 4. Obtener Pedido Creado
if [ -n "$PEDIDO_ID" ]; then
  echo "📖 4. Obtener Pedido ($PEDIDO_ID)..."
  echo "GET $BASE_URL/pedidos?id=$PEDIDO_ID"
  echo ""
  curl -s "$BASE_URL/pedidos?id=$PEDIDO_ID" | jq '.'
  echo ""
  echo "───────────────────────────────────────"
  echo ""

  # 5. Actualizar Pedido
  echo "✏️  5. Actualizar Pedido ($PEDIDO_ID)..."
  echo "PUT $BASE_URL/pedidos/$PEDIDO_ID"
  echo ""

  UPDATE_PAYLOAD='{
    "estado": "PREPARANDO",
    "usuarioId": 1
  }'

  echo "Payload:"
  echo "$UPDATE_PAYLOAD" | jq '.'
  echo ""
  echo "Response:"
  curl -s -X PUT "$BASE_URL/pedidos/$PEDIDO_ID" \
    -H "Content-Type: application/json" \
    -d "$UPDATE_PAYLOAD" | jq '.'
  echo ""
else
  echo "⚠️  No se pudo obtener ID del pedido creado"
fi

echo ""
echo "───────────────────────────────────────"
echo "✅ PRUEBAS COMPLETADAS"

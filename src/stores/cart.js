import { defineStore } from 'pinia'
import api from '@/services/api'

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [],
    deliveryFee: 0,
    estimatedDeliveryText: ''
  }),

  getters: {
    totalCount: (state) =>
      state.items.reduce((total, item) => total + (Number(item.cantidad) || 1), 0),

    subtotalPrice: (state) =>
      state.items.reduce(
        (total, item) =>
          total + (Number(item.precioActual ?? item.precio ?? item.price ?? 0) * (Number(item.cantidad) || 1)),
        0
      ),

    totalPrice: (state) =>
      state.items.reduce(
        (total, item) =>
          total + (Number(item.precioActual ?? item.precio ?? item.price ?? 0) * (Number(item.cantidad) || 1)),
        0
      ) + Number(state.deliveryFee || 0),

    tienePersonalizada: (state) =>
      state.items.some((item) => Boolean(item.esPersonalizada || item.tipo === 'personalizada')),

    tieneParaHornear: (state) =>
      state.items.some((item) => Boolean(item.requierePreparacion || item.estado === 'a_preparar')),

    tiempoEntregaEstimadoTexto: (state) => {
      if (state.estimatedDeliveryText) {
        return state.estimatedDeliveryText
      }
      if (state.items.some((i) => Boolean(i.esPersonalizada || i.tipo === 'personalizada'))) {
        return 'Pedido programado (requiere anticipación)'
      }
      if (state.items.some((i) => Boolean(i.requierePreparacion || i.estado === 'a_preparar'))) {
        return 'En preparación en pastelería'
      }
      return 'Listo para despacho'
    }
  },

  actions: {
    loadCart() {
      try {
        const raw = localStorage.getItem('cart_items')
        this.items = raw ? JSON.parse(raw) : []
      } catch {
        this.items = []
      }
    },

    addToCart(product) {
      const existingItem = this.items.find((i) => i.id === product.id)

      if (existingItem) {
        existingItem.cantidad = (Number(existingItem.cantidad) || 1) + 1
      } else {
        this.items.push({
          ...product,
          precioActual: Number(product.precioActual ?? product.precio ?? product.price ?? 0),
          requierePreparacion: Boolean(product.requierePreparacion),
          cantidad: 1
        })
      }

      this.saveToStorage()
    },

    updateQuantity(productId, amount) {
      const item = this.items.find((i) => i.id === productId)
      if (!item) return

      item.cantidad = (Number(item.cantidad) || 1) + Number(amount || 0)
      if (item.cantidad <= 0) {
        this.removeFromCart(productId)
      } else {
        this.saveToStorage()
      }
    },

    removeFromCart(productId) {
      this.items = this.items.filter((item) => item.id !== productId)
      this.saveToStorage()
    },

    clearCart() {
      this.items = []
      this.deliveryFee = 0
      this.estimatedDeliveryText = ''
      this.saveToStorage()
    },

    saveToStorage() {
      try {
        localStorage.setItem('cart_items', JSON.stringify(this.items))
      } catch {
        // Ignorar si el almacenamiento está restringido
      }
    },

    async sendOrder(orderData) {
      const payload = {
        customer_name: orderData.nombre || orderData.name,
        customer_phone: orderData.telefono || orderData.telefonoContacto,
        customer_email: orderData.email,
        delivery_address: orderData.direccion,
        payment_method: orderData.metodoPago,
        items: this.items.map((item) => ({
          id: item.id,
          cantidad: Number(item.cantidad) || 1,
          es_personalizada: Boolean(item.esPersonalizada || item.tipo === 'personalizada'),
          requiere_preparacion: Boolean(item.requierePreparacion || item.estado === 'a_preparar'),
        }))
      }

      const response = await api.post('/orders', payload)
      this.clearCart()
      return response.data
    }
  }
})
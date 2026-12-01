import { defineStore } from 'pinia'
import axios from 'axios'

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: JSON.parse(localStorage.getItem('cart_items') || '[]'),
    deliveryFee: 10.00
  }),

  getters: {
    // Suma el total de unidades/productos agregados
    totalCount: (state) => state.items.reduce((total, item) => total + (item.cantidad || 1), 0),
    
    subtotalPrice: (state) => state.items.reduce((total, item) => total + ((item.precioActual || item.precio || item.price || 0) * item.cantidad), 0),
    
    totalPrice: (state) => state.items.reduce((total, item) => total + ((item.precioActual || item.precio || item.price || 0) * item.cantidad), 0) + state.deliveryFee,

    // --- NUEVO: DETECCION DE TIEMPOS DE PREPARACIÓN ---

    // Evalúa si hay productos personalizados (requieren 14 días)
    tienePersonalizada: (state) => {
      return state.items.some(item => item.esPersonalizada || item.tipo === 'personalizada')
    },

    // Evalúa si hay tortas de catálogo que NO están en stock/vitrina y deben hornearse (3 a 5 horas)
    tieneParaHornear: (state) => {
      return state.items.some(item => item.requierePreparacion || item.estado === 'a_preparar')
    },

    // Retorna una cadena con el texto exacto a mostrar según los productos del carrito
    tiempoEntregaEstimadoTexto: (state) => {
      if (state.items.some(i => i.esPersonalizada || i.tipo === 'personalizada')) {
        return 'Pedido programado (Mínimo 14 días de anticipación)'
      }
      if (state.items.some(i => i.requierePreparacion || i.estado === 'a_preparar')) {
        return '3 - 5 Horas (Se horneará y decorará al momento)'
      }
      return '30 - 45 Minutos (Stock listo para envío inmediato 🚀)'
    }
  },

  actions: {
    /**
     * Agrega un producto desde el catálogo.
     * Mantiene la propiedad 'requierePreparacion' o 'estado' para definir si el pastel se hornea en el día.
     */
    addToCart(product) {
      const existingItem = this.items.find(i => i.id === product.id)
      
      if (existingItem) {
        existingItem.cantidad += 1
      } else {
        this.items.push({
          ...product,
          precioActual: product.precioActual || product.precio || product.price || 0,
          requierePreparacion: product.requierePreparacion ?? false, // false = Listo en vitrina, true = A hornear
          cantidad: 1
        })
      }
      
      this.saveToStorage()
    },

    updateQuantity(productId, amount) {
      const item = this.items.find(i => i.id === productId)
      if (item) {
        item.cantidad += amount
        if (item.cantidad <= 0) this.removeFromCart(productId)
        else this.saveToStorage()
      }
    },

    removeFromCart(productId) {
      this.items = this.items.filter(item => item.id !== productId)
      this.saveToStorage()
    },

    clearCart() {
      this.items = []
      this.saveToStorage()
    },

    saveToStorage() {
      localStorage.setItem('cart_items', JSON.stringify(this.items))
    },

    async sendOrder(orderData) {
      const payload = {
        customer_name: orderData.nombre || orderData.name,
        customer_phone: orderData.telefono || orderData.telefonoContacto,
        customer_email: orderData.email,
        delivery_address: orderData.direccion,
        payment_method: orderData.metodoPago,
        subtotal: this.subtotalPrice,
        total_price: this.totalPrice,
        is_custom_order: this.tienePersonalizada,
        requires_baking: this.tieneParaHornear,
        items: this.items
      }

      const response = await axios.post('http://127.0.0.1:8000/api/orders', payload)
      this.clearCart()
      return response.data
    }
  }
})
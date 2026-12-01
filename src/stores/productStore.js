import { defineStore } from 'pinia'
import api from '../services/api'

export const useProductStore = defineStore('products', {
  state: () => ({
    products: [],
    loading: false,
    error: null
  }),
  actions: {
    async fetchProducts() {
      this.loading = true
      this.error = null
      try {
        const response = await api.get('/products')
        
        // Mapeamos los productos para asegurar que el flag 'requierePreparacion' esté presente
        this.products = response.data.map(product => ({
          ...product,
          // Si tu base de datos envía 'requiere_preparacion', se asigna.
          // Si no viene definido, tomará 'false' por defecto (stock listo en 30-45 min).
          requierePreparacion: product.requiere_preparacion ?? product.requierePreparacion ?? false
        }))
      } catch (err) {
        this.error = 'Error al cargar los productos'
        console.error('Error fetching products:', err)
      } finally {
        this.loading = false
      }
    }
  }
})
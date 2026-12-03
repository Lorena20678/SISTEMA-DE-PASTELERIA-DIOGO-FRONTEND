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
        const rawList = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data?.data)
            ? response.data.data
            : []

        this.products = rawList.map((product) => ({
          ...product,
          requierePreparacion: Boolean(
            product.requiere_preparacion ?? product.requierePreparacion
          )
        }))
      } catch (err) {
        this.error = err?.response?.data?.message || 'Error al cargar los productos'
        console.error('Error fetching products:', err)
      } finally {
        this.loading = false
      }
    }
  }
})
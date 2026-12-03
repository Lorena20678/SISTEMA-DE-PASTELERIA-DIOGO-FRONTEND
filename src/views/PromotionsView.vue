<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useCartStore } from '../stores/cart'
import api from '@/services/api'

const route = useRoute()
const cartStore = useCartStore()

const categoriaActiva = ref('todas')
const productoAgregadoId = ref(null)
const cargando = ref(false)
const promociones = ref([])

const normalizarCategoriaQuery = (catQuery) => {
  const cat = Array.isArray(catQuery) ? catQuery[0] : catQuery
  if (!cat || typeof cat !== 'string') return 'todas'

  if (cat.includes('Mediana')) return 'mediana'
  if (cat.includes('Grande')) return 'grande'
  if (cat.includes('Cupcake') || cat.includes('Packs')) return 'cupcake'
  return 'todas'
}

const sincronizarCategoriaDesdeURL = () => {
  categoriaActiva.value = normalizarCategoriaQuery(route.query.categoria)
}

const resolverImagen = (imagen, fallback) => {
  if (!imagen) return fallback
  if (imagen.startsWith('http://') || imagen.startsWith('https://') || imagen.startsWith('/')) {
    return imagen
  }
  return `/images/${imagen.replace(/^images\//, '')}`
}

const inferirCategoriaPromo = (prod) => {
  const rawCat = String(prod.categoria || prod.category || '').toLowerCase()
  const texto = `${prod.nombre || prod.name || ''} ${rawCat}`.toLowerCase()

  if (rawCat === 'mediana' || rawCat === 'grande' || rawCat === 'cupcake') {
    return rawCat
  }
  if (texto.includes('mediana')) return 'mediana'
  if (texto.includes('grande') || texto.includes('matrimonio') || texto.includes('evento')) return 'grande'
  if (texto.includes('cupcake') || texto.includes('pack') || texto.includes('box')) return 'cupcake'
  return 'todas'
}

const esProductoEnPromocion = (prod) => {
  const precioActual = Number(prod.precioActual ?? prod.precio_actual ?? prod.precio ?? prod.price ?? 0)
  const precioAnterior = Number(prod.precioAnterior ?? prod.precio_anterior ?? prod.original_price ?? 0)
  const descuento = Number(prod.descuento ?? prod.discount ?? 0)
  const flagPromo = Boolean(
    prod.is_promo ||
    prod.en_oferta ||
    prod.promo ||
    prod.promocion ||
    prod.is_promotion
  )

  return flagPromo || descuento > 0 || (precioAnterior > 0 && precioActual > 0 && precioAnterior > precioActual)
}

const cargarPromociones = async () => {
  cargando.value = true
  try {
    const response = await api.get('/products')
    const lista = Array.isArray(response?.data)
      ? response.data
      : response?.data?.data || response?.data?.products || []

    const filtrados = lista.filter(esProductoEnPromocion)
    const origen = filtrados.length > 0 ? filtrados : lista

    promociones.value = origen.map((item, idx) => {
      const precioActual = Number(item.precioActual ?? item.precio_actual ?? item.precio ?? item.price ?? 0)
      const precioAnterior = Number(item.precioAnterior ?? item.precio_anterior ?? item.original_price ?? 0)
      const descuento = Number(item.descuento ?? item.discount ?? 0)
      const fallback = 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80'

      return {
        id: item.id ?? idx + 1,
        nombre: item.nombre || item.name || 'Promoción Especial',
        descripcion: item.descripcion || item.description || '',
        categoria: inferirCategoriaPromo(item),
        badge: item.badge || (descuento > 0 ? `-${descuento}% OFF` : 'OFERTA'),
        badgeClass: item.badgeClass || 'bg-danger text-white',
        precioAnterior,
        precioActual,
        imagen: resolverImagen(item.imagen || item.image_url, fallback),
        fallbackImg: item.fallbackImg || fallback
      }
    })
  } catch (error) {
    console.warn('No se pudieron cargar las promociones desde /products:', error)
    promociones.value = []
  } finally {
    cargando.value = false
  }
}

onMounted(() => {
  sincronizarCategoriaDesdeURL()
  cargarPromociones()
})

watch(() => route.query.categoria, () => {
  sincronizarCategoriaDesdeURL()
})

const promocionesFiltradas = computed(() => {
  if (categoriaActiva.value === 'todas') {
    return promociones.value
  }
  return promociones.value.filter(p => p.categoria === categoriaActiva.value)
})

const agregarAlCarrito = (item) => {
  const productoNormalizado = {
    id: item.id,
    nombre: item.nombre,
    precioActual: Number(item.precioActual || 0),
    imagen: item.imagen,
    cantidad: 1
  }

  if (cartStore.addToCart) {
    cartStore.addToCart(productoNormalizado)
  } else if (cartStore.agregarProducto) {
    cartStore.agregarProducto(productoNormalizado)
  } else if (cartStore.items) {
    cartStore.items.push(productoNormalizado)
  }

  productoAgregadoId.value = item.id
  setTimeout(() => {
    productoAgregadoId.value = null
  }, 1500)
}

const handleImgError = (e, fallbackUrl) => {
  if (fallbackUrl && e.target.src !== fallbackUrl) {
    e.target.src = fallbackUrl
  }
}
</script>

<template>
  <div class="promotions-page py-5 bg-light-diogo">
    <div class="container">
      <!-- CABECERA -->
      <div class="text-center mb-5">
        <span class="badge bg-orange text-white px-3 py-2 text-uppercase rounded-pill fw-bold mb-2 shadow-sm">
          Ofertas Exclusivas
        </span>
        <h1 class="display-5 fw-black text-dark-diogo">Promociones Especiales</h1>
        <p class="text-muted">Disfruta nuestros mejores postres con descuentos irresistibles</p>
      </div>

      <!-- BOTONES DE FILTRO DE CATEGORÍA -->
      <div class="d-flex justify-content-center gap-2 mb-5 flex-wrap">
        <button
          type="button"
          class="btn rounded-pill px-4 fw-bold shadow-sm transition-all"
          :class="categoriaActiva === 'todas' ? 'btn-orange' : 'btn-outline-dark-diogo'"
          @click="categoriaActiva = 'todas'"
        >
          Todas las Ofertas
        </button>
        <button
          type="button"
          class="btn rounded-pill px-4 fw-bold shadow-sm transition-all"
          :class="categoriaActiva === 'mediana' ? 'btn-orange' : 'btn-outline-dark-diogo'"
          @click="categoriaActiva = 'mediana'"
        >
          Tortas Medianas
        </button>
        <button
          type="button"
          class="btn rounded-pill px-4 fw-bold shadow-sm transition-all"
          :class="categoriaActiva === 'grande' ? 'btn-orange' : 'btn-outline-dark-diogo'"
          @click="categoriaActiva = 'grande'"
        >
          Tortas Grandes
        </button>
        <button
          type="button"
          class="btn rounded-pill px-4 fw-bold shadow-sm transition-all"
          :class="categoriaActiva === 'cupcake' ? 'btn-orange' : 'btn-outline-dark-diogo'"
          @click="categoriaActiva = 'cupcake'"
        >
          Cupcakes & Packs
        </button>
      </div>

      <div v-if="cargando" class="text-center py-5">
        <div class="spinner-border text-warning" role="status"></div>
        <p class="text-muted mt-2">Cargando promociones...</p>
      </div>

      <div v-else-if="promocionesFiltradas.length === 0" class="text-center py-5 bg-white rounded-4 border">
        <p class="text-muted mb-3">No hay promociones disponibles en esta categoría por el momento.</p>
        <button type="button" class="btn btn-orange rounded-pill px-4 py-2 fw-bold btn-sm" @click="categoriaActiva = 'todas'">
          Ver todas las ofertas
        </button>
      </div>

      <!-- GRID DE TARJETAS DE PROMOCIÓN -->
      <div v-else class="row g-4">
        <div
          v-for="item in promocionesFiltradas"
          :key="item.id"
          class="col-12 col-md-6 col-lg-4"
        >
          <div class="card h-100 border-0 shadow-sm rounded-4 overflow-hidden promo-card">
            <div class="position-relative overflow-hidden" style="height: 240px;">
              <img
                :src="item.imagen"
                :alt="item.nombre"
                class="w-100 h-100 object-fit-cover promo-img"
                @error="(e) => handleImgError(e, item.fallbackImg)"
              />
              <span
                class="position-absolute top-0 start-0 m-3 badge px-3 py-2 rounded-pill fw-bold shadow-sm"
                :class="item.badgeClass"
              >
                {{ item.badge }}
              </span>
            </div>

            <div class="card-body p-4 d-flex flex-column justify-content-between">
              <div>
                <h5 class="fw-bold text-dark-diogo mb-2">{{ item.nombre }}</h5>
                <p class="text-muted small mb-3">{{ item.descripcion }}</p>
              </div>

              <div>
                <div class="d-flex align-items-baseline gap-2 mb-3">
                  <span class="fs-4 fw-black text-orange">S/ {{ Number(item.precioActual || 0).toFixed(2) }}</span>
                  <span v-if="Number(item.precioAnterior || 0) > 0" class="text-muted text-decoration-line-through small">
                    S/ {{ Number(item.precioAnterior).toFixed(2) }}
                  </span>
                </div>

                <button
                  type="button"
                  @click="agregarAlCarrito(item)"
                  class="btn w-100 fw-bold rounded-pill shadow-sm d-flex align-items-center justify-content-center gap-2 py-2 transition-all"
                  :class="productoAgregadoId === item.id ? 'btn-success' : 'btn-orange'"
                >
                  <template v-if="productoAgregadoId === item.id">
                    <span>✓ ¡Agregado!</span>
                  </template>
                  <template v-else>
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" class="bi bi-cart-plus-fill" viewBox="0 0 16 16">
                      <path d="M9 5.5a.5.5 0 0 0-1 0V7H6.5a.5.5 0 0 0 0 1H8v1.5a.5.5 0 0 0 1 0V8h1.5a.5.5 0 0 0 0-1H9z"/>
                      <path d="M.5 1a.5.5 0 0 0 0 1h1.11l.401 1.607 1.498 7.985A.5.5 0 0 0 4 12h1a2 2 0 1 0 0 4 2 2 0 0 0 0-4h7a2 2 0 1 0 0 4 2 2 0 0 0 0-4h1a.5.5 0 0 0 .491-.408l1.5-8A.5.5 0 0 0 14.5 3H2.89l-.405-1.621A.5.5 0 0 0 2 1zm3.915 10L3.102 4h10.796l-1.313 7zM6 14a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm7 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0z"/>
                    </svg>
                    Agregar al Carrito
                  </template>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bg-light-diogo {
  background-color: #FBF7F0;
  min-height: 90vh;
}

.text-dark-diogo {
  color: #3D2314;
}

.text-orange {
  color: #E86314;
}

.bg-orange {
  background-color: #E86314;
}

.btn-orange {
  background-color: #E86314;
  color: #ffffff;
  border: none;
}

.btn-orange:hover {
  background-color: #d1540d;
  color: #ffffff;
}

.btn-outline-dark-diogo {
  border: 1px solid #3D2314;
  color: #3D2314;
  background-color: transparent;
}

.btn-outline-dark-diogo:hover {
  background-color: #3D2314;
  color: #ffffff;
}

.fw-black {
  font-weight: 900;
}

.promo-card {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.promo-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 10px 20px rgba(0,0,0,0.1) !important;
}

.promo-img {
  transition: transform 0.5s ease;
}

.promo-card:hover .promo-img {
  transform: scale(1.05);
}

.transition-all {
  transition: all 0.3s ease;
}
</style>
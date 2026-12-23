<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useCartStore } from '../stores/cart'
import api from '@/services/api'

const route = useRoute()
const cartStore = useCartStore()

const categoriaActiva = ref('todas')
const busquedaPromo = ref('')
const soloDescuentoAlto = ref(false)
const ordenPromo = ref('mayor-ahorro')
const productoAgregadoId = ref(null)
const cargando = ref(false)
const promociones = ref([])

const PRODUCTOS_OCULTOS = ['torta tres leches', 'torta selva negra']

const opcionesCategoria = [
  { id: 'todas', label: 'Todas las Ofertas' },
  { id: 'mediana', label: 'Tortas Medianas' },
  { id: 'grande', label: 'Tortas Grandes' },
  { id: 'cupcake', label: 'Cupcakes & Packs' }
]

const normalizarTexto = (str = '') =>
  str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()

const esProductoOculto = (prod) => {
  const nombre = normalizarTexto(prod?.nombre || prod?.name || '')
  return PRODUCTOS_OCULTOS.includes(nombre)
}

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
    const listaRaw = Array.isArray(response?.data)
      ? response.data
      : response?.data?.data || response?.data?.products || []

    const lista = listaRaw.filter((prod) => !esProductoOculto(prod))
    const filtrados = lista.filter(esProductoEnPromocion)
    const origen = filtrados.length > 0 ? filtrados : lista

    promociones.value = origen.map((item, idx) => {
      const precioBase = Number(
        item.precioActual ?? item.precio_actual ?? item.precio ?? item.price ?? 0
      )
      const catPromo = inferirCategoriaPromo(item)
      const descuentoRaw = Number(item.descuento ?? item.discount ?? 0)
      const descuento =
        descuentoRaw > 0
          ? Math.min(70, Math.round(descuentoRaw))
          : catPromo === 'cupcake'
          ? 20
          : catPromo === 'grande'
          ? 15
          : 10

      let precioAnterior = Number(
        item.precioAnterior ?? item.precio_anterior ?? item.original_price ?? 0
      )
      let precioActual = precioBase

      if (!(precioAnterior > precioActual && precioActual > 0) && precioBase > 0) {
        precioAnterior = precioBase
        precioActual = Number((precioBase * (1 - descuento / 100)).toFixed(2))
      }

      const ahorro = Math.max(0, Number((precioAnterior - precioActual).toFixed(2)))
      const descuentoCalculado =
        precioAnterior > 0 ? Math.max(1, Math.round((ahorro / precioAnterior) * 100)) : descuento

      const fallback =
        'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80'

      return {
        id: item.id ?? idx + 1,
        nombre: item.nombre || item.name || 'Promoción Especial',
        descripcion:
          item.descripcion ||
          item.description ||
          'Preparación artesanal recién horneada con insumos seleccionados.',
        categoria: catPromo,
        descuento: descuentoCalculado,
        badge: item.badge || `OFERTA -${descuentoCalculado}%`,
        badgeClass: item.badgeClass || 'bg-danger text-white',
        precioAnterior,
        precioActual,
        ahorro,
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

watch(
  () => route.query.categoria,
  () => {
    sincronizarCategoriaDesdeURL()
  }
)

const promocionesFiltradas = computed(() => {
  const termino = normalizarTexto(busquedaPromo.value)

  const lista = promociones.value.filter((p) => {
    const coincideCat = categoriaActiva.value === 'todas' || p.categoria === categoriaActiva.value
    const coincideTexto =
      !termino ||
      normalizarTexto(p.nombre).includes(termino) ||
      normalizarTexto(p.descripcion).includes(termino)
    const coincideDescuento = !soloDescuentoAlto.value || p.descuento >= 15
    return coincideCat && coincideTexto && coincideDescuento
  })

  if (ordenPromo.value === 'precio-asc') {
    return [...lista].sort((a, b) => a.precioActual - b.precioActual)
  }
  if (ordenPromo.value === 'precio-desc') {
    return [...lista].sort((a, b) => b.precioActual - a.precioActual)
  }
  return [...lista].sort((a, b) => b.ahorro - a.ahorro)
})

const hayFiltrosActivos = computed(
  () =>
    categoriaActiva.value !== 'todas' ||
    Boolean(busquedaPromo.value.trim()) ||
    soloDescuentoAlto.value ||
    ordenPromo.value !== 'mayor-ahorro'
)

const limpiarFiltros = () => {
  categoriaActiva.value = 'todas'
  busquedaPromo.value = ''
  soloDescuentoAlto.value = false
  ordenPromo.value = 'mayor-ahorro'
}

const agregarAlCarrito = (item) => {
  const productoNormalizado = {
    id: `promo-${item.id}`,
    nombre: `${item.nombre} (Oferta -${item.descuento}%)`,
    precioActual: Number(item.precioActual || 0),
    imagen: item.imagen,
    cantidad: 1,
    esPromocion: true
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
  <div class="promotions-page py-5">
    <div class="container-fluid px-lg-5">
      <!-- CABECERA -->
      <div class="text-center mb-5">
        <span class="badge bg-orange text-white px-3 py-2 text-uppercase rounded-pill fw-bold mb-2 shadow-sm">
          Ofertas Exclusivas
        </span>
        <h1 class="display-5 fw-black text-dark-diogo">Promociones Especiales</h1>
        <p class="promo-muted">Disfruta nuestros mejores postres con descuentos irresistibles</p>
      </div>

      <!-- LAYOUT LATERAL: FILTROS A LA IZQUIERDA, TARJETAS A LA DERECHA -->
      <div class="row g-4 align-items-start">
        <aside class="col-12 col-lg-3">
          <div class="promo-sidebar">
            <div class="mb-4">
              <h2 class="sidebar-titulo">Categorías</h2>
              <div class="d-flex flex-column gap-2">
                <button
                  v-for="cat in opcionesCategoria"
                  :key="cat.id"
                  type="button"
                  class="sidebar-cat-btn text-start"
                  :class="{ activo: categoriaActiva === cat.id }"
                  @click="categoriaActiva = cat.id"
                >
                  {{ cat.label }}
                </button>
              </div>
            </div>

            <div class="mb-4">
              <label for="buscar-promo" class="sidebar-titulo d-block">Buscar</label>
              <input
                id="buscar-promo"
                v-model="busquedaPromo"
                type="text"
                class="input-promo w-100"
                placeholder="Nombre o sabor en oferta..."
              />
            </div>

            <div class="mb-4">
              <label for="orden-promo" class="sidebar-titulo d-block">Ordenar por</label>
              <select id="orden-promo" v-model="ordenPromo" class="select-promo w-100">
                <option value="mayor-ahorro">Mayor ahorro</option>
                <option value="precio-asc">Menor precio oferta</option>
                <option value="precio-desc">Mayor precio oferta</option>
              </select>
            </div>

            <div class="mb-3">
              <label class="check-promo">
                <input v-model="soloDescuentoAlto" type="checkbox" />
                <span>Solo 15% OFF o más</span>
              </label>
            </div>

            <button
              v-if="hayFiltrosActivos"
              type="button"
              class="btn btn-outline-dark-diogo w-100 rounded-pill fw-bold btn-sm mt-2"
              @click="limpiarFiltros"
            >
              Limpiar filtros
            </button>
          </div>
        </aside>

        <main class="col-12 col-lg-9">
          <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <span class="promo-muted small fw-semibold">
              {{ promocionesFiltradas.length }}
              {{ promocionesFiltradas.length === 1 ? 'oferta disponible' : 'ofertas disponibles' }}
            </span>
          </div>

          <div v-if="cargando" class="text-center py-5">
            <div class="spinner-border text-warning" role="status"></div>
            <p class="promo-muted mt-2">Cargando promociones...</p>
          </div>

          <div v-else-if="promocionesFiltradas.length === 0" class="text-center py-5 promo-card p-4">
            <p class="promo-muted mb-3">No hay promociones disponibles con este filtro por el momento.</p>
            <button type="button" class="btn btn-orange rounded-pill px-4 py-2 fw-bold btn-sm" @click="limpiarFiltros">
              Ver todas las ofertas
            </button>
          </div>

          <!-- GRID DE TARJETAS DE PROMOCIÓN -->
          <div v-else class="row g-4">
            <div
              v-for="item in promocionesFiltradas"
              :key="item.id"
              class="col-12 col-md-6 col-xl-4"
            >
              <div class="card h-100 shadow-sm rounded-4 overflow-hidden promo-card">
                <div class="position-relative overflow-hidden" style="height: 230px;">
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
                    <p class="promo-muted small mb-3">
                      <strong class="text-orange">Oferta:</strong> {{ item.descripcion }}
                    </p>
                  </div>

                  <div>
                    <div class="d-flex align-items-baseline justify-content-between flex-wrap gap-2 mb-3">
                      <div class="d-flex align-items-baseline gap-2">
                        <span class="fs-4 fw-black text-orange">
                          S/ {{ Number(item.precioActual || 0).toFixed(2) }}
                        </span>
                        <span
                          v-if="Number(item.precioAnterior || 0) > Number(item.precioActual || 0)"
                          class="promo-muted text-decoration-line-through small"
                        >
                          S/ {{ Number(item.precioAnterior).toFixed(2) }}
                        </span>
                      </div>
                      <span v-if="item.ahorro > 0" class="ahorro-badge">
                        Ahorras S/ {{ item.ahorro.toFixed(2) }}
                      </span>
                    </div>

                    <button
                      type="button"
                      @click="agregarAlCarrito(item)"
                      class="btn w-100 fw-bold rounded-pill shadow-sm d-flex align-items-center justify-content-center gap-2 py-2 transition-all"
                      :class="productoAgregadoId === item.id ? 'btn-success' : 'btn-orange'"
                    >
                      <span v-if="productoAgregadoId === item.id">✓ ¡Agregado!</span>
                      <span v-else>Agregar al Carrito</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  </div>
</template>

<style scoped>
.promotions-page {
  background-color: #FBF7F0;
  color: #3D2314;
  min-height: 90vh;
}

.promo-sidebar {
  background-color: #FFFFFF;
  border: 1px solid #EAD9C8;
  border-radius: 20px;
  padding: 20px;
  position: sticky;
  top: 24px;
}

@media (max-width: 991.98px) {
  .promo-sidebar {
    position: static;
  }
}

.sidebar-titulo {
  font-size: 0.92rem;
  font-weight: 800;
  color: #3D2314;
  margin-bottom: 10px;
  padding-bottom: 6px;
  border-bottom: 1px solid #EAD9C8;
}

.sidebar-cat-btn {
  border: 1px solid #EAD9C8;
  background-color: #FFFFFF;
  color: #3D2314;
  font-weight: 700;
  font-size: 0.88rem;
  padding: 9px 14px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.sidebar-cat-btn:hover {
  border-color: #E86314;
  color: #E86314;
}

.sidebar-cat-btn.activo {
  background-color: #E86314;
  border-color: #E86314;
  color: #FFFFFF;
}

.text-dark-diogo { color: #3D2314; }
.promo-muted { color: #6F5647; }
.text-orange { color: #E86314; }
.bg-orange { background-color: #E86314; }

.btn-orange {
  background-color: #E86314;
  color: #FFFFFF;
  border: none;
}

.btn-orange:hover {
  background-color: #D1540D;
  color: #FFFFFF;
}

.btn-outline-dark-diogo {
  border: 1px solid #3D2314;
  color: #3D2314;
  background-color: #FFFFFF;
}

.btn-outline-dark-diogo:hover {
  background-color: #3D2314;
  color: #FFFFFF;
}

.input-promo,
.select-promo {
  background-color: #FBF7F0;
  color: #3D2314;
  border: 1px solid #EAD9C8;
  border-radius: 10px;
  padding: 9px 12px;
  font-size: 0.88rem;
}

.check-promo {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.88rem;
  font-weight: 600;
  color: #3D2314;
  cursor: pointer;
}

.ahorro-badge {
  background-color: #DCFCE7;
  color: #15803D;
  font-size: 0.78rem;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 999px;
}

.fw-black { font-weight: 900; }

.promo-card {
  background-color: #FFFFFF;
  border: 1px solid #EAD9C8 !important;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.promo-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 10px 20px rgba(61, 35, 20, 0.12) !important;
}

.promo-img { transition: transform 0.5s ease; }
.promo-card:hover .promo-img { transform: scale(1.05); }
.transition-all { transition: all 0.3s ease; }
</style>
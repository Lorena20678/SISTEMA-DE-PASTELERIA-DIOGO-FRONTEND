<script setup>
import { ref, computed, onMounted } from 'vue'
import { useCartStore } from '../stores/cart'
import { useProductStore } from '../stores/productStore'

const cartStore = useCartStore()
const productStore = useProductStore()

// Estado para animación/feedback visual temporal por producto
const productoAgregadoId = ref(null)

// Estados de la Subpantalla / Modal
const productoSeleccionado = ref(null)
const mostrarModal = ref(false)

// Estado de filtros visuales (alimentados por los datos cargados)
const buscar = ref('')
const categoriaSeleccionada = ref('Todas')
const precioMaximo = ref(200)
const saborSeleccionado = ref('')

// Productos ocultos temporalmente del catálogo
const PRODUCTOS_OCULTOS = ['torta tres leches', 'torta selva negra']

const normalizarTexto = (str = '') =>
  str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()

const esProductoOculto = (prod) => {
  const nombre = normalizarTexto(prod.nombre || prod.name || '')
  return PRODUCTOS_OCULTOS.includes(nombre)
}

const productosVisiblesBase = computed(() =>
  productStore.products.filter((prod) => !esProductoOculto(prod))
)

const categorias = computed(() => {
  const setCats = new Set(['Todas'])
  productosVisiblesBase.value.forEach((prod) => {
    const cat = prod.categoria || prod.category
    if (cat) setCats.add(cat)
  })
  return Array.from(setCats)
})

const sabores = computed(() => {
  const setSabores = new Set()
  productosVisiblesBase.value.forEach((prod) => {
    const sabor = prod.sabor || prod.flavor
    if (sabor) setSabores.add(sabor)
  })
  return Array.from(setSabores)
})

// Fallback local (SVG en data URI) alineado con la paleta marrón del sistema
const PLACEHOLDER_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
      <rect width="600" height="400" fill="#1a0f08"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#f5ede4" font-family="sans-serif" font-size="34" font-weight="700">Diogo Pastelería</text>
    </svg>`
  )

const resolverImagen = (img) => {
  const limpia = typeof img === 'string' ? img.trim() : ''
  if (!limpia) return PLACEHOLDER_SVG

  if (
    limpia.startsWith('http://') ||
    limpia.startsWith('https://') ||
    limpia.startsWith('/') ||
    limpia.startsWith('data:')
  ) {
    return limpia
  }

  const sinPrefijo = limpia.replace(/^(\.\/|images\/|public\/images\/)/, '')
  return `/images/${sinPrefijo}`
}

const manejarErrorImagen = (event) => {
  const el = event.target
  if (!el || el.dataset.fallbackApplied) return
  el.dataset.fallbackApplied = 'true'
  el.src = PLACEHOLDER_SVG
}

const cargarCatalogo = async () => {
  await productStore.fetchProducts()
}

onMounted(() => {
  cargarCatalogo()
})

const abrirModal = (producto) => {
  productoSeleccionado.value = producto
  mostrarModal.value = true
}

const cerrarModal = () => {
  mostrarModal.value = false
  productoSeleccionado.value = null
}

const agregarAlCarrito = (producto, desdeModal = false) => {
  const nombre = producto.nombre || producto.name
  const itemNormalizado = {
    id: producto.id,
    nombre,
    precioActual: Number(producto.precioActual ?? producto.precio ?? producto.price ?? 0),
    imagen: resolverImagen(producto.imagen || producto.image_url),
    descripcion: producto.descripcion || producto.description,
    requierePreparacion: Boolean(producto.requierePreparacion ?? producto.requiere_preparacion),
    cantidad: 1
  }

  if (cartStore.addToCart) {
    cartStore.addToCart(itemNormalizado)
  } else {
    const itemExistente = cartStore.items.find((i) => i.id === itemNormalizado.id)
    if (itemExistente) {
      itemExistente.cantidad += 1
    } else {
      cartStore.items.push(itemNormalizado)
    }
  }

  if (desdeModal) {
    cerrarModal()
  }

  productoAgregadoId.value = producto.id
  setTimeout(() => {
    productoAgregadoId.value = null
  }, 1200)
}

const productosFiltrados = computed(() => {
  const terminoBusqueda = normalizarTexto(buscar.value)

  return productosVisiblesBase.value.filter((prod) => {
    const nombre = normalizarTexto(prod.nombre || prod.name || '')
    const descripcion = normalizarTexto(prod.descripcion || prod.description || '')
    const coincideBusqueda =
      !terminoBusqueda || nombre.includes(terminoBusqueda) || descripcion.includes(terminoBusqueda)

    const categoria = prod.categoria || prod.category
    const coincideCategoria =
      categoriaSeleccionada.value === 'Todas' || categoria === categoriaSeleccionada.value

    const precio = Number(prod.precioActual ?? prod.precio ?? prod.price ?? 0)
    const coincidePrecio = precio <= Number(precioMaximo.value || 200)

    const sabor = normalizarTexto(prod.sabor || prod.flavor || '')
    const coincideSabor =
      !saborSeleccionado.value || !sabor || sabor === normalizarTexto(saborSeleccionado.value)

    return coincideBusqueda && coincideCategoria && coincidePrecio && coincideSabor
  })
})

const limpiarFiltros = () => {
  buscar.value = ''
  categoriaSeleccionada.value = 'Todas'
  precioMaximo.value = 200
  saborSeleccionado.value = ''
}
</script>

<template>
  <section class="catalogo-section py-4">
    <div class="container-fluid px-lg-5">

      <!-- Encabezado + Buscador -->
      <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <h2 class="catalogo-titulo m-0">Catálogo de productos</h2>

        <form @submit.prevent class="d-flex catalogo-search">
          <input
            type="text"
            v-model="buscar"
            placeholder="Buscar productos..."
            class="form-control"
          />
          <button type="submit" class="btn-filtrar-diogo">Buscar</button>
        </form>
      </div>

      <!-- Aviso si el backend no responde -->
      <div v-if="productStore.error" class="alert alert-danger d-flex justify-content-between align-items-center py-2">
        <span>{{ productStore.error }}</span>
        <button @click="cargarCatalogo" class="btn btn-sm btn-outline-danger ms-3">Reintentar</button>
      </div>

      <div class="row">

        <!-- SIDEBAR FILTROS -->
        <div class="col-lg-3 col-md-4 mb-4">
          <aside class="catalogo-sidebar">

            <h4 class="sidebar-titulo fw-bold mb-3">Categorías</h4>
            <ul class="list-unstyled mb-4">
              <li v-for="cat in categorias" :key="cat">
                <a
                  href="#"
                  @click.prevent="categoriaSeleccionada = cat"
                  class="sidebar-link"
                  :class="{ active: categoriaSeleccionada === cat }"
                >
                  {{ cat }}
                </a>
              </li>
            </ul>

            <h4 class="sidebar-titulo fw-bold mb-3">Precio Máximo</h4>
            <div class="mb-4 px-2">
              <label class="form-label small fw-bold catalogo-muted">Hasta: S/. {{ precioMaximo }}</label>
              <input
                type="range"
                class="form-range"
                min="10"
                max="200"
                step="5"
                v-model.number="precioMaximo"
              />
            </div>

            <template v-if="sabores.length > 0">
              <h4 class="sidebar-titulo fw-bold mb-3">Sabores</h4>
              <div class="mb-3 px-2">
                <div v-for="sabor in sabores" :key="sabor" class="form-check mb-1">
                  <input
                    class="form-check-input"
                    type="radio"
                    name="sabor"
                    :id="`sabor_${sabor}`"
                    :value="sabor"
                    v-model="saborSeleccionado"
                  />
                  <label class="form-check-label small" :for="`sabor_${sabor}`">
                    {{ sabor }}
                  </label>
                </div>
              </div>
            </template>

            <button
              v-if="buscar || categoriaSeleccionada !== 'Todas' || precioMaximo < 200 || saborSeleccionado"
              @click="limpiarFiltros"
              class="btn btn-sm btn-outline-secondary w-100 mt-2"
            >
              Limpiar Filtros
            </button>

          </aside>
        </div>

        <!-- GRID DE PRODUCTOS -->
        <div class="col-lg-9 col-md-8">

          <div v-if="productStore.loading" class="text-center py-5">
            <div class="spinner-border text-warning" role="status"></div>
            <p class="catalogo-muted mt-2">Cargando catálogo Diogo...</p>
          </div>

          <div v-else class="row row-cols-1 row-cols-sm-2 row-cols-md-3 g-4">

            <div v-for="prod in productosFiltrados" :key="prod.id" class="col">
              <div class="producto-card-diogo">
                <img
                  :src="resolverImagen(prod.imagen || prod.image_url)"
                  :alt="prod.nombre || prod.name"
                  @error="manejarErrorImagen"
                />
                <h3>{{ prod.nombre || prod.name }}</h3>
                <p>{{ prod.descripcion || prod.description }}</p>
                <div class="precio-diogo">
                  S/. {{ Number(prod.precioActual ?? prod.precio ?? prod.price ?? 0).toFixed(2) }}
                </div>

                <div class="acciones-catalogo">
                  <button @click="abrirModal(prod)" class="btn-ver-diogo">
                    Ver más
                  </button>

                  <button
                    @click="agregarAlCarrito(prod)"
                    class="btn-agregar-diogo"
                    :class="{ 'btn-exito': productoAgregadoId === prod.id }"
                  >
                    <span v-if="productoAgregadoId === prod.id">✓ ¡Agregado!</span>
                    <span v-else>Agregar</span>
                  </button>
                </div>
              </div>
            </div>

            <div v-if="productosFiltrados.length === 0 && !productStore.error" class="col-12 text-center py-5">
              <p class="fs-5 catalogo-muted">No hay productos registrados o que coincidan con estos filtros.</p>
              <button @click="limpiarFiltros" class="btn-filtrar-diogo border-0 d-inline-block rounded-3">
                Restablecer filtros
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>

    <!-- MODAL DETALLE DE PRODUCTO -->
    <div v-if="mostrarModal" class="modal-backdrop-custom" @click.self="cerrarModal">
      <div class="modal-card-custom animate-pop">
        <button @click="cerrarModal" class="btn-cerrar-modal" aria-label="Cerrar">&times;</button>

        <div class="row align-items-center g-4" v-if="productoSeleccionado">
          <div class="col-md-6 text-center">
            <img
              :src="resolverImagen(productoSeleccionado.imagen || productoSeleccionado.image_url)"
              class="img-fluid rounded-3 shadow-sm object-fit-cover modal-img"
              :alt="productoSeleccionado.nombre || productoSeleccionado.name"
              @error="manejarErrorImagen"
            >
          </div>
          <div class="col-md-6 d-flex flex-column justify-content-between">
            <div>
              <span class="badge badge-categoria mb-2">
                {{ productoSeleccionado.categoria || productoSeleccionado.category || 'Pastelería' }}
              </span>
              <h3 class="modal-titulo mb-2">{{ productoSeleccionado.nombre || productoSeleccionado.name }}</h3>
              <p class="modal-descripcion mb-3">
                {{ productoSeleccionado.descripcion || productoSeleccionado.description }}
              </p>
              <div class="modal-precio mb-4">
                S/. {{ Number(productoSeleccionado.precioActual ?? productoSeleccionado.precio ?? productoSeleccionado.price ?? 0).toFixed(2) }}
              </div>
            </div>

            <button
              @click="agregarAlCarrito(productoSeleccionado, true)"
              class="btn-agregar-diogo w-100 py-3 fs-6"
              :class="{ 'btn-exito': productoAgregadoId === productoSeleccionado.id }"
            >
              <span v-if="productoAgregadoId === productoSeleccionado.id">✓ ¡Agregado!</span>
              <span v-else>Agregar al Carrito</span>
            </button>
          </div>
        </div>
      </div>
    </div>

  </section>
</template>

<style scoped>
.catalogo-section {
  background-color: #FBF7F0;
  color: #2D1500;
  min-height: 80vh;
}

.catalogo-titulo {
  color: #2D1500;
  font-weight: 700;
}

.catalogo-muted {
  color: #666666 !important;
}

.catalogo-search input {
  background-color: #FFFFFF;
  color: #2D1500;
  border: 1px solid #EFEAE1;
  border-radius: 8px 0 0 8px;
  padding: 8px 16px;
  outline: none;
}

.catalogo-search input::placeholder {
  color: #666666;
}

.btn-filtrar-diogo {
  background-color: #E56A00;
  color: #ffffff;
  border: none;
  padding: 8px 18px;
  border-radius: 0 8px 8px 0;
  font-weight: 600;
  transition: background 0.2s;
}

.btn-filtrar-diogo:hover {
  background-color: #c95c00;
  color: #ffffff;
}

.catalogo-sidebar {
  background-color: #FFFFFF;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #EFEAE1;
}

.sidebar-titulo {
  color: #2D1500;
  font-size: 1.1rem;
  border-bottom: 2px solid #EFEAE1;
  padding-bottom: 8px;
}

.sidebar-link {
  color: #666666;
  font-size: 0.95rem;
  display: block;
  padding: 6px 10px;
  border-radius: 6px;
  text-decoration: none;
  transition: all 0.2s;
}

.sidebar-link:hover,
.sidebar-link.active {
  background-color: rgba(229, 106, 0, 0.16);
  color: #E56A00;
  font-weight: 600;
}

.producto-card-diogo {
  background-color: #FFFFFF;
  border-radius: 14px;
  padding: 15px;
  border: 1px solid #EFEAE1;
  transition: transform 0.2s, box-shadow 0.2s;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.producto-card-diogo:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(45, 21, 0, 0.12);
}

.producto-card-diogo img {
  width: 100%;
  height: 180px;
  object-fit: cover;
  border-radius: 10px;
  margin-bottom: 12px;
}

.producto-card-diogo h3 {
  font-size: 1.05rem;
  font-weight: 700;
  color: #2D1500;
  margin-bottom: 6px;
}

.producto-card-diogo p {
  font-size: 0.85rem;
  color: #666666;
  flex-grow: 1;
  margin-bottom: 12px;
}

.precio-diogo {
  font-size: 1.15rem;
  font-weight: 700;
  color: #E56A00;
  margin-bottom: 12px;
}

.acciones-catalogo {
  display: flex;
  gap: 8px;
}

.btn-agregar-diogo {
  background-color: #E56A00;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  padding: 9px 0;
  font-weight: 600;
  width: 100%;
  transition: all 0.3s ease;
  font-size: 0.9rem;
  cursor: pointer;
}

.btn-agregar-diogo:hover {
  background-color: #c95c00;
  color: #ffffff;
}

.btn-exito {
  background-color: #28a745 !important;
  color: #ffffff !important;
  transform: scale(1.02);
}

.btn-ver-diogo {
  background-color: #2D1500;
  color: #ffffff;
  border: 1px solid #2D1500;
  border-radius: 8px;
  padding: 9px 0;
  font-weight: 600;
  width: 100%;
  text-align: center;
  transition: background 0.2s;
  font-size: 0.9rem;
  cursor: pointer;
}

.btn-ver-diogo:hover {
  background-color: #4a2402;
  color: #ffffff;
}

.modal-backdrop-custom {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(15, 8, 4, 0.78);
  z-index: 1050;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(4px);
}

.modal-card-custom {
  background-color: #FFFFFF;
  color: #2D1500;
  border: 1px solid #EFEAE1;
  border-radius: 16px;
  padding: 28px;
  max-width: 650px;
  width: 90%;
  position: relative;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35);
}

.btn-cerrar-modal {
  position: absolute;
  top: 12px;
  right: 16px;
  background: #2D1500;
  border: 1px solid #2D1500;
  border-radius: 8px;
  font-size: 1.5rem;
  color: #ffffff;
  cursor: pointer;
  line-height: 1;
  padding: 2px 10px;
}

.modal-img {
  max-height: 250px;
  width: 100%;
  border-radius: 12px;
}

.badge-categoria {
  background-color: rgba(229, 106, 0, 0.18);
  color: #E56A00;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 20px;
}

.modal-titulo {
  color: #2D1500;
  font-weight: 700;
  font-size: 1.5rem;
}

.modal-descripcion {
  color: #666666;
  font-size: 0.95rem;
}

.modal-precio {
  font-size: 1.6rem;
  font-weight: 700;
  color: #E56A00;
}

.animate-pop {
  animation: popIn 0.25s ease-out;
}

@keyframes popIn {
  from {
    transform: scale(0.85);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
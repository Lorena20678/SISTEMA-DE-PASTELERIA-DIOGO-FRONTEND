<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import api from '@/services/api'

const router = useRouter()
const cartStore = useCartStore()

// Estados de la vista
const productos = ref([])
const cargando = ref(true)

// Estado para animación/feedback visual temporal por producto (Guarda el ID del producto recién agregado)
const productoAgregadoId = ref(null)

// Estados de la Subpantalla / Modal
const productoSeleccionado = ref(null)
const mostrarModal = ref(false)

// Filtros Reactivos
const buscar = ref('')
const categoriaSeleccionada = ref('Todas')
const precioMaximo = ref(150)
const saborSeleccionado = ref('')

// Opciones fijas del Sidebar
const categorias = ['Todas', 'Tortas', 'Cupcakes', 'Postres', 'Galletas']
const sabores = ['Chocolate', 'Fresa', 'Lúcuma', 'Caramelo', 'Vainilla']

// Cargar productos con tiempo límite de espera (timeout)
onMounted(async () => {
  // Crear un temporizador de seguridad de 3 segundos
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Tiempo de espera agotado')), 3000)
  )

  try {
    // Intenta obtener la API o falla si supera los 3 segundos
    const response = await Promise.race([
      api.get('/products'),
      timeout
    ])
    
    // Si la respuesta es exitosa y trae datos
    if (response && response.data && response.data.length > 0) {
      productos.value = response.data
    } else {
      throw new Error('Sin datos en la API')
    }
  } catch (error) {
    console.warn('API no disponible o tardó demasiado. Cargando datos de respaldo:', error)
    
    // Backup local para que la vista NUNCA se quede colgada
    // Backup local con la lista completa de los 25 productos e imágenes
    productos.value = [
      // 1. Chocolate
      { id: 1, nombre: 'Chocolate Fudge', descripcion: 'Deliciosa torta de chocolate bañada en fudge artesanal.', precioActual: 55.00, categoria: 'Tortas', sabor: 'Chocolate', imagen: 'chocolate_fudge.jpg' },
      { id: 2, nombre: 'Cupcake de Chocolate', descripcion: 'Esponjoso cupcake con cobertura de chocolate.', precioActual: 12.00, categoria: 'Cupcakes', sabor: 'Chocolate', imagen: 'cupcake_chocolate.jpg' },
      { id: 3, nombre: 'Mousse de Chocolate', descripcion: 'Postre frío y cremoso a base de cacao.', precioActual: 22.00, categoria: 'Postres', sabor: 'Chocolate', imagen: 'mousse_chocolate.jpg' },
      { id: 4, nombre: 'Galletas Chocochip', descripcion: 'Paquete de galletas crujientes con chispas de chocolate.', precioActual: 18.00, categoria: 'Galletas', sabor: 'Chocolate', imagen: 'galletas_chocochip.jpg' },
      { id: 5, nombre: 'Brownie Meloso', descripcion: 'Clásico brownie fudgy con nueces picadas.', precioActual: 15.00, categoria: 'Postres', sabor: 'Chocolate', imagen: 'brownie.jpg' },

      // 2. Fresa
      { id: 6, nombre: 'Torta de Fresa', descripcion: 'Bizcocho relleno de crema y fresas frescas.', precioActual: 50.00, categoria: 'Tortas', sabor: 'Fresa', imagen: 'torta_fresa.jpg' },
      { id: 7, nombre: 'Cupcake de Fresa', descripcion: 'Cupcake decorado con frosting suave de fresa.', precioActual: 12.00, categoria: 'Cupcakes', sabor: 'Fresa', imagen: 'cupcake_fresa.jpg' },
      { id: 8, nombre: 'Cheesecake de Fresa', descripcion: 'Base crocante con crema de queso y mermelada de fresa.', precioActual: 38.00, categoria: 'Postres', sabor: 'Fresa', imagen: 'cheesecake_fresa.jpg' },
      { id: 9, nombre: 'Galletas de Fresa', descripcion: 'Galletas rellenas de crema artesanal de fresa.', precioActual: 16.00, categoria: 'Galletas', sabor: 'Fresa', imagen: 'galletas_fresa.jpg' },
      { id: 10, nombre: 'Tartaleta de Fresa', descripcion: 'Masa sablee rellena de crema pastelera y fresas.', precioActual: 25.00, categoria: 'Postres', sabor: 'Fresa', imagen: 'tartaleta_fresa.jpg' },

      // 3. Lúcuma
      { id: 11, nombre: 'Torta de Lúcuma', descripcion: 'Exquisita torta con manjar y pulpa de lúcuma.', precioActual: 60.00, categoria: 'Tortas', sabor: 'Lúcuma', imagen: 'torta_lucuma.jpg' },
      { id: 12, nombre: 'Cupcake de Lúcuma', descripcion: 'Cupcake con crema batida de lúcuma.', precioActual: 14.00, categoria: 'Cupcakes', sabor: 'Lúcuma', imagen: 'cupcake_lucuma.jpg' },
      { id: 13, nombre: 'Mousse de Lúcuma', descripcion: 'Suave mousse elaborado con lúcuma natural.', precioActual: 24.00, categoria: 'Postres', sabor: 'Lúcuma', imagen: 'mousse_lucuma.jpg' },
      { id: 14, nombre: 'Galletas de Lúcuma', descripcion: 'Galletas crocantes sabor a lúcuma.', precioActual: 18.00, categoria: 'Galletas', sabor: 'Lúcuma', imagen: 'galletas_lucuma.jpg' },
      { id: 15, nombre: 'Pionono de Lúcuma', descripcion: 'Bizcochuelo enrollado con manjar blanco y lúcuma.', precioActual: 28.00, categoria: 'Postres', sabor: 'Lúcuma', imagen: 'pionono_lucuma.jpg' },
      // 4. Caramelo
      { id: 16, nombre: 'Torta de Caramelo', descripcion: 'Torta bañada en caramelo salado y frutos secos.', precioActual: 58.00, categoria: 'Tortas', sabor: 'Caramelo', imagen: 'torta_caramelo.jpg' },
      { id: 17, nombre: 'Cupcake de Caramelo', descripcion: 'Cupcake relleno de fudge de caramelo.', precioActual: 13.00, categoria: 'Cupcakes', sabor: 'Caramelo', imagen: 'cupcake_caramelo.jpg' },
      { id: 18, nombre: 'Flan de Caramelo', descripcion: 'Tradicional flan casero con caramelo derretido.', precioActual: 20.00, categoria: 'Postres', sabor: 'Caramelo', imagen: 'flan_caramelo.jpg' },
      { id: 19, nombre: 'Galletas de Caramelo', descripcion: 'Galletas horneadas con toffee y caramelo.', precioActual: 17.00, categoria: 'Galletas', sabor: 'Caramelo', imagen: 'galletas_caramelo.jpg' },
      { id: 20, nombre: 'Volcán de Caramelo', descripcion: 'Bizcocho tibio con centro líquido de caramelo.', precioActual: 26.00, categoria: 'Postres', sabor: 'Caramelo', imagen: 'volcan_caramelo.jpg' },

      // 5. Vainilla
      { id: 21, nombre: 'Torta de Vainilla', descripcion: 'Clásica torta suave perfumada con vainilla natural.', precioActual: 45.00, categoria: 'Tortas', sabor: 'Vainilla', imagen: 'torta_vainilla.jpg' },
      { id: 22, nombre: 'Cupcake de Vainilla', descripcion: 'Cupcake tradicional con buttercream de vainilla.', precioActual: 10.00, categoria: 'Cupcakes', sabor: 'Vainilla', imagen: 'cupcake_vainilla.jpg' },
      { id: 23, nombre: 'Crème Brûlée', descripcion: 'Postre francés de crema con capa de azúcar caramelizada.', precioActual: 30.00, categoria: 'Postres', sabor: 'Vainilla', imagen: 'creme_brulee.jpg' },
      { id: 24, nombre: 'Galletas de Vainilla', descripcion: 'Galletas caseras clásicas sabor a vainilla.', precioActual: 15.00, categoria: 'Galletas', sabor: 'Vainilla', imagen: 'galletas_vainilla.jpg' },
      { id: 25, nombre: 'Pudín de Vainilla', descripcion: 'Cremoso pudín casero con toque de canela.', precioActual: 18.00, categoria: 'Postres', sabor: 'Vainilla', imagen: 'puddin_vainilla.jpg' }
    ]
  } finally {
    // Garantiza que la pantalla de carga desaparezca SIEMPRE
    cargando.value = false
  }
})

// Abrir y Cerrar Modal
const abrirModal = (producto) => {
  productoSeleccionado.value = producto
  mostrarModal.value = true
}

const cerrarModal = () => {
  mostrarModal.value = false
  productoSeleccionado.value = null
}

/**
 * Agregar al Carrito PERMANECIENDO EN LA PÁGINA
 */
const agregarAlCarrito = (producto, desdeModal = false) => {
  const itemNormalizado = {
    id: producto.id,
    nombre: producto.nombre || producto.name,
    precioActual: Number(producto.precioActual || producto.precio || producto.price),
    imagen: producto.imagen || producto.image_url,
    descripcion: producto.descripcion || producto.description,
    cantidad: 1
  }

  // Guardar en la tienda Pinia
  if (cartStore.addToCart) {
    cartStore.addToCart(itemNormalizado)
  } else {
    const itemExistente = cartStore.items.find(i => i.id === itemNormalizado.id)
    if (itemExistente) {
      itemExistente.cantidad += 1
    } else {
      cartStore.items.push(itemNormalizado)
    }
  }

  // Si proviene del modal, se cierra la ventana emergente
  if (desdeModal) {
    cerrarModal()
  }

  // Feedback visual dinámico de 1.2s en el botón
  productoAgregadoId.value = producto.id
  setTimeout(() => {
    productoAgregadoId.value = null
  }, 1200)
}

// Filtrado de productos en tiempo real (Buscador + Categoría + Precio + Sabor)
const productosFiltrados = computed(() => {
  const terminoBusqueda = buscar.value.trim().toLowerCase()

  return productos.value.filter(prod => {
    // 1. Coincidencia en el buscador (Nombre o Descripción)
    const nombre = (prod.nombre || prod.name || '').toLowerCase()
    const descripcion = (prod.descripcion || prod.description || '').toLowerCase()
    const coincideBusqueda = !terminoBusqueda || nombre.includes(terminoBusqueda) || descripcion.includes(terminoBusqueda)

    // 2. Coincidencia de Categoría
    const categoria = prod.categoria || prod.category
    const coincideCategoria = categoriaSeleccionada.value === 'Todas' || categoria === categoriaSeleccionada.value

    // 3. Coincidencia de Precio
    const precio = Number(prod.precioActual || prod.precio || prod.price)
    const coincidePrecio = precio <= precioMaximo.value

    // 4. Coincidencia de Sabor
    const sabor = (prod.sabor || prod.flavor || '').toLowerCase()
    const coincideSabor = !saborSeleccionado.value || sabor === saborSeleccionado.value.toLowerCase()

    return coincideBusqueda && coincideCategoria && coincidePrecio && coincideSabor
  })
})

// Resetear Filtros
const limpiarFiltros = () => {
  buscar.value = ''
  categoriaSeleccionada.value = 'Todas'
  precioMaximo.value = 150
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

      <div class="row">

        <!-- ── SIDEBAR FILTROS ── -->
        <div class="col-lg-3 col-md-4 mb-4">
          <aside class="catalogo-sidebar">
            
            <!-- 1. CATEGORÍAS -->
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

            <!-- 2. RANGO DE PRECIO -->
            <h4 class="sidebar-titulo fw-bold mb-3">Precio Máximo</h4>
            <div class="mb-4 px-2">
              <label class="form-label small fw-bold text-muted">Hasta: S/. {{ precioMaximo }}</label>
              <input 
                type="range" 
                class="form-range" 
                min="20" 
                max="200" 
                step="10" 
                v-model.number="precioMaximo"
              />
            </div>

            <!-- 3. SABORES -->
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

            <!-- Botón Limpiar Filtros -->
            <button 
              v-if="buscar || categoriaSeleccionada !== 'Todas' || precioMaximo < 150 || saborSeleccionado" 
              @click="limpiarFiltros" 
              class="btn btn-sm btn-outline-dark w-100 mt-2"
            >
              Limpiar Filtros
            </button>

          </aside>
        </div>

        <!-- ── GRID DE PRODUCTOS ── -->
        <div class="col-lg-9 col-md-8">

          <!-- Spinner mientras carga -->
          <div v-if="cargando" class="text-center py-5">
            <div class="spinner-border text-warning" role="status"></div>
            <p class="text-muted mt-2">Cargando catálogo Diogo...</p>
          </div>

          <!-- Grid de Productos -->
          <div v-else class="row row-cols-1 row-cols-sm-2 row-cols-md-3 g-4">
            
            <div v-for="prod in productosFiltrados" :key="prod.id" class="col">
              <div class="producto-card-diogo">
                <img 
                  :src="prod.imagen ? `/images/${prod.imagen}` : (prod.image_url || 'https://via.placeholder.com/300x200/FBF7F0/2D1500?text=Diogo+Pasteleria')" 
                  :alt="prod.nombre || prod.name"
                />
                <h3>{{ prod.nombre || prod.name }}</h3>
                <p>{{ prod.descripcion || prod.description }}</p>
                <div class="precio-diogo">S/. {{ Number(prod.precioActual || prod.precio || prod.price).toFixed(2) }}</div>

                <!-- Botones de Acción -->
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

            <!-- Estado sin resultados -->
            <div v-if="productosFiltrados.length === 0" class="col-12 text-center py-5">
              <p class="fs-5 text-muted">No se encontraron productos con estos filtros.</p>
              <button @click="limpiarFiltros" class="btn-filtrar-diogo border-0 d-inline-block rounded-3">
                Ver todos
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>

    <!-- ── SUBPANTALLA / MODAL DETALLE DE PRODUCTO ── -->
    <div v-if="mostrarModal" class="modal-backdrop-custom" @click.self="cerrarModal">
      <div class="modal-card-custom animate-pop">
        <button @click="cerrarModal" class="btn-cerrar-modal" aria-label="Cerrar">&times;</button>
        
        <div class="row align-items-center g-4" v-if="productoSeleccionado">
          <div class="col-md-6 text-center">
            <img 
              :src="productoSeleccionado.imagen ? `/images/${productoSeleccionado.imagen}` : (productoSeleccionado.image_url || 'https://via.placeholder.com/300x200')" 
              class="img-fluid rounded-3 shadow-sm object-fit-cover modal-img" 
              :alt="productoSeleccionado.nombre || productoSeleccionado.name"
            >
          </div>
          <div class="col-md-6 d-flex flex-column justify-content-between">
            <div>
              <span class="badge badge-categoria mb-2">{{ productoSeleccionado.categoria || productoSeleccionado.category || 'Pastelería' }}</span>
              <h3 class="modal-titulo mb-2">{{ productoSeleccionado.nombre || productoSeleccionado.name }}</h3>
              <p class="modal-descripcion mb-3">{{ productoSeleccionado.descripcion || productoSeleccionado.description }}</p>
              <div class="modal-precio mb-4">S/. {{ Number(productoSeleccionado.precioActual || productoSeleccionado.precio || productoSeleccionado.price).toFixed(2) }}</div>
            </div>
            
            <button 
              @click="agregarAlCarrito(productoSeleccionado, true)" 
              class="btn-agregar-diogo w-100 py-3 fs-6"
              :class="{ 'btn-exito': productoAgregadoId === productoSeleccionado.id }"
            >
              <span v-if="productoAgregadoId === productoSeleccionado.id">✓ ¡Agregado!</span>
              <span v-else>🛒 Agregar al Carrito</span>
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
  min-height: 80vh;
}

.catalogo-titulo {
  color: #2D1500;
  font-weight: 700;
}

/* Buscador */
.catalogo-search input {
  border: 1px solid #E0D9D0;
  border-radius: 8px 0 0 8px;
  padding: 8px 16px;
  outline: none;
}

.btn-filtrar-diogo {
  background-color: #E56A00;
  color: #FFFFFF;
  border: none;
  padding: 8px 18px;
  border-radius: 0 8px 8px 0;
  font-weight: 600;
  transition: background 0.2s;
}

.btn-filtrar-diogo:hover {
  background-color: #c95c00;
  color: #FFFFFF;
}

/* Sidebar */
.catalogo-sidebar {
  background-color: #FFFFFF;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #EFEAE1;
}

.sidebar-titulo {
  color: #2D1500;
  font-size: 1.1rem;
  border-bottom: 2px solid #FBF7F0;
  padding-bottom: 8px;
}

.sidebar-link {
  color: #555555;
  font-size: 0.95rem;
  display: block;
  padding: 6px 10px;
  border-radius: 6px;
  text-decoration: none;
  transition: all 0.2s;
}

.sidebar-link:hover, .sidebar-link.active {
  background-color: #FBF7F0;
  color: #E56A00;
  font-weight: 600;
}

/* Cards de Productos */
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
  box-shadow: 0 8px 20px rgba(45, 21, 0, 0.08);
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
  color: #2D1500;
  margin-bottom: 12px;
}

/* Acciones y Botones */
.acciones-catalogo {
  display: flex;
  gap: 8px;
}

.btn-agregar-diogo {
  background-color: #E56A00;
  color: #FFFFFF;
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
  color: #FFFFFF;
}

/* Feedback al hacer clic en agregar */
.btn-exito {
  background-color: #28a745 !important;
  color: #FFFFFF !important;
  transform: scale(1.02);
}

.btn-ver-diogo {
  background-color: #2D1500;
  color: #FFFFFF;
  border: none;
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
  color: #FFFFFF;
}

/* ── ESTILOS DEL MODAL / SUBPANTALLA ── */
.modal-backdrop-custom {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(45, 21, 0, 0.6);
  z-index: 1050;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(3px);
}

.modal-card-custom {
  background-color: #FFFFFF;
  border-radius: 16px;
  padding: 28px;
  max-width: 650px;
  width: 90%;
  position: relative;
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.2);
}

.btn-cerrar-modal {
  position: absolute;
  top: 12px;
  right: 16px;
  background: none;
  border: none;
  font-size: 1.8rem;
  color: #2D1500;
  cursor: pointer;
  line-height: 1;
}

.modal-img {
  max-height: 250px;
  width: 100%;
  border-radius: 12px;
}

.badge-categoria {
  background-color: #FBF7F0;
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
  from { transform: scale(0.85); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
</style>
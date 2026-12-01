<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import api from '@/services/api'

const router = useRouter()
const cartStore = useCartStore()

// Estado de productos cargados desde la API REST en Laravel
const productosDestacados = ref([])
const cargando = ref(true)

// Control visual para el botón de agregado (efecto verde temporal)
const productoAgregadoId = ref(null)

// Cargar productos destacados con tiempo límite de seguridad (3 segundos)
onMounted(async () => {
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Tiempo de espera agotado')), 3000)
  )

  try {
    const response = await Promise.race([
      api.get('/products'),
      timeout
    ])

    if (response && response.data && response.data.length > 0) {
      // Tomamos los primeros productos para mostrarlos como destacados
      productosDestacados.value = response.data.slice(0, 4)
    } else {
      throw new Error('Sin datos en la API')
    }
  } catch (error) {
    console.warn('API no disponible en Inicio. Usando respaldo local:', error)
    
    // Backup local para que la vista de inicio NUNCA se quede cargando
    productosDestacados.value = [
      { id: 1, nombre: 'Chocolate Fudge', descripcion: 'Deliciosa torta de chocolate bañada en fudge artesanal.', precioActual: 55.00, imagen: 'chocolate_fudge.jpg' },
      { id: 6, nombre: 'Torta de Fresa', descripcion: 'Bizcocho relleno de crema y fresas frescas.', precioActual: 50.00, imagen: 'torta_fresa.jpg' },
      { id: 11, nombre: 'Torta de Lúcuma', descripcion: 'Exquisita torta con manjar y pulpa de lúcuma.', precioActual: 60.00, imagen: 'torta_lucuma.jpg' },
      { id: 16, nombre: 'Torta de Caramelo', descripcion: 'Torta bañada en caramelo salado y frutos secos.', precioActual: 58.00, imagen: 'torta_caramelo.jpg' }
    ]
  } finally {
    cargando.value = false
  }
})

// Función helper para obtener un valor numérico seguro sin error NaN
const formatearPrecio = (prod) => {
  const monto = prod.precioActual || prod.precio || prod.price || 0
  return Number(monto).toFixed(2)
}

// Acción de Agregar al Carrito sin salir de la página de inicio
const agregarAlPedido = (producto) => {
  const itemNormalizado = {
    id: producto.id,
    nombre: producto.nombre || producto.name,
    precioActual: Number(producto.precioActual || producto.precio || producto.price || 0),
    imagen: producto.imagen || producto.image_url,
    cantidad: 1
  }

  if (cartStore.addToCart) {
    cartStore.addToCart(itemNormalizado)
  } else {
    cartStore.items.push(itemNormalizado)
  }

  // Activa el estado verde temporal en el botón específico
  productoAgregadoId.value = producto.id

  // Regresa el botón a su estado normal después de 1.5 segundos
  setTimeout(() => {
    productoAgregadoId.value = null
  }, 1500)
}
</script>

<template>
  <div class="home-container">

    <!-- HERO / BANNER CON VIDEO FULL-WIDTH -->
    <section class="hero-video-section position-relative d-flex align-items-center justify-content-center text-center text-white overflow-hidden" style="min-height: 80vh;">
      
      <!-- Video de Fondo en Bucle Dinámico -->
      <video 
        autoplay 
        loop 
        muted 
        playsinline 
        poster="https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=1200" 
        class="position-absolute top-50 start-50 translate-middle w-100 h-100 object-fit-cover z-0"
      >
        <!-- 1. Video Local guardado en public/videos/hero.mp4 -->
        <source src="/videos/hero.mp4" type="video/mp4">
        
        <!-- 2. Fallback Externo Garantizado si no existe el archivo local -->
        <source src="https://assets.mixkit.co/videos/preview/mixkit-decorating-a-delicious-chocolate-cake-42828-large.mp4" type="video/mp4">
        
        Tu navegador no soporta el formato de video.
      </video>

      <!-- Overlay Semitransparente Cálido Corporativo -->
      <div class="position-absolute top-0 start-0 w-100 h-100 z-1" style="background: rgba(61, 35, 20, 0.60);"></div>

      <!-- Contenido Principal -->
      <div class="container position-relative z-2 py-5">
        <span class="badge bg-warning text-dark px-3 py-2 rounded-pill fw-bold text-uppercase mb-3 shadow">
          Hechas con amor
        </span>
        
        <h1 class="display-3 fw-black mb-3 text-shadow">
          Endulzamos<br>
          <span class="text-naranja-bright">tus mejores momentos</span>
        </h1>
        
        <p class="lead text-white mx-auto mb-4 fs-5" style="max-width: 600px; color: white !important;">
          Tortas artesanales hechas con ingredientes de calidad e insumos seleccionados.
        </p>
        
        <div class="d-flex justify-content-center gap-3 flex-wrap">
          <router-link to="/disena-tu-torta" class="btn btn-naranja btn-lg px-4 py-3 fw-bold rounded-pill shadow-lg">
            DISEÑA TU TORTA
          </router-link>
          <router-link to="/catalogo" class="btn btn-outline-light btn-lg px-4 py-3 fw-bold rounded-pill shadow">
            VER CATÁLOGO
          </router-link>
        </div>
      </div>
    </section>

    <!-- SECCIÓN DE BENEFICIOS PERSONALIZADOS -->
    <section class="beneficios-section bg-marron-oscuro py-4">
      <div class="container">
        <div style="display: flex; flex-direction: row; justify-content: space-between; align-items: center; width: 100%; flex-wrap: nowrap;" class="text-white text-center">
          
          <!-- 1. Ingredientes de calidad -->
          <div style="flex: 1; padding: 0 10px;" class="d-flex flex-column align-items-center justify-content-center">
            <div class="icon-wrapper mb-2">
              <img src="/A.png" alt="Ingredientes de calidad" class="beneficio-img-custom" />
            </div>
            <p class="fw-bold m-0 small-title">Ingredientes de calidad</p>
          </div>

          <!-- 2. Hechas con amor -->
          <div style="flex: 1; padding: 0 10px;" class="d-flex flex-column align-items-center justify-content-center">
            <div class="icon-wrapper mb-2">
              <img src="/B.png" alt="Hechas con amor" class="beneficio-img-custom" />
            </div>
            <p class="fw-bold m-0 small-title">Hechas con amor</p>
          </div>

          <!-- 3. Entregas a tiempo -->
          <div style="flex: 1; padding: 0 10px;" class="d-flex flex-column align-items-center justify-content-center">
            <div class="icon-wrapper mb-2">
              <img src="/C.png" alt="Entregas a tiempo" class="beneficio-img-custom" />
            </div>
            <p class="fw-bold m-0 small-title">Entregas a tiempo</p>
          </div>

          <!-- 4. 100% Garantizado -->
          <div style="flex: 1; padding: 0 10px;" class="d-flex flex-column align-items-center justify-content-center">
            <div class="icon-wrapper mb-2">
              <img src="/D.png" alt="100% Garantizado" class="beneficio-img-custom" />
            </div>
            <p class="fw-bold m-0 small-title">100% Garantizado</p>
          </div>

          <!-- 5. Pagos seguros -->
          <div style="flex: 1; padding: 0 10px;" class="d-flex flex-column align-items-center justify-content-center">
            <div class="icon-wrapper mb-2">
              <img src="/E.png" alt="Pagos seguros" class="beneficio-img-custom" />
            </div>
            <p class="fw-bold m-0 small-title">Pagos seguros</p>
          </div>

        </div>
      </div>
    </section>

    <!-- 3. PRODUCTOS DESTACADOS -->
    <section class="productos-destacados py-5" style="background-color: #FBF7F0;">
      <div class="container-fluid px-lg-5">

        <div class="d-flex justify-content-between align-items-center mb-4">
          <h2 class="fw-bold m-0 display-6" style="color: #3D2314;">Productos destacados</h2>
          <router-link to="/catalogo" class="fw-bold text-decoration-none" style="color: #E86314;">Ver todos →</router-link>
        </div>

        <!-- Spinner de Carga -->
        <div v-if="cargando" class="text-center py-5">
          <div class="spinner-border text-warning" role="status"></div>
          <p class="text-muted mt-2">Cargando productos de Pastelería Diogo...</p>
        </div>

        <!-- Grilla de Productos -->
        <div v-else class="row g-4">
          <div v-for="prod in productosDestacados" :key="prod.id" class="col-12 col-sm-6 col-md-3">
            <div class="card h-100 border-0 shadow-sm rounded-4 overflow-hidden">
              <div class="position-relative overflow-hidden" style="height: 220px;">
                <img 
                  :src="prod.imagen ? `/images/${prod.imagen}` : 'https://via.placeholder.com/300x200'" 
                  :alt="prod.nombre || prod.name"
                  class="w-100 h-100 object-fit-cover hover-zoom"
                />
              </div>

              <div class="card-body d-flex flex-column justify-content-between p-3">
                <div>
                  <h5 class="fw-bold mb-1" style="color: #3D2314;">{{ prod.nombre || prod.name }}</h5>
                  <p class="text-muted small mb-2 text-truncate">{{ prod.descripcion || prod.description }}</p>
                  <p class="fw-bold fs-5 mb-3" style="color: #E86314;">S/ {{ formatearPrecio(prod) }}</p>
                </div>

                <div class="d-flex gap-2">
                  <button 
                    @click="agregarAlPedido(prod)" 
                    class="btn w-100 rounded-pill btn-sm fw-bold transition-all"
                    :class="productoAgregadoId === prod.id ? 'btn-success' : 'btn-naranja'"
                  >
                    <span v-if="productoAgregadoId === prod.id">✓ ¡Agregado!</span>
                    <span v-else>Agregar</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>

    <!-- 4. SECCIÓN DE PROMOCIONES ESPECIALES -->
    <section class="promos-section py-5 bg-white">
      <div class="container-fluid px-lg-5">
        
        <div class="d-flex align-items-center justify-content-between mb-4">
          <div>
            <span class="text-uppercase fw-bold tracking-wide fs-7" style="color: #E86314;">Oportunidades Dulces</span>
            <h2 class="fw-bold m-0 display-6" style="color: #3D2314;">Promociones Especiales</h2>
          </div>
          <span class="badge bg-danger-subtle text-danger border border-danger-subtle px-3 py-2 rounded-pill fw-semibold">
            🔥 Tiempo Limitado
          </span>
        </div>

        <!-- Grilla de Promociones -->
        <div class="row g-4">
          
          <!-- Promo 1: Tortas Medianas -->
          <div class="col-12 col-md-4">
            <div class="promo-card-modern shadow-sm h-100 border rounded-4 overflow-hidden">
              <div class="promo-img-wrapper position-relative">
                <img src="/images/chocolate_fudge.jpg" alt="Tortas Medianas" @error="$event.target.src='https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&auto=format&fit=crop'">
                <span class="badge-discount" style="background-color: #E86314;">10% OFF</span>
              </div>
              <div class="p-3 d-flex flex-column justify-content-between flex-grow-1">
                <div>
                  <h4 class="fw-bold mb-1" style="color: #3D2314;">Tortas Medianas</h4>
                  <p class="text-muted small mb-3">Lleva el tamaño perfecto para compartir en familia este fin de semana.</p>
                </div>
                <router-link :to="{ path: '/promociones', query: { categoria: 'Tortas Medianas' } }" class="btn btn-naranja rounded-pill w-100 fw-bold">
                  Ver Tortas Medianas en Oferta
                </router-link>
              </div>
            </div>
          </div>

          <!-- Promo 2: Tortas Grandes -->
          <div class="col-12 col-md-4">
            <div class="promo-card-modern shadow-sm h-100 border rounded-4 overflow-hidden">
              <div class="promo-img-wrapper position-relative">
                <img src="/tortas_grandes.jpg" alt="Tortas Grandes" @error="$event.target.src='https://images.unsplash.com/photo-1535141192574-5d4897c13136?w=800&auto=format&fit=crop'">
                <span class="badge-discount bg-danger">15% OFF</span>
              </div>
              <div class="p-3 d-flex flex-column justify-content-between flex-grow-1">
                <div>
                  <h4 class="fw-bold mb-1" style="color: #3D2314;">Tortas Grandes</h4>
                  <p class="text-muted small mb-3">La opción ideal para tus celebraciones, cumpleaños y eventos masivos.</p>
                </div>
                <router-link :to="{ path: '/promociones', query: { categoria: 'Tortas Grandes' } }" class="btn btn-naranja rounded-pill w-100 fw-bold">
                  Ver Tortas Grandes (Eventos)
                </router-link>
              </div>
            </div>
          </div>

          <!-- Promo 3: Cupcakes & Packs -->
          <div class="col-12 col-md-4">
            <div class="promo-card-modern shadow-sm h-100 border rounded-4 overflow-hidden">
              <div class="promo-img-wrapper position-relative">
                <img src="/pack_cupcake.jpg" alt="Packs de Cupcakes" @error="$event.target.src='https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800&auto=format&fit=crop'">
                <span class="badge-discount bg-warning text-dark">2x1 DÚO</span>
              </div>
              <div class="p-3 d-flex flex-column justify-content-between flex-grow-1">
                <div>
                  <h4 class="fw-bold mb-1" style="color: #3D2314;">Packs de Cupcakes</h4>
                  <p class="text-muted small mb-3">Llévate dos cajas de cupcakes artesanales por el precio de una sola.</p>
                </div>
                <router-link :to="{ path: '/promociones', query: { categoria: 'Cupcakes & Packs' } }" class="btn btn-naranja rounded-pill w-100 fw-bold">
                  Ver Packs y Cupcakes
                </router-link>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>

  </div>
</template>

<style scoped>
/* ESTILOS ESPECÍFICOS MANTENIENDO LA PALETA CORPORATIVA */
.text-naranja-bright { color: #FFA048 !important; }
.btn-naranja {
  background-color: #E86314;
  color: #ffffff;
  border: none;
  transition: all 0.3s ease;
}
.btn-naranja:hover {
  background-color: #d2540d;
  color: #ffffff;
  transform: translateY(-2px);
  box-shadow: 0 8px 15px rgba(232, 99, 20, 0.3) !important;
}
.object-fit-cover { object-fit: cover; }
.text-shadow { text-shadow: 0 4px 12px rgba(0,0,0,0.6); }
.fw-black { font-weight: 900; }
.fs-7 { font-size: 0.8rem; }
.tracking-wide { letter-spacing: 1px; }

/* Efecto Hover en Tarjetas */
.hover-zoom {
  transition: transform 0.4s ease;
}
.card:hover .hover-zoom {
  transform: scale(1.06);
}

/* Imagen de Tarjetas Promo */
.promo-img-wrapper {
  height: 280px;
  overflow: hidden;
  background-color: #f8f9fa;
}
.promo-img-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}
.promo-card-modern:hover .promo-img-wrapper img {
  transform: scale(1.06);
}

/* Badge de Descuento Float */
.badge-discount {
  position: absolute;
  top: 15px;
  right: 15px;
  padding: 6px 14px;
  border-radius: 50px;
  font-weight: 800;
  font-size: 0.85rem;
  color: #ffffff;
  box-shadow: 0 4px 10px rgba(0,0,0,0.2);
}

/* --- ESTILOS OPTIMIZADOS PARA LOS ICONOS DE BENEFICIOS --- */
.bg-marron-oscuro {
  background-color: #362016 !important;
}

.icon-wrapper {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}

.beneficio-img-custom {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.small-title {
  font-size: 0.8rem;
  letter-spacing: 0.3px;
  color: #ffffff;
  text-align: center;
}
</style>
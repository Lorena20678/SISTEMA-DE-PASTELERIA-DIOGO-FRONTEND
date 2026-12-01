<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
// 1. IMPORTAR EL STORE DEL CARRITO DESDE PINIA
import { useCartStore } from '../stores/cart'

// 2. INSTANCIAR ROUTE Y STORE
const route = useRoute()
const cartStore = useCartStore()

// Categoria seleccionada para los filtros ('todas', 'mediana', 'grande', 'cupcake')
const categoriaActiva = ref('todas')

// Control visual para el botón de agregado (efecto verde temporal)
const productoAgregadoId = ref(null)

// Función para mapear nombres de categoría recibidos por la URL desde la vista de Inicio
const sincronizarCategoriaDesdeURL = () => {
  const cat = route.query.categoria
  if (!cat) {
    categoriaActiva.value = 'todas'
    return
  }
  
  if (cat.includes('Mediana')) {
    categoriaActiva.value = 'mediana'
  } else if (cat.includes('Grande')) {
    categoriaActiva.value = 'grande'
  } else if (cat.includes('Cupcake') || cat.includes('Packs')) {
    categoriaActiva.value = 'cupcake'
  } else {
    categoriaActiva.value = 'todas'
  }
}

// Sincronizar al cargar la página y cuando cambie la URL
onMounted(() => {
  sincronizarCategoriaDesdeURL()
})

watch(() => route.query.categoria, () => {
  sincronizarCategoriaDesdeURL()
})

// ── CATÁLOGO DE PROMOCIONES (PRODUCTOS DEL CATÁLOGO + PACKS EXCLUSIVOS) ──
const promociones = ref([
  // --- CATEGORÍA: TORTAS MEDIANAS (Incrustadas del Catálogo) ---
  {
    id: 1, // ID coincide con Chocolate Fudge del Catálogo
    nombre: 'Chocolate Fudge (Mediana)',
    descripcion: 'Deliciosa torta de chocolate bañada en fudge artesanal. ¡Nuestra estrella!',
    categoria: 'mediana',
    badge: ' -20% OFF',
    badgeClass: 'bg-danger text-white',
    precioAnterior: 55.00,
    precioActual: 44.00,
    imagen: '/images/chocolate_fudge.jpg',
    fallbackImg: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 6, // ID coincide con Torta de Fresa del Catálogo
    nombre: 'Torta de Fresa (Mediana)',
    descripcion: 'Bizcocho relleno de crema pastelera y fresas frescas seleccionadas.',
    categoria: 'mediana',
    badge: ' -15% OFF',
    badgeClass: 'bg-danger text-white',
    precioAnterior: 50.00,
    precioActual: 42.50,
    imagen: '/images/torta_fresa.jpg',
    fallbackImg: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 11, // ID coincide con Torta de Lúcuma del Catálogo
    nombre: 'Torta de Lúcuma (Mediana)',
    descripcion: 'Exquisita torta con manjar blanco y pulpa de lúcuma 100% natural.',
    categoria: 'mediana',
    badge: ' -15% OFF',
    badgeClass: 'bg-danger text-white',
    precioAnterior: 60.00,
    precioActual: 51.00,
    imagen: '/images/torta_lucuma.jpg',
    fallbackImg: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 16, // ID coincide con Torta de Caramelo del Catálogo
    nombre: 'Torta de Caramelo (Mediana)',
    descripcion: 'Torta bañada en caramelo salado y frutos secos crujientes.',
    categoria: 'mediana',
    badge: '-20% OFF',
    badgeClass: 'bg-danger text-white',
    precioAnterior: 58.00,
    precioActual: 46.40,
    imagen: '/images/torta_caramelo.jpg',
    fallbackImg: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80'
  },

  // --- CATEGORÍA: TORTAS GRANDES (Eventos y Fiestas) ---
  {
    id: 201,
    nombre: 'Torta Grande para Matrimonio',
    descripcion: 'Elegante diseño de varios pisos con acabados finos y detalles florales.',
    categoria: 'grande',
    badge: '-20% OFF',
    badgeClass: 'bg-danger text-white',
    precioAnterior: 250.00,
    precioActual: 200.00,
    imagen: '/images/torta_fresa.jpg',
    fallbackImg: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 202,
    nombre: 'Torta Grande de Cumpleaños Fiesta',
    descripcion: 'Ideal para 30 a 40 personas. Relleno de manjar blanco y durazno.',
    categoria: 'grande',
    badge: '-15% OFF',
    badgeClass: 'bg-danger text-white',
    precioAnterior: 140.00,
    precioActual: 119.00,
    imagen: '/images/chocolate_fudge.jpg',
    fallbackImg: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80'
  },

  // --- CATEGORÍA: CUPCAKES & PACKS (Ofertas Especiales) ---
  {
    id: 301,
    nombre: 'Pack 6 Cupcakes Surtidos 2x1',
    descripcion: 'Lleva 2 packs de 6 unidades con toppings variados de manjar, fudge y vainilla.',
    categoria: 'cupcake',
    badge: '2x1 DÚO',
    badgeClass: 'bg-warning text-dark',
    precioAnterior: 70.00,
    precioActual: 35.00,
    imagen: '/img/productos/cupcake-pack-surtido.jpg',
    fallbackImg: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 302,
    nombre: 'Box 12 Mini Cupcakes Red Velvet',
    descripcion: 'Suaves ponquecitos terciopelo rojo cubiertos con frosting de queso crema.',
    categoria: 'cupcake',
    badge: '-30% OFF',
    badgeClass: 'bg-danger text-white',
    precioAnterior: 50.00,
    precioActual: 35.00,
    imagen: '/img/productos/cupcake-red-velvet.jpg',
    fallbackImg: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80'
  }
])

// Filtrar las promociones según el botón activo
const promocionesFiltradas = computed(() => {
  if (categoriaActiva.value === 'todas') {
    return promociones.value
  }
  return promociones.value.filter(p => p.categoria === categoriaActiva.value)
})

// Función para agregar al carrito con feedback visual
const agregarAlCarrito = (item) => {
  const productoNormalizado = {
    id: item.id,
    nombre: item.nombre,
    precioActual: item.precioActual,
    imagen: item.imagen,
    cantidad: 1
  }

  if (cartStore.addToCart) {
    cartStore.addToCart(productoNormalizado)
  } else if (cartStore.agregarProducto) {
    cartStore.agregarProducto(productoNormalizado)
  } else {
    cartStore.items.push(productoNormalizado)
  }

  // Activa animación de confirmación
  productoAgregadoId.value = item.id
  setTimeout(() => {
    productoAgregadoId.value = null
  }, 1500)
}

// Manejo de error de imagen: si no se encuentra la ruta local, activa la fallbackImg
const handleImgError = (e, fallbackUrl) => {
  if (e.target.src !== fallbackUrl) {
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
          class="btn rounded-pill px-4 fw-bold shadow-sm transition-all"
          :class="categoriaActiva === 'todas' ? 'btn-orange' : 'btn-outline-dark-diogo'"
          @click="categoriaActiva = 'todas'"
        >
          Todas las Ofertas
        </button>
        <button 
          class="btn rounded-pill px-4 fw-bold shadow-sm transition-all"
          :class="categoriaActiva === 'mediana' ? 'btn-orange' : 'btn-outline-dark-diogo'"
          @click="categoriaActiva = 'mediana'"
        >
          Tortas Medianas
        </button>
        <button 
          class="btn rounded-pill px-4 fw-bold shadow-sm transition-all"
          :class="categoriaActiva === 'grande' ? 'btn-orange' : 'btn-outline-dark-diogo'"
          @click="categoriaActiva = 'grande'"
        >
          Tortas Grandes
        </button>
        <button 
          class="btn rounded-pill px-4 fw-bold shadow-sm transition-all"
          :class="categoriaActiva === 'cupcake' ? 'btn-orange' : 'btn-outline-dark-diogo'"
          @click="categoriaActiva = 'cupcake'"
        >
          Cupcakes & Packs
        </button>
      </div>

      <!-- GRID DE TARJETAS DE PROMOCIÓN -->
      <div class="row g-4">
        <div 
          v-for="item in promocionesFiltradas" 
          :key="item.id" 
          class="col-12 col-md-6 col-lg-4"
        >
          <div class="card h-100 border-0 shadow-sm rounded-4 overflow-hidden promo-card">
            
            <!-- CONTENEDOR IMAGEN -->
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

            <!-- CUERPO DE LA TARJETA -->
            <div class="card-body p-4 d-flex flex-column justify-content-between">
              <div>
                <h5 class="fw-bold text-dark-diogo mb-2">{{ item.nombre }}</h5>
                <p class="text-muted small mb-3">{{ item.descripcion }}</p>
              </div>

              <div>
                <!-- PRECIOS -->
                <div class="d-flex align-items-baseline gap-2 mb-3">
                  <span class="fs-4 fw-black text-orange">S/ {{ item.precioActual.toFixed(2) }}</span>
                  <span class="text-muted text-decoration-line-through small">
                    S/ {{ item.precioAnterior.toFixed(2) }}
                  </span>
                </div>

                <!-- BOTÓN AGREGAR AL CARRITO CON INTERACCIÓN VERDE -->
                <button 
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
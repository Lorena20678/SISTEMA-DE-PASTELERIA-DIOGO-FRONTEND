<template>
  <header class="header-diogo shadow-sm sticky-top bg-white">
    <!-- 1. BARRA SUPERIOR (TOPBAR) -->
    <div class="topbar-diogo py-1 px-4 d-flex justify-content-between align-items-center">
      <span class="small text-muted fw-medium">always for you</span>
      <div class="d-flex gap-4 small text-muted fw-medium">
        <a href="https://wa.me/51970234767" target="_blank" class="topbar-link">Contáctanos</a>
        <router-link to="/nosotros" class="topbar-link">Nuestras tiendas</router-link>
      </div>
    </div>

    <!-- 2. NAVBAR PRINCIPAL -->
    <nav class="navbar navbar-expand-lg bg-white py-2 px-4">
      <div class="container-fluid p-0 d-flex justify-content-between align-items-center">
        
        <!-- Logo Corporativo (Izquierda) -->
        <router-link to="/" class="navbar-brand m-0">
          <img 
            src="/logo-diogo.png" 
            alt="Diogo Pastelería Fina" 
            class="logo-diogo-img"
            @error="(e) => e.target.src = 'https://placehold.co/180x60?text=Diogo+Pasteleria'"
          />
        </router-link>

        <!-- Menú Central de Navegación (Escritorio) -->
        <ul class="navbar-nav mx-auto d-none d-lg-flex flex-row gap-4 align-items-center fw-bold list-unstyled m-0">
          <li class="nav-item">
            <router-link to="/" class="nav-link text-uppercase text-dark-diogo" active-class="active-link">
              INICIO
            </router-link>
          </li>
          <li class="nav-item">
            <router-link to="/catalogo" class="nav-link text-uppercase text-dark-diogo" active-class="active-link">
              CATÁLOGO
            </router-link>
          </li>
          <li class="nav-item">
            <router-link to="/disena-tu-torta" class="nav-link text-uppercase text-dark-diogo" active-class="active-link">
              DISEÑA TU TORTA
            </router-link>
          </li>
          <li class="nav-item">
            <router-link to="/promociones" class="nav-link text-uppercase text-dark-diogo" active-class="active-link">
              PROMOCIONES
            </router-link>
          </li>
          <li class="nav-item">
            <router-link to="/nosotros" class="nav-link text-uppercase text-dark-diogo" active-class="active-link">
              NOSOTROS
            </router-link>
          </li>
        </ul>

        <!-- Íconos a la Derecha (Usuario + Carrito + Hamburguesa Móvil) -->
        <div class="d-flex align-items-center gap-3">
          
          <!-- ICONO PERSONITA + SALUDO PERSONALIZADO -->
          <button 
            type="button" 
            @click="irAlPerfil" 
            class="icon-btn-diogo btn border-0 p-0 bg-transparent d-flex align-items-center gap-2 text-decoration-none" 
            title="Mi Cuenta / Perfil"
          >
            <div class="d-flex align-items-center justify-content-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" fill="#3D2314" class="bi bi-person-fill" viewBox="0 0 16 16">
                <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6"/>
              </svg>
            </div>
            <span v-if="nombreUsuario" class="small fw-bold text-marron d-none d-lg-inline">
              Bienvenida {{ nombreUsuario }}
            </span>
          </button>

          <!-- ICONO CARRITO -->
          <router-link 
            to="/carrito" 
            class="icon-btn-diogo btn border-0 p-0 bg-transparent position-relative text-decoration-none d-flex align-items-center justify-content-center" 
            title="Carrito de Compras"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="#3D2314" class="bi bi-cart3" viewBox="0 0 16 16">
              <path d="M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .49.598l-1 5a.5.5 0 0 1-.465.401l-9.397.472L4.415 11H13a.5.5 0 0 1 0 1H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5M3.102 4l.84 4.479 9.144-.459L13.89 4zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4m7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4m-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2m7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2"/>
            </svg>
            
            <span 
              v-if="cantidadTotal > 0" 
              :key="cantidadTotal"
              class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-naranja-diogo pulse-badge"
            >
              {{ cantidadTotal }}
            </span>
          </router-link>

          <!-- BOTÓN HAMBURGUESA (Solo visible en móviles) -->
          <button 
            class="navbar-toggler border-0 shadow-none d-lg-none p-1" 
            type="button" 
            @click="menuAbierto = !menuAbierto"
            aria-label="Toggle navigation"
          >
            <span class="navbar-toggler-icon"></span>
          </button>

        </div>

      </div>
    </nav>

    <!-- MENÚ MÓVIL DESPLEGABLE (Controlado por Vue) -->
    <div v-show="menuAbierto" class="mobile-menu-dropdown bg-white border-bottom shadow-sm px-4 py-3 d-lg-none">
      <ul class="navbar-nav gap-3 fw-bold text-uppercase m-0">
        <li class="nav-item">
          <router-link to="/" class="nav-link text-dark-diogo" @click="menuAbierto = false" active-class="active-link">INICIO</router-link>
        </li>
        <li class="nav-item">
          <router-link to="/catalogo" class="nav-link text-dark-diogo" @click="menuAbierto = false" active-class="active-link">CATÁLOGO</router-link>
        </li>
        <li class="nav-item">
          <router-link to="/disena-tu-torta" class="nav-link text-dark-diogo" @click="menuAbierto = false" active-class="active-link">DISEÑA TU TORTA</router-link>
        </li>
        <li class="nav-item">
          <router-link to="/promociones" class="nav-link text-dark-diogo" @click="menuAbierto = false" active-class="active-link">PROMOCIONES</router-link>
        </li>
        <li class="nav-item">
          <router-link to="/nosotros" class="nav-link text-dark-diogo" @click="menuAbierto = false" active-class="active-link">NOSOTROS</router-link>
        </li>
      </ul>
    </div>
  </header>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'

const router = useRouter()
const cartStore = useCartStore()
const nombreUsuario = ref('')
const menuAbierto = ref(false)

onMounted(() => {
  const token = localStorage.getItem('token') || localStorage.getItem('auth_token')
  if (token) {
    nombreUsuario.value = localStorage.getItem('user_name') || ''
  }
})

const cantidadTotal = computed(() => {
  if (cartStore.totalCount !== undefined) {
    return cartStore.totalCount
  }
  const items = cartStore.items || []
  return items.reduce((total, item) => total + (item.cantidad || item.quantity || 1), 0)
})

const irAlPerfil = () => {
  menuAbierto.value = false
  window.location.assign('/perfil')
}
</script>

<style scoped>
.text-marron {
  color: #3D2314 !important;
}

.header-diogo {
  border-bottom: 1px solid #EFEAE1;
  z-index: 1000;
}

.topbar-diogo {
  background-color: #FBF7F0;
  border-bottom: 1px solid #EFEAE1;
  font-size: 0.88rem;
}

.topbar-link {
  color: #666666;
  text-decoration: none;
  transition: color 0.2s;
}

.topbar-link:hover {
  color: #E86314;
}

.logo-diogo-img {
  height: 60px;
  width: auto;
  object-fit: contain;
}

.text-dark-diogo {
  color: #3D2314 !important;
  font-size: 0.95rem;
  letter-spacing: 0.5px;
}

.bg-naranja-diogo {
  background-color: #E86314 !important;
  font-size: 0.72rem;
  padding: 0.35em 0.6em;
  border: 2px solid #FFFFFF;
}

.pulse-badge {
  animation: popBadge 0.35s ease-out;
}

@keyframes popBadge {
  0% { transform: translate(-50%, -50%) scale(0.5); }
  50% { transform: translate(-50%, -50%) scale(1.35); }
  100% { transform: translate(-50%, -50%) scale(1); }
}

.nav-link {
  transition: color 0.2s;
}

.nav-link:hover, .active-link {
  color: #E86314 !important;
}

.icon-btn-diogo {
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  transition: transform 0.2s;
  cursor: pointer;
}

.icon-btn-diogo:hover {
  transform: scale(1.05);
}

.navbar-toggler:focus {
  box-shadow: none;
}

.mobile-menu-dropdown {
  animation: fadeInDown 0.25s ease-in-out;
}

@keyframes fadeInDown {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
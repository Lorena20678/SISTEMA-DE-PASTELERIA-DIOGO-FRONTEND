<template>
  <header class="header-diogo shadow-sm sticky-top bg-white">
    <!-- 1. BARRA SUPERIOR (TOPBAR) -->
    <div class="topbar-diogo py-1 px-4 d-flex justify-content-between align-items-center">
      <div class="d-flex align-items-center gap-2">
        <button
          type="button"
          class="btn-foco-tema"
          :class="{ 'encendido': temaPrendido }"
          :title="temaPrendido ? 'Tema oscuro prendido (clic para apagar)' : 'Tema oscuro apagado (clic para prender)'"
          :aria-label="temaPrendido ? 'Apagar tema oscuro' : 'Prender tema oscuro'"
          @click="toggleTema"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M9 18h6" />
            <path d="M10 22h4" />
            <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
          </svg>
        </button>
        <span class="small text-muted fw-medium">always for you</span>
      </div>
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
              <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" fill="currentColor" class="bi bi-person-fill icono-tema-svg" viewBox="0 0 16 16">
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
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-cart3 icono-tema-svg" viewBox="0 0 16 16">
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
const temaPrendido = ref(false)

const aplicarTemaBody = (encendido) => {
  if (typeof document === 'undefined') return
  document.body.classList.toggle('tema-oscuro-global', encendido)
  document.documentElement.dataset.tema = encendido ? 'oscuro' : 'claro'
  try {
    localStorage.setItem('tema_oscuro_activo', encendido ? '1' : '0')
  } catch {
    // Ignorar si el almacenamiento está restringido
  }
}

const toggleTema = () => {
  temaPrendido.value = !temaPrendido.value
  aplicarTemaBody(temaPrendido.value)
}

onMounted(() => {
  try {
    const token = localStorage.getItem('token') || localStorage.getItem('auth_token')
    nombreUsuario.value = token ? (localStorage.getItem('user_name') || '') : ''
  } catch {
    nombreUsuario.value = ''
  }

  let guardado = false
  try {
    guardado = localStorage.getItem('tema_oscuro_activo') === '1'
  } catch {
    guardado = false
  }
  temaPrendido.value = guardado
  aplicarTemaBody(temaPrendido.value)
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
  router.push('/perfil')
}
</script>

<style scoped>
.btn-foco-tema {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 1px solid #d8c3b0;
  background-color: #fff8f0;
  color: #6c584c;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-foco-tema:hover {
  border-color: #f58220;
  color: #f58220;
  transform: scale(1.06);
}

.btn-foco-tema.encendido {
  background-color: #ffbe2e;
  border-color: #e59a00;
  color: #2b180a;
  box-shadow: 0 0 10px rgba(255, 190, 46, 0.75);
}

.icono-tema-svg {
  color: #3D2314;
}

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

<style>
/* === TEMA OSCURO GLOBAL CORREGIDO === */
body.tema-oscuro-global {
  background-color: #140f0c !important;
  color: #ffffff !important;
}

body.tema-oscuro-global #app,
body.tema-oscuro-global main,
body.tema-oscuro-global section,
body.tema-oscuro-global .promotions-page,
body.tema-oscuro-global .catalogo-section,
body.tema-oscuro-global .home-container,
body.tema-oscuro-global .bg-light-diogo,
body.tema-oscuro-global .bg-crema-suave {
  background-color: #140f0c !important;
  color: #ffffff !important;
}

/* Mantener portada/video y franja de beneficios limpias sin tapar video */
body.tema-oscuro-global .hero-video-section,
body.tema-oscuro-global .hero-video-section .container,
body.tema-oscuro-global .hero-video-section .container-fluid,
body.tema-oscuro-global .hero-section,
body.tema-oscuro-global .hero-banner,
body.tema-oscuro-global .portada-hero,
body.tema-oscuro-global .video-hero,
body.tema-oscuro-global .hero-overlay,
body.tema-oscuro-global .banner-overlay {
  background-color: transparent !important;
}

body.tema-oscuro-global .beneficios-section,
body.tema-oscuro-global .beneficios-section .container,
body.tema-oscuro-global .beneficios-section .container-fluid {
  background-color: #362016 !important;
  color: #ffffff !important;
}

body.tema-oscuro-global .icono-tema-svg {
  color: #ffffff !important;
}

body.tema-oscuro-global .header-diogo,
body.tema-oscuro-global nav.navbar,
body.tema-oscuro-global .mobile-menu-dropdown {
  background-color: #1f1611 !important;
  color: #ffffff !important;
  border-color: #3d2c21 !important;
}

body.tema-oscuro-global .topbar-diogo {
  background-color: #17100c !important;
  border-color: #3d2c21 !important;
}

body.tema-oscuro-global .navbar-toggler-icon {
  filter: invert(1) brightness(1.8);
}

/* === PROMOCIONES: SIDEBAR, TARJETAS, CONTROLES Y BADGES === */
body.tema-oscuro-global .promotions-page .promo-sidebar,
body.tema-oscuro-global .promotions-page .promo-card {
  background-color: #1d1009 !important;
  border-color: rgba(245, 237, 228, 0.15) !important;
  color: #f5ede4 !important;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.45) !important;
}

body.tema-oscuro-global .promotions-page .sidebar-titulo {
  color: #f5ede4 !important;
  border-bottom-color: rgba(245, 237, 228, 0.15) !important;
}

body.tema-oscuro-global .promotions-page .sidebar-cat-btn {
  background-color: #26160d !important;
  color: #f5ede4 !important;
  border-color: rgba(245, 237, 228, 0.15) !important;
}

body.tema-oscuro-global .promotions-page .sidebar-cat-btn:hover {
  border-color: #ff7b00 !important;
  color: #ff9436 !important;
}

body.tema-oscuro-global .promotions-page .sidebar-cat-btn.activo {
  background-color: #e86314 !important;
  border-color: #e86314 !important;
  color: #ffffff !important;
}

body.tema-oscuro-global .promotions-page .input-promo,
body.tema-oscuro-global .promotions-page .select-promo {
  background-color: #120a05 !important;
  color: #f5ede4 !important;
  border-color: rgba(245, 237, 228, 0.18) !important;
}

body.tema-oscuro-global .promotions-page .promo-muted {
  color: #cbbba9 !important;
}

body.tema-oscuro-global .promotions-page .ahorro-badge {
  background-color: rgba(22, 163, 74, 0.2) !important;
  color: #4ade80 !important;
}

body.tema-oscuro-global .promotions-page .btn-outline-dark-diogo {
  background-color: #26160d !important;
  color: #f5ede4 !important;
  border-color: rgba(245, 237, 228, 0.22) !important;
}

body.tema-oscuro-global .promotions-page .btn-orange {
  background-color: #e86314 !important;
  color: #ffffff !important;
}

body.tema-oscuro-global .promotions-page .btn-orange:hover {
  background-color: #ff7b00 !important;
  color: #ffffff !important;
}

/* === CATÁLOGO: SIDEBAR, TARJETAS, BUSCADOR Y MODAL === */
body.tema-oscuro-global .catalogo-section .catalogo-sidebar,
body.tema-oscuro-global .catalogo-section .producto-card-diogo,
body.tema-oscuro-global .catalogo-section .modal-card-custom {
  background-color: #1b0f08 !important;
  color: #f5ede4 !important;
  border-color: rgba(245, 237, 228, 0.14) !important;
  box-shadow: 0 20px 45px rgba(0, 0, 0, 0.7) !important;
}

body.tema-oscuro-global .catalogo-section .catalogo-search input {
  background-color: #1b0f08 !important;
  color: #f5ede4 !important;
  border-color: rgba(245, 237, 228, 0.14) !important;
}

body.tema-oscuro-global .catalogo-section .catalogo-search input::placeholder {
  color: #cbbba9 !important;
}

body.tema-oscuro-global .catalogo-section .sidebar-titulo {
  color: #f5ede4 !important;
  border-bottom-color: rgba(245, 237, 228, 0.14) !important;
}

body.tema-oscuro-global .catalogo-section .sidebar-link {
  color: #cbbba9 !important;
}

body.tema-oscuro-global .catalogo-section .sidebar-link:hover,
body.tema-oscuro-global .catalogo-section .sidebar-link.active {
  background-color: rgba(229, 106, 0, 0.2) !important;
  color: #ff9436 !important;
}

body.tema-oscuro-global .catalogo-section .catalogo-muted,
body.tema-oscuro-global .catalogo-section .producto-card-diogo p,
body.tema-oscuro-global .catalogo-section .modal-descripcion {
  color: #cbbba9 !important;
}

body.tema-oscuro-global .catalogo-section .precio-diogo,
body.tema-oscuro-global .catalogo-section .modal-precio {
  color: #ff9436 !important;
}

body.tema-oscuro-global .catalogo-section .btn-ver-diogo,
body.tema-oscuro-global .catalogo-section .btn-cerrar-modal {
  background-color: #2c190e !important;
  color: #f5ede4 !important;
  border-color: rgba(245, 237, 228, 0.14) !important;
}

body.tema-oscuro-global .catalogo-section .btn-ver-diogo:hover {
  background-color: #3d2314 !important;
  color: #ffffff !important;
}

body.tema-oscuro-global .catalogo-section .modal-backdrop-custom {
  background-color: rgba(8, 4, 2, 0.82) !important;
}

body.tema-oscuro-global .catalogo-section .badge-categoria {
  background-color: rgba(229, 106, 0, 0.22) !important;
  color: #ff9436 !important;
}

/* === MODAL DE HISTORIAL DE TORTAS (VARIABLES + COMPONENTES) === */
body.tema-oscuro-global .modal-historial-backdrop {
  --hist-backdrop: rgba(8, 4, 2, 0.84);
  --hist-surface: #160d08;
  --hist-sidebar-bg: linear-gradient(180deg, #21130b 0%, #190e08 100%);
  --hist-topbar-bg: #1e110a;
  --hist-card-bg: #22140c;
  --hist-border: rgba(245, 237, 228, 0.16);
  --hist-border-soft: rgba(245, 237, 228, 0.11);
  --hist-text: #f5ede4;
  --hist-heading: #fff4e8;
  --hist-muted: #cbbba9;
  --hist-accent: #ff7b00;
  --hist-accent-hover: #e56a00;
  --hist-badge-bg: rgba(255, 123, 0, 0.18);
  --hist-btn-bg: #2c190e;
  --hist-btn-border: rgba(245, 237, 228, 0.2);
  --hist-track-bg: #3b2315;
  --hist-cupon-bg: rgba(255, 123, 0, 0.12);
  --hist-cupon-border: rgba(255, 160, 72, 0.55);
  --hist-cupon-unlocked-bg: rgba(245, 158, 11, 0.22);
  --hist-cupon-unlocked-text: #fde68a;
  --hist-pill-bg: #2a180e;
  --hist-pill-text: #ead8c7;
  --hist-img-bg: #2b180e;
  --hist-tag-pisos-bg: rgba(28, 16, 9, 0.92);
  --hist-counter-bg: rgba(245, 158, 11, 0.2);
  --hist-counter-text: #fcd34d;
  --hist-counter-border: rgba(245, 158, 11, 0.45);
  --hist-elegir-bg: rgba(255, 123, 0, 0.16);
  --hist-elegir-border: rgba(255, 123, 0, 0.45);
}

body.tema-oscuro-global .modal-historial-card {
  background: var(--hist-surface, #160d08) !important;
  color: var(--hist-text, #f5ede4) !important;
  border-color: var(--hist-border, rgba(245, 237, 228, 0.16)) !important;
}

body.tema-oscuro-global .historial-sidebar,
body.tema-oscuro-global .historial-main,
body.tema-oscuro-global .historial-main-topbar,
body.tema-oscuro-global .modal-historial-body {
  background: var(--hist-surface, #160d08) !important;
  color: var(--hist-text, #f5ede4) !important;
  border-color: var(--hist-border-soft, rgba(245, 237, 228, 0.11)) !important;
}

body.tema-oscuro-global .historial-sidebar {
  background: var(--hist-sidebar-bg, #21130b) !important;
}

body.tema-oscuro-global .historial-main-topbar {
  background: var(--hist-topbar-bg, #1e110a) !important;
}

body.tema-oscuro-global .carrera-meta-box,
body.tema-oscuro-global .pin-torta-card {
  background: var(--hist-card-bg, #22140c) !important;
  color: var(--hist-text, #f5ede4) !important;
  border-color: var(--hist-border, rgba(245, 237, 228, 0.16)) !important;
}

body.tema-oscuro-global .carrera-linea-base {
  background: var(--hist-track-bg, #3b2315) !important;
}

body.tema-oscuro-global .cupon-meta-card {
  background: var(--hist-cupon-bg, rgba(255, 123, 0, 0.12)) !important;
  border-color: var(--hist-cupon-border, rgba(255, 160, 72, 0.55)) !important;
  color: var(--hist-text, #f5ede4) !important;
}

body.tema-oscuro-global .cupon-meta-card.desbloqueado,
body.tema-oscuro-global .pin-premio-box {
  background: var(--hist-cupon-unlocked-bg, rgba(245, 158, 11, 0.22)) !important;
  color: var(--hist-cupon-unlocked-text, #fde68a) !important;
}

body.tema-oscuro-global .pin-imagen-wrap {
  background: var(--hist-img-bg, #2b180e) !important;
}

body.tema-oscuro-global .pin-badge-pisos {
  background: var(--hist-tag-pisos-bg, rgba(28, 16, 9, 0.92)) !important;
  color: var(--hist-heading, #fff4e8) !important;
}

body.tema-oscuro-global .pin-contador-uso {
  background: var(--hist-counter-bg, rgba(245, 158, 11, 0.2)) !important;
  color: var(--hist-counter-text, #fcd34d) !important;
  border-color: var(--hist-counter-border, rgba(245, 158, 11, 0.45)) !important;
}

body.tema-oscuro-global .btn-pin-elegir {
  background: var(--hist-elegir-bg, rgba(255, 123, 0, 0.16)) !important;
  color: var(--hist-accent, #ff7b00) !important;
  border-color: var(--hist-elegir-border, rgba(255, 123, 0, 0.45)) !important;
}

body.tema-oscuro-global .select-orden-historial {
  background: var(--hist-card-bg, #22140c) !important;
  color: var(--hist-heading, #fff4e8) !important;
  border-color: var(--hist-border, rgba(245, 237, 228, 0.16)) !important;
}

/* Tarjetas, paneles laterales, modales y tablas */
body.tema-oscuro-global .bg-white,
body.tema-oscuro-global .bg-light,
body.tema-oscuro-global .card,
body.tema-oscuro-global .card-body,
body.tema-oscuro-global .card-header,
body.tema-oscuro-global .card-footer,
body.tema-oscuro-global .list-group-item,
body.tema-oscuro-global .modal-content,
body.tema-oscuro-global .modal-header,
body.tema-oscuro-global .modal-body,
body.tema-oscuro-global .modal-footer,
body.tema-oscuro-global .modal-card,
body.tema-oscuro-global .modal-historial-header,
body.tema-oscuro-global .modal-historial-filtros,
body.tema-oscuro-global .carrera-meta-top,
body.tema-oscuro-global .filtros-sidebar,
body.tema-oscuro-global .filtro-card,
body.tema-oscuro-global .sidebar-filtros,
body.tema-oscuro-global .col-lg-3 .card,
body.tema-oscuro-global .col-md-4 .card,
body.tema-oscuro-global .col-lg-3 > div,
body.tema-oscuro-global .col-md-4 > div,
body.tema-oscuro-global .table,
body.tema-oscuro-global .table > :not(caption) > * > * {
  background-color: #211812 !important;
  color: #ffffff !important;
  border-color: #3f2e22 !important;
}

/* Textos claros en toda la aplicación */
body.tema-oscuro-global h1,
body.tema-oscuro-global h2,
body.tema-oscuro-global h3,
body.tema-oscuro-global h4,
body.tema-oscuro-global h5,
body.tema-oscuro-global h6,
body.tema-oscuro-global p,
body.tema-oscuro-global label,
body.tema-oscuro-global .form-check-label,
body.tema-oscuro-global .text-marron,
body.tema-oscuro-global .text-dark,
body.tema-oscuro-global .text-dark-diogo,
body.tema-oscuro-global .text-muted,
body.tema-oscuro-global .topbar-link,
body.tema-oscuro-global .titulo-seccion-diogo,
body.tema-oscuro-global .titulo-producto-diogo,
body.tema-oscuro-global .header-titulo-wrap h1,
body.tema-oscuro-global .header-titulo-wrap h2,
body.tema-oscuro-global .header-titulo-wrap h3,
body.tema-oscuro-global .header-titulo-wrap p,
body.tema-oscuro-global .pin-autor-info strong,
body.tema-oscuro-global .carrera-ganador-texto,
body.tema-oscuro-global .carrera-ayuda-tip,
body.tema-oscuro-global .pin-detalles-sabor,
body.tema-oscuro-global .col-lg-3 h1,
body.tema-oscuro-global .col-lg-3 h2,
body.tema-oscuro-global .col-lg-3 h3,
body.tema-oscuro-global .col-lg-3 h4,
body.tema-oscuro-global .col-lg-3 h5,
body.tema-oscuro-global .col-lg-3 h6,
body.tema-oscuro-global .col-lg-3 p,
body.tema-oscuro-global .col-lg-3 label,
body.tema-oscuro-global .col-lg-3 span,
body.tema-oscuro-global .col-lg-3 a,
body.tema-oscuro-global .col-lg-9 .card h1,
body.tema-oscuro-global .col-lg-9 .card h2,
body.tema-oscuro-global .col-lg-9 .card h3,
body.tema-oscuro-global .col-lg-9 .card h4,
body.tema-oscuro-global .col-lg-9 .card h5,
body.tema-oscuro-global .col-lg-9 .card h6,
body.tema-oscuro-global .col-lg-9 .card p,
body.tema-oscuro-global .col-lg-9 .card label,
body.tema-oscuro-global .col-lg-9 .card span {
  color: #ffffff !important;
}

body.tema-oscuro-global main span:not(.badge),
body.tema-oscuro-global .modal-content span:not(.badge),
body.tema-oscuro-global .modal-historial-card span:not(.badge) {
  color: #fff5eb !important;
}

/* Botones de filtro en Promociones y botón secundario "Ver más" en tarjetas */
body.tema-oscuro-global .promotions-page .btn:not(.btn-orange):not(.active):not(.bg-orange),
body.tema-oscuro-global .btn-filtro-categoria:not(.active):not(.activo),
body.tema-oscuro-global .col-lg-9 .card .btn:not(.btn-naranja):not(.btn-success) {
  background-color: #332419 !important;
  color: #ffffff !important;
  border: 1px solid #6e4f38 !important;
}

/* Mantener el color naranja en acentos, precios y enlaces activos */
body.tema-oscuro-global .text-naranja,
body.tema-oscuro-global .enlace-naranja-diogo,
body.tema-oscuro-global .precio-naranja-diogo,
body.tema-oscuro-global .col-lg-9 .card .fw-bold.fs-5,
body.tema-oscuro-global .col-lg-9 .card .text-naranja,
body.tema-oscuro-global .nav-link:hover,
body.tema-oscuro-global .active-link,
body.tema-oscuro-global .topbar-link:hover,
body.tema-oscuro-global .hover-naranja:hover {
  color: #ff9436 !important;
}

/* Cajas de aviso claras/amarillas */
body.tema-oscuro-global .alert,
body.tema-oscuro-global .alert-warning,
body.tema-oscuro-global .alert-info,
body.tema-oscuro-global .alert-light,
body.tema-oscuro-global [class*="bg-warning-subtle"],
body.tema-oscuro-global [class*="bg-info-subtle"],
body.tema-oscuro-global [class*="bg-light-subtle"] {
  background-color: #2c2116 !important;
  color: #fff3d6 !important;
  border-color: #6b4e2b !important;
}

body.tema-oscuro-global .alert *,
body.tema-oscuro-global .alert-warning *,
body.tema-oscuro-global .alert-info *,
body.tema-oscuro-global .alert-light * {
  color: #fff3d6 !important;
}

/* Opciones y tarjetas internas */
body.tema-oscuro-global .card-opcion-paso {
  background-color: #291e17 !important;
  color: #ffffff !important;
  border-color: #4a3628 !important;
}

body.tema-oscuro-global .card-opcion-paso.activa {
  background-color: #3d2616 !important;
  border-color: #ff8c24 !important;
  color: #ffffff !important;
}

/* Contenedores secundarios y globos */
body.tema-oscuro-global .bg-rosa-suave,
body.tema-oscuro-global .zona-guia-ia,
body.tema-oscuro-global .resumen-generado,
body.tema-oscuro-global .globo-dialogo {
  background-color: #2c2018 !important;
  color: #ffffff !important;
  border-color: #5c402c !important;
}

body.tema-oscuro-global .globo-cola {
  background-color: #2c2018 !important;
  border-left-color: #5c402c !important;
  border-bottom-color: #5c402c !important;
}

/* Campos de texto, selects, botones claros y chips */
body.tema-oscuro-global .form-control,
body.tema-oscuro-global .form-select,
body.tema-oscuro-global .input-group-text,
body.tema-oscuro-global .input-buscar-historial {
  background-color: #19120e !important;
  color: #ffffff !important;
  border-color: #523d2e !important;
}

body.tema-oscuro-global .form-control::placeholder,
body.tema-oscuro-global .input-buscar-historial::placeholder {
  color: #e0d1c5 !important;
  opacity: 1;
}

body.tema-oscuro-global .btn-outline-secondary,
body.tema-oscuro-global .btn-refrescar-modal,
body.tema-oscuro-global .btn-cerrar-modal,
body.tema-oscuro-global .chip-cat-historial,
body.tema-oscuro-global .chip-sugerencia,
body.tema-oscuro-global .pagina-pill {
  background-color: #291e17 !important;
  color: #ffffff !important;
  border-color: #523d2e !important;
}

body.tema-oscuro-global .chip-cat-historial.activo,
body.tema-oscuro-global .chip-activa,
body.tema-oscuro-global .pagina-pill.activa {
  background-color: #e56a00 !important;
  border-color: #e56a00 !important;
  color: #ffffff !important;
}

body.tema-oscuro-global .marco-preview-ia,
body.tema-oscuro-global .loading-overlay {
  background-color: #1b130e !important;
  color: #ffffff !important;
  box-shadow: inset 0 0 0 6px #1b130e, 0 6px 16px rgba(0, 0, 0, 0.45);
}

body.tema-oscuro-global .bg-footer-marron,
body.tema-oscuro-global footer {
  background-color: #110b08 !important;
  color: #ffffff !important;
}

/* === REFUERZO DE ESPECIFICIDAD EN CATÁLOGO === */
html body.tema-oscuro-global aside.catalogo-sidebar,
html body.tema-oscuro-global aside.catalogo-sidebar > div,
html body.tema-oscuro-global aside.catalogo-sidebar .card,
html body.tema-oscuro-global aside.catalogo-sidebar .list-group-item {
  background-color: #211812 !important;
  color: #ffffff !important;
  border-color: #3f2e22 !important;
}

html body.tema-oscuro-global aside.catalogo-sidebar *,
html body.tema-oscuro-global .col-lg-9 .card h1,
html body.tema-oscuro-global .col-lg-9 .card h2,
html body.tema-oscuro-global .col-lg-9 .card h3,
html body.tema-oscuro-global .col-lg-9 .card h4,
html body.tema-oscuro-global .col-lg-9 .card h5,
html body.tema-oscuro-global .col-lg-9 .card h6,
html body.tema-oscuro-global .col-lg-9 .card p,
html body.tema-oscuro-global .col-lg-9 .card label,
html body.tema-oscuro-global .col-lg-9 .card span,
html body.tema-oscuro-global .col-lg-9 .card a {
  color: #ffffff !important;
}

html body.tema-oscuro-global aside.catalogo-sidebar .active,
html body.tema-oscuro-global aside.catalogo-sidebar .activo,
html body.tema-oscuro-global aside.catalogo-sidebar [class*="active"] {
  background-color: #3d2616 !important;
  color: #ff9436 !important;
  border-color: #ff8c24 !important;
}

html body.tema-oscuro-global .col-lg-9 .card .fw-bold.fs-5,
html body.tema-oscuro-global .col-lg-9 .card .text-naranja,
html body.tema-oscuro-global .col-lg-9 .card .precio {
  color: #ff9436 !important;
}

html body.tema-oscuro-global .col-lg-9 .card .btn:not(.btn-naranja):not(.btn-success) {
  background-color: #332419 !important;
  color: #ffffff !important;
  border: 1px solid #6e4f38 !important;
}

/* === TARJETAS DE PRODUCTOS EN CATÁLOGO === */
html body.tema-oscuro-global .col-lg-9 .row .col > div,
html body.tema-oscuro-global .col-lg-9 .card,
html body.tema-oscuro-global [class*="producto-card"],
html body.tema-oscuro-global [class*="tarjeta-producto"],
html body.tema-oscuro-global [class*="card-producto"] {
  background-color: #211812 !important;
  color: #ffffff !important;
  border-color: #3f2e22 !important;
}

html body.tema-oscuro-global .col-lg-9 .row .col > div h1,
html body.tema-oscuro-global .col-lg-9 .row .col > div h2,
html body.tema-oscuro-global .col-lg-9 .row .col > div h3,
html body.tema-oscuro-global .col-lg-9 .row .col > div h4,
html body.tema-oscuro-global .col-lg-9 .row .col > div h5,
html body.tema-oscuro-global .col-lg-9 .row .col > div h6,
html body.tema-oscuro-global .col-lg-9 .row .col > div p,
html body.tema-oscuro-global .col-lg-9 .row .col > div label,
html body.tema-oscuro-global .col-lg-9 .row .col > div span:not(.badge),
html body.tema-oscuro-global .col-lg-9 .row .col > div a {
  color: #ffffff !important;
}

html body.tema-oscuro-global .col-lg-9 .row .col > div .fw-bold.fs-5,
html body.tema-oscuro-global .col-lg-9 .row .col > div .text-naranja,
html body.tema-oscuro-global .col-lg-9 .row .col > div [class*="precio"] {
  color: #ff9436 !important;
}

html body.tema-oscuro-global .col-lg-9 .row .col > div .btn:not(.btn-naranja):not(.btn-orange):not([class*="naranja"]):not(.btn-success) {
  background-color: #332419 !important;
  color: #ffffff !important;
  border: 1px solid #6e4f38 !important;
}

/* === MODAL DE HISTORIAL DE TORTAS (REFUERZO FINAL) === */
html body.tema-oscuro-global .modal-historial-header,
html body.tema-oscuro-global .carrera-pista-wrap,
html body.tema-oscuro-global .carrera-ayuda-tip,
html body.tema-oscuro-global .header-titulo-wrap {
  background: #211812 !important;
  background-color: #211812 !important;
  color: #ffffff !important;
  border-color: #3f2e22 !important;
}

html body.tema-oscuro-global .badge-comunidad {
  background: #332419 !important;
  background-color: #332419 !important;
  color: #ff9436 !important;
  border: 1px solid #6e4f38 !important;
}

html body.tema-oscuro-global .carrera-pista-wrap {
  background: #17100c !important;
  background-color: #17100c !important;
}

html body.tema-oscuro-global .modal-historial-header *,
html body.tema-oscuro-global .carrera-meta-box * {
  color: #ffffff !important;
}

html body.tema-oscuro-global .carrera-meta-box .badge,
html body.tema-oscuro-global .carrera-meta-top span:last-child,
html body.tema-oscuro-global .carrera-ganador-texto strong,
html body.tema-oscuro-global .carrera-meta-top strong {
  color: #ff9436 !important;
}

html body.tema-oscuro-global .modal-historial-body .row > div > div,
html body.tema-oscuro-global .modal-historial-body [class*="historial-item"],
html body.tema-oscuro-global .modal-historial-body [class*="item"] {
  background: #291e17 !important;
  background-color: #291e17 !important;
  color: #ffffff !important;
  border-color: #4a3628 !important;
}

html body.tema-oscuro-global .modal-historial-body .text-naranja,
html body.tema-oscuro-global .modal-historial-body [class*="precio"] {
  color: #ff9436 !important;
}

html body.tema-oscuro-global .modal-historial-body .btn:not(.btn-naranja):not(.btn-orange):not(.btn-success) {
  background-color: #332419 !important;
  color: #ffffff !important;
  border: 1px solid #6e4f38 !important;
}
</style>
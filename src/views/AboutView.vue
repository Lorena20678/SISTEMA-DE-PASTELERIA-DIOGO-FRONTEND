<script setup>
import { ref } from 'vue'

// Estado para controlar el modal de personal/equipo
const showModalEquipo = ref(false)

const abrirModalEquipo = () => {
  showModalEquipo.value = true
}

const cerrarModalEquipo = ref(false) // Mantenemos la función de cierre limpia
const cerrarModal = () => {
  showModalEquipo.value = false
}

// Datos del Personal por Sedes con tus imágenes locales e institucionales
const fundadores = [
  {
    nombre: 'Diogo Silva',
    cargo: 'Fundador y Maestro Pastelero Principal',
    foto: '/torta_spayderman.jpg'
  },
  {
    nombre: 'Camila Torres',
    cargo: 'Cofundadora y Directora de Innovación y Recetas',
    foto: '/torta_unicornio.jpg'
  }
]

const sedes = [
  {
    nombre: 'Sede Chilca',
    personal: [
      { nombre: 'Pedro Rojas', cargo: 'Encargado de Local', foto: '/torta_futbol.jpg' },
      { nombre: 'Lucía Gomez', cargo: 'Atención al Cliente', foto: '/torta_unicornio.jpg' },
      { nombre: 'Marco Díaz', cargo: 'Horno y Producción', foto: '/torta_spayderman.jpg' },
      { nombre: 'Ana Pérez', cargo: 'Repostería y Decoración', foto: '/torta_futbol.jpg' }
    ]
  },
  {
    nombre: 'Sede Huancayo',
    personal: [
      { nombre: 'Jorge Luis', cargo: 'Jefe de Sede', foto: '/torta_unicornio.jpg' },
      { nombre: 'Rosa Huamán', cargo: 'Caja y Ventas', foto: '/torta_spayderman.jpg' },
      { nombre: 'David Castro', cargo: 'Maestro Pastelero', foto: '/torta_futbol.jpg' },
      { nombre: 'Carmen Vega', cargo: 'Atención al Cliente', foto: '/torta_unicornio.jpg' }
    ]
  },
  {
    nombre: 'Sede El Tambo',
    personal: [
      { nombre: 'Raúl Espinoza', cargo: 'Administrador', foto: '/torta_spayderman.jpg' },
      { nombre: 'Elena Ramos', cargo: 'Repostería', foto: '/torta_futbol.jpg' },
      { nombre: 'Bruno Díaz', cargo: 'Asistente de Horno', foto: '/torta_unicornio.jpg' },
      { nombre: 'Sandra Cárdenas', cargo: 'Ventas', foto: '/torta_spayderman.jpg' }
    ]
  },
  {
    nombre: 'Sede Ucayali',
    personal: [
      { nombre: 'Fernando Ríos', cargo: 'Jefe de Sede', foto: '/torta_futbol.jpg' },
      { nombre: 'Patricia Paredes', cargo: 'Atención al Cliente', foto: '/torta_unicornio.jpg' },
      { nombre: 'Victor Medina', cargo: 'Maestro Pastelero', foto: '/torta_spayderman.jpg' },
      { nombre: 'Liliana Rios', cargo: 'Decoración', foto: '/torta_futbol.jpg' }
    ]
  },
  {
    nombre: 'Sede Piura',
    personal: [
      { nombre: 'Arturo Seminario', cargo: 'Administrador', foto: '/torta_unicornio.jpg' },
      { nombre: 'Diana Morán', cargo: 'Caja y Ventas', foto: '/torta_futbol.jpg' },
      { nombre: 'Gino Benites', cargo: 'Horno', foto: '/torta_spayderman.jpg' },
      { nombre: 'Milagros Zapata', cargo: 'Pastelería', foto: '/torta_unicornio.jpg' }
    ]
  },
  {
    nombre: 'Sede Ica',
    personal: [
      { nombre: 'Héctor Falcón', cargo: 'Jefe de Sede', foto: '/torta_spayderman.jpg' },
      { nombre: 'Sofía Lévano', cargo: 'Atención al Cliente', foto: '/torta_unicornio.jpg' },
      { nombre: 'Renzo Picón', cargo: 'Maestro Pastelero', foto: '/torta_futbol.jpg' },
      { nombre: 'Valeria Torres', cargo: 'Decoración', foto: '/torta_spayderman.jpg' }
    ]
  }
]
</script>

<template>
  <div class="nosotros-page">
    
    <!-- HERO / BANNER NOSOTROS -->
    <section class="py-5 bg-crema-suave border-bottom">
      <div class="container py-4">
        <div class="row align-items-center g-5">
          <div class="col-lg-6">
            <span class="badge bg-warning text-dark px-3 py-2 rounded-pill fw-bold text-uppercase mb-3 shadow-sm">
              Pasión por la Pastelería
            </span>
            <h1 class="display-4 fw-black text-marron mb-3">
              Conoce la historia detrás de <span class="text-naranja">Diogo</span>
            </h1>
            <p class="lead text-muted mb-4">
              Nos dedicamos a transformar tus momentos especiales en recuerdos inolvidables a través de tortas artesanales preparadas con ingredientes de alta calidad y el toque único de la innovación.
            </p>

            <div class="d-flex flex-wrap gap-3">
              <!-- Botón de Conocer al Equipo (Abre Modal) -->
              <button 
                type="button" 
                class="btn btn-naranja btn-lg px-4 py-3 fw-bold rounded-pill shadow-sm"
                @click="abrirModalEquipo"
              >
                Conoce a Nuestro Equipo
              </button>
              
              <!-- Botón de WhatsApp Directo -->
              <a 
                href="https://wa.me/51970234767?text=Hola,%20me%20pongo%20en%20contacto%20con%20el%20área%20de%20atención%20al%20cliente%20de%20Diogo%20para%20enviar%20un%20reclamo%20/%20sugerencia." 
                target="_blank" 
                class="btn btn-lg px-4 py-3 fw-bold rounded-pill shadow-sm d-inline-flex align-items-center justify-content-center gap-2 text-white" 
                style="background-color: #25D366; border: none;"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.068 7.925c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.926-7.93a7.9 7.9 0 0 0-2.323-5.606zM7.994 14.522a6.58 6.58 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.558 6.558 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.012-.304.087-.403.088-.088.197-.232.296-.348.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.342h-.381c-.133 0-.348.05-.53.248-.182.198-.694.678-.694 1.654 0 .976.71 1.916.806 2.049.098.133 1.394 2.131 3.382 2.992.474.205.844.328 1.132.418.475.152.904.129 1.246.078.38-.057 1.17-.478 1.338-.94.17-.463.17-.86.119-.94-.05-.077-.182-.129-.379-.228z"/>
                </svg>
                Contáctanos
              </a>
            </div>
          </div>
          
          <!-- MOSAICO CON TUS IMÁGENES LOCALES -->
          <div class="col-lg-6">
            <div class="row g-3">
              <div class="col-6">
                <img 
                  src="/torta_spayderman.jpg" 
                  class="img-fluid rounded-4 shadow-sm w-100 object-fit-cover mb-3 hover-zoom" 
                  style="height: 220px;" 
                  alt="Torta Spiderman"
                />
                <img 
                  src="/torta_unicornio.jpg" 
                  class="img-fluid rounded-4 shadow-sm w-100 object-fit-cover hover-zoom" 
                  style="height: 160px;" 
                  alt="Torta Unicornio"
                />
              </div>
              <div class="col-6 pt-4">
                <img 
                  src="/torta_futbol.jpg" 
                  class="img-fluid rounded-4 shadow-sm w-100 object-fit-cover mb-3 hover-zoom" 
                  style="height: 160px;" 
                  alt="Torta Futbol"
                />
                <img 
                  src="/torta_spayderman.jpg" 
                  class="img-fluid rounded-4 shadow-sm w-100 object-fit-cover hover-zoom" 
                  style="height: 220px;" 
                  alt="Torta Especial"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CONTADORES DE CONFIANZA / IMPACTO -->
    <section class="py-4 bg-white border-bottom">
      <div class="container">
        <div class="row text-center g-4">
          <div class="col-6 col-md-3">
            <h2 class="fw-black text-naranja display-5 mb-0">+5</h2>
            <p class="text-muted mb-0 small text-uppercase fw-bold">Años horneando sonrisas</p>
          </div>
          <div class="col-6 col-md-3">
            <h2 class="fw-black text-naranja display-5 mb-0">+3,500</h2>
            <p class="text-muted mb-0 small text-uppercase fw-bold">Tortas Entregadas</p>
          </div>
          <div class="col-6 col-md-3">
            <h2 class="fw-black text-naranja display-5 mb-0">100%</h2>
            <p class="text-muted mb-0 small text-uppercase fw-bold">Ingredientes Naturales</p>
          </div>
          <div class="col-6 col-md-3">
            <h2 class="fw-black text-naranja display-5 mb-0">IA</h2>
            <p class="text-muted mb-0 small text-uppercase fw-bold">Diseños Personalizados</p>
          </div>
        </div>
      </div>
    </section>

    <!-- VALORES / PILARES -->
    <section class="py-5 bg-crema-suave">
      <div class="container py-4">
        <div class="text-center mb-5">
          <h2 class="fw-bold text-marron">Lo Que Nos Hace Únicos</h2>
          <p class="text-muted">Nuestra promesa en cada pedido que llega a tu mesa</p>
        </div>

        <div class="row g-4">
          <!-- PILAR 1 -->
          <div class="col-md-4">
            <div class="card h-100 border-0 shadow-sm rounded-4 p-4 text-center pilar-card">
              <div class="icon-box bg-warning-subtle rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center p-2" style="width: 70px; height: 70px;">
                <img src="/corazon.png" alt="Calidad Sin Excepciones" class="w-100 h-100 object-fit-contain">
              </div>
              <h5 class="fw-bold text-marron">Calidad Sin Excepciones</h5>
              <p class="text-muted small mb-0">
                Utilizamos mantequilla pura, chocolates de primera calidad y frutas frescas. No usamos conservantes ni premezclas industriales.
              </p>
            </div>
          </div>

          <!-- PILAR 2 -->
          <div class="col-md-4">
            <div class="card h-100 border-0 shadow-sm rounded-4 p-4 text-center pilar-card">
              <div class="icon-box bg-warning-subtle rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center p-2" style="width: 70px; height: 70px;">
                <img src="/decoracion.png" alt="Hecho a Mano con Amor" class="w-100 h-100 object-fit-contain">
              </div>
              <h5 class="fw-bold text-marron">Hecho a Mano con Amor</h5>
              <p class="text-muted small mb-0">
                Cada detalle de decoración, horneado y armado se realiza artesanalmente respetando nuestras recetas tradicionales de hogar.
              </p>
            </div>
          </div>

          <!-- PILAR 3 -->
          <div class="col-md-4">
            <div class="card h-100 border-0 shadow-sm rounded-4 p-4 text-center pilar-card">
              <div class="icon-box bg-warning-subtle rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center p-2" style="width: 70px; height: 70px;">
                <img src="/estrella.png" alt="Innovación & Personalización" class="w-100 h-100 object-fit-contain">
              </div>
              <h5 class="fw-bold text-marron">Innovación & Personalización</h5>
              <p class="text-muted small mb-0">
                Combinamos la repostería artesanal con tecnología de punta para ayudarte a proyectar la torta exacta que imaginas para tu fiesta.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- MISIÓN Y VISIÓN -->
    <section class="py-5 bg-white">
      <div class="container my-3">
        <div class="row g-4 align-items-center">
          <div class="col-lg-6">
            <div class="p-4 p-md-5 bg-crema-suave rounded-4 border-start border-4 border-naranja shadow-sm">
              <h3 class="fw-bold text-marron mb-3">Nuestra Misión</h3>
              <p class="text-muted mb-0">
                Endulzar la vida de las familias mediante productos de pastelería fresca, innovadora y deliciosa, garantizando siempre puntualidad en cada entrega y un sabor casero inigualable.
              </p>
            </div>
          </div>
          <div class="col-lg-6">
            <div class="p-4 p-md-5 bg-crema-suave rounded-4 border-start border-4 border-marron shadow-sm">
              <h3 class="fw-bold text-marron mb-3">Nuestra Visión</h3>
              <p class="text-muted mb-0">
                Ser la pastelería preferida a nivel nacional, reconocida por fusionar la calidez del trabajo artesanal con las facilidades digitales para personalizar pedidos únicos al instante.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- MODAL VUE: EQUIPO Y PERSONAL POR SEDES -->
    <div 
      v-if="showModalEquipo" 
      class="modal fade show d-block tab-index-modal" 
      tabindex="-1"
      style="background-color: rgba(0, 0, 0, 0.6);"
    >
      <div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content border-0 rounded-4 shadow-lg" style="background-color: #fdf6ee;">
          
          <div class="modal-header border-0 pb-0 d-flex justify-content-between align-items-center">
            <h5 class="modal-title fw-bold" style="color: #4B2E20;">
              Conoce a los Creadores y a Nuestro Personal por Sedes
            </h5>
            <button type="button" class="btn-close" @click="cerrarModal" aria-label="Close"></button>
          </div>

          <div class="modal-body p-4">
            
            <!-- 1. CREADORES / FUNDADORES -->
            <div class="mb-5">
              <h6 class="text-uppercase fw-bold mb-3 pb-2 border-bottom" style="color: #F58220; font-size: 1rem; letter-spacing: 1px;">
                Los Creadores de Diogo (Fundadores y Líderes de Creación)
              </h6>
              <div class="row g-3">
                <div v-for="(f, idx) in fundadores" :key="idx" class="col-md-6 text-center">
                  <div class="bg-white p-3 rounded-3 shadow-sm h-100">
                    <img :src="f.foto" class="rounded-circle mb-2" style="width: 80px; height: 80px; object-fit: cover;" :alt="f.nombre">
                    <h6 class="fw-bold mb-1" style="color: #4B2E20;">{{ f.nombre }}</h6>
                    <p class="text-muted small mb-0">{{ f.cargo }}</p>
                  </div>
                </div>
              </div>
            </div>

            <hr class="text-muted opacity-25 mb-4">

            <!-- 2. PERSONAL POR SEDES -->
            <h6 class="text-uppercase fw-bold mb-4" style="color: #4B2E20; font-size: 1rem; letter-spacing: 1px;">
              Nuestro Personal en Cada Sede
            </h6>

            <div v-for="(sede, sIdx) in sedes" :key="sIdx" class="mb-4">
              <h6 class="fw-bold d-block mb-3" style="color: #F58220;">{{ sede.nombre }}</h6>
              <div class="row g-3">
                <div v-for="(persona, pIdx) in sede.personal" :key="pIdx" class="col-md-3 text-center">
                  <div class="bg-white p-3 rounded-3 shadow-sm">
                    <img :src="persona.foto" class="rounded-circle mb-2" style="width: 60px; height: 60px; object-fit: cover;" :alt="persona.nombre">
                    <h6 class="fw-bold mb-1 small" style="color: #4B2E20;">{{ persona.nombre }}</h6>
                    <p class="text-muted small mb-0" style="font-size: 0.75rem;">{{ persona.cargo }}</p>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <div class="modal-footer border-0">
            <button type="button" class="btn btn-dark rounded-pill px-4 fw-bold" @click="cerrarModal">
              Cerrar
            </button>
          </div>

        </div>
      </div>
    </div>

  </div>
</template>

<style scoped>
.text-marron { color: #4B2E20 !important; }
.text-naranja { color: #F58220 !important; }
.border-marron { border-color: #4B2E20 !important; }
.border-naranja { border-color: #F58220 !important; }

.bg-crema-suave {
  background-color: #FFFBF7 !important;
}

.btn-naranja {
  background-color: #F58220;
  color: #ffffff;
  border: none;
}

.btn-naranja:hover {
  background-color: #d96f17;
  color: #ffffff;
}

.pilar-card {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.pilar-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 24px rgba(0,0,0,0.08) !important;
}

.hover-zoom {
  transition: transform 0.4s ease;
}

.hover-zoom:hover {
  transform: scale(1.03);
}

.fw-black { font-weight: 900; }
.bg-warning-subtle { background-color: #fff3cd !important; }

/* Estilos de Control de Modal en Vue */
.tab-index-modal {
  z-index: 1055;
}
</style>
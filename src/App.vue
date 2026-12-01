<script setup>
import { ref } from 'vue'
import Navbar from './components/Navbar.vue'
import SplashView from './components/SplashView.vue'

// Estado para mostrar u ocultar la pantalla de bienvenida
const mostrarSplash = ref(true)

const finalizarSplash = () => {
  mostrarSplash.value = false
}
</script>

<template>
  <div id="app" class="d-flex flex-column min-vh-100">
    
    <!-- PANTALLA DE BIENVENIDA / SPLASH SCREEN -->
    <SplashView v-if="mostrarSplash" @terminado="finalizarSplash" />

    <!-- Navbar Componente Global -->
    <Navbar />

    <!-- Vistas dinámicas según la ruta seleccionada -->
    <main class="flex-grow-1">
      <router-view />
    </main>

    <!-- PIE DE PÁGINA CORPORATIVO -->
    <footer class="bg-footer-marron text-white py-4 mt-auto border-top border-secondary">
      <div class="container">
        <div class="row align-items-center g-3">
          
          <!-- Columna 1: Copyright e información legal y Libro de Reclamaciones -->
          <div class="col-12 col-md-6 text-center text-md-start">
            <p class="mb-1 small fw-bold">© 2026 Pastelería Diogo - Chilca, Junín. Todos los derechos reservados.</p>
            <div class="d-flex flex-wrap justify-content-center justify-content-md-start gap-2 small text-white-50 align-items-center">
              <router-link to="/terminos" class="text-decoration-none text-white-50 hover-naranja">Términos y Condiciones</router-link>
              <span>•</span>
              <router-link to="/privacidad" class="text-decoration-none text-white-50 hover-naranja">Política de Privacidad</router-link>
              <span>•</span>
              <!-- ENLACE DEL LIBRO DE RECLAMACIONES AGREGADO -->
              <router-link to="/libro-reclamaciones" class="text-decoration-none text-white-50 hover-naranja d-inline-flex align-items-center gap-1 fw-semibold">
                <i class="bi bi-book-fill"></i> Libro de Reclamaciones
              </router-link>
            </div>
          </div>

          <!-- Columna 2: Redes Sociales -->
          <div class="col-12 col-md-6 text-center text-md-end">
            <span class="d-block small text-white-50 mb-2">Síguenos en nuestras redes sociales:</span>
            <div class="d-flex justify-content-center justify-content-md-end gap-3">
              <!-- Facebook -->
              <a href="https://web.facebook.com/PasteleriaDiogoOficial/?locale=es_LA&_rdc=1&_rdr#" target="_blank" class="social-icon-btn" title="Facebook">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M16 8.049c0-4.446-3.582-8.05-8-8.05C3.58 0-.002 3.603-.002 8.05c0 4.017 2.926 7.347 6.75 7.951v-5.625h-2.03V8.05H6.75V6.275c0-2.017 1.195-3.131 3.022-3.131.876 0 1.791.157 1.791.157v1.98h-1.009c-.993 0-1.303.621-1.303 1.258v1.51h2.218l-.354 2.326H9.25V16c3.824-.604 6.75-3.934 6.75-7.951z"/>
                </svg>
              </a>
              <!-- Instagram -->
              <a href="https://instagram.com" target="_blank" class="social-icon-btn" title="Instagram">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M8 0C5.829 0 5.556.01 4.703.048 3.85.088 3.269.222 2.76.42a3.917 3.917 0 0 0-1.417.923A3.927 3.927 0 0 0 .42 2.76C.222 3.268.087 3.85.048 4.7.01 5.555 0 5.827 0 8.001c0 2.172.01 2.444.048 3.297.04.852.174 1.433.372 1.942.205.526.478.972.923 1.417.444.445.89.719 1.416.923.51.198 1.09.333 1.942.372C5.555 15.99 5.827 16 8 16s2.444-.01 3.298-.048c.851-.04 1.434-.174 1.943-.372a3.916 3.916 0 0 0 1.416-.923c.445-.445.718-.891.923-1.417.198-.509.333-1.09.372-1.942C15.99 10.445 16 10.173 16 8s-.01-2.445-.048-3.299c-.04-.851-.175-1.433-.372-1.941a3.926 3.926 0 0 0-.923-1.417A3.911 3.911 0 0 0 13.24.42c-.51-.198-1.092-.333-1.943-.372C10.443.01 10.172 0 7.998 0h.003zm-.717 1.442h.718c2.136 0 2.389.007 3.232.046.78.035 1.204.166 1.486.275.373.145.64.319.92.599.28.28.453.546.598.92.11.281.24.705.275 1.485.039.843.047 1.096.047 3.231s-.008 2.389-.047 3.232c-.035.78-.166 1.203-.275 1.485a2.47 2.47 0 0 1-.599.919c-.28.28-.546.453-.92.598-.282.11-.705.24-1.485.276-.843.038-1.096.047-3.232.047s-2.39-.009-3.233-.047c-.78-.036-1.203-.166-1.485-.276a2.478 2.478 0 0 1-.92-.598 2.48 2.48 0 0 1-.6-.92c-.109-.281-.24-.705-.275-1.485-.038-.843-.046-1.096-.046-3.233 0-2.136.008-2.388.046-3.231.036-.78.166-1.204.276-1.486.145-.373.319-.64.599-.92.28-.28.546-.453.92-.598.282-.11.705-.24 1.485-.276.738-.034 1.024-.044 2.515-.045v.002zm4.988 1.328a.96.96 0 1 0 0 1.92.96.96 0 0 0 0-1.92zm-4.27 1.122a4.109 4.109 0 1 0 0 8.217 4.109 4.109 0 0 0 0-8.217zm0 1.441a2.668 2.668 0 1 1 0 5.335 2.668 2.668 0 0 1 0-5.335z"/>
                </svg>
              </a>
              <!-- WhatsApp -->
              <a href="https://api.whatsapp.com/send?phone=51962319245&source=FB_Post&token=eyJhbGciOiJFUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IjEyNSJ9.eyJleHAiOjE3OTU4MTIxOTYsInBob25lIjoiNTE5NjIzMTkyNDUiLCJ0ZXh0IjoiRW5sYWNlOlxuaHR0cHM6XC9cL2ZiLm1lXC9iVDkxaWxnRE1cblxuXHUwMGExSG9sYSEgUXVpZXJvIG1cdTAwZTFzIGluZm9ybWFjaVx1MDBmM24iLCJzb3VyY2VfdXJsIjoiaHR0cHM6XC9cL2ZiLm1lXC9iVDkxaWxnRE0iLCJpY2VicmVha2VyIjoiXHUwMGExSG9sYSEgUXVpZXJvIG1cdTAwZTFzIGluZm9ybWFjaVx1MDBmM24iLCJhcHAiOiJmYWNlYm9vayIsImVudHJ5X3BvaW50IjoicG9zdF9jdGEiLCJqaWQiOiI1MTk2MjMxOTI0NVx1MDA0MHMud2hhdHNhcHAubmV0IiwibGlkIjoiMTQ0MDk3NDk1MjAzODRcdTAwNDBsaWQiLCJzb3VyY2VfaWQiOiIxMjM5NDg5MzU0NDE3MjkxIiwiY2hhdF9kcmFmdCI6MSwic2hvd19hZF9hdHRyaWJ1dGlvbiI6MSwic291cmNlIjoiRkJfUG9zdCIsImNvbnRleHQiOiJBZmd1WjMtUzVxVUptdTBEby0tSzF0YU5xX1Fyc1FfdGZ5d3JHVVZBZDRFckczekU1aDBCZVFaSFB5WWNnMnhsZ3ZkU285THNaZjJld1FuN3puYVBTbE5lWkZKZ0NDaHVUa25uWkVERGduMTVDb3dkNGstbWRqd3pWOFBteUVfVXZXSG9RRmE3ZkVzZzlyYVZYQ3I5UFVidDJ1Qk9waFQ5QkVkN0VWOTVRQk44NHpaM25pajZrcFJVU2hLODFKeTkyTmJjYm5hRE5fWkEyM0hpR0o0bGgwakpNc18zc2hZZ0NzSVhudmJPWV95RWZLeHBpOVpJMEtIZUpJUk9LRVhYZWZmOGhkRFBKcmN0WXpaWlZOaTgzbWp6VHlzNzZqOC1HZ094U3gzakhBODduTTRpVGFPMlRtaXhXYy1SbGZqYnBQNTNIc2JqWTFYY2J3ekYwSWd4aC05ZG5naXFJXzR0dm1Sd3A4bVlpaXBGNkpQVjhJZ2RNTl9qbXVadElndHI3aC1hOFgydkV2dlRnM196aW84ZDFfV2lYa1Y0b29CeGk1Vms0cmRQa0VaYksydjJPZyJ9.9oEm2VkywGLrAZN3IqHMsY2ymNW4rlzUYVqF9daAIvxwCOaYDu1jw8xbKjZXv3nYOz-sN5ORDY8BbPRrpmbNsg" target="_blank" class="social-icon-btn" title="WhatsApp">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.068 7.925c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.926-7.93a7.9 7.9 0 0 0-2.323-5.606zM7.994 14.522a6.58 6.58 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.558 6.558 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.012-.304.087-.403.088-.088.197-.232.296-.348.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.342h-.381c-.133 0-.348.05-.53.248-.182.198-.694.678-.694 1.654 0 .976.71 1.916.806 2.049.098.133 1.394 2.131 3.382 2.992.474.205.844.328 1.132.418.475.152.904.129 1.246.078.38-.057 1.17-.478 1.338-.94.17-.463.17-.86.119-.94-.05-.077-.182-.129-.379-.228z"/>
                </svg>
              </a>
            </div>
          </div>

        </div>
      </div>
    </footer>
  </div>
</template>

<style>
body { 
  margin: 0; 
  background-color: #FBF7F0; 
  font-family: 'Segoe UI', sans-serif; 
}

/* Control global para evitar que las imágenes se expandan y rompan el diseño */
img {
  max-width: 100%;
  height: auto;
}

.bg-footer-marron {
  background-color: #3D2314 !important;
}

.social-icon-btn {
  width: 36px;
  height: 36px;
  background-color: rgba(255, 255, 255, 0.1);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.social-icon-btn:hover {
  background-color: #F58220;
  color: white;
  transform: translateY(-3px);
}

.hover-naranja:hover {
  color: #F58220 !important;
}
</style>
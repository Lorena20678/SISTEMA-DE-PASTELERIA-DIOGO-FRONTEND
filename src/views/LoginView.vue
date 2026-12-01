<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'

const router = useRouter()

const email = ref('')
const password = ref('')
const remember = ref(false)
const showPassword = ref(false)
const errorMessage = ref('')
const cargando = ref(false)

// Si ya hay token activo, redirigir automáticamente al perfil o al inicio
onMounted(() => {
  const token = localStorage.getItem('auth_token') || localStorage.getItem('token')
  if (token) {
    router.push('/perfil')
  }
})

// Petición de Login a la API
const iniciarSesion = async () => {
  cargando.value = true
  errorMessage.value = ''

  try {
    const response = await api.post('/login', {
      email: email.value,
      password: password.value,
      remember: remember.value
    })

    if (response.data.token) {
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('auth_token', response.data.token)
    }
    if (response.data.user) {
      localStorage.setItem('user', JSON.stringify(response.data.user))
      if (response.data.user.name) {
        localStorage.setItem('user_name', response.data.user.name)
      }
      if (response.data.user.address) {
        localStorage.setItem('user_default_address', response.data.user.address)
      }
    }

    // Redirigir según la ruta pendiente o ir al perfil
    const redirectAfterLogin = localStorage.getItem('redirect_after_login')
    if (redirectAfterLogin) {
      localStorage.removeItem('redirect_after_login')
      router.push(redirectAfterLogin)
    } else {
      router.push('/perfil')
    }
  } catch (error) {
    console.error('Error al iniciar sesión:', error)
    errorMessage.value = error.response?.data?.message || 'Correo o contraseña incorrectos.'
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <section class="py-5 bg-crema-suave min-vh-100 d-flex align-items-center">
    <div class="container py-4">
      <div class="row justify-content-center">
        <div class="col-12 col-md-8 col-lg-5">
          
          <!-- CARD PRINCIPAL DE LOGIN -->
          <div class="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
            
            <!-- CABECERA DE LA TARJETA -->
            <div class="card-header bg-white border-0 pt-4 pb-2 text-center">
              <div class="icon-box bg-warning-subtle text-naranja rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center" style="width: 65px; height: 65px; font-size: 1.8rem;">
                🎂
              </div>
              <h3 class="fw-black text-marron mb-1">¡Hola de nuevo!</h3>
              <p class="text-muted small">Ingresa a tu cuenta de Diogo Pastelería</p>
            </div>

            <div class="card-body p-4 p-md-5 pt-2">
              
              <!-- MENSAJE DE ERROR -->
              <div v-if="errorMessage" class="alert alert-danger py-2 small rounded-3 mb-3" role="alert">
                {{ errorMessage }}
              </div>

              <form @submit.prevent="iniciarSesion">

                <!-- CORREO ELECTRÓNICO -->
                <div class="mb-3">
                  <label for="email" class="form-label fw-bold text-marron small">Correo Electrónico</label>
                  <div class="input-group">
                    <span class="input-group-text bg-crema-suave border-end-0 text-muted">
                      <i class="bi bi-envelope"></i>
                    </span>
                    <input 
                      id="email" 
                      type="email" 
                      v-model="email"
                      class="form-control bg-crema-suave border-start-0" 
                      required 
                      autocomplete="email" 
                      placeholder="ejemplo@correo.com"
                    >
                  </div>
                </div>

                <!-- CONTRASEÑA -->
                <div class="mb-3">
                  <label for="password" class="form-label fw-bold text-marron small mb-1">Contraseña</label>
                  <div class="input-group">
                    <span class="input-group-text bg-crema-suave border-end-0 text-muted">
                      <i class="bi bi-lock"></i>
                    </span>
                    <input 
                      id="password" 
                      :type="showPassword ? 'text' : 'password'" 
                      v-model="password"
                      class="form-control bg-crema-suave border-start-0 border-end-0" 
                      required 
                      autocomplete="current-password" 
                      placeholder="••••••••"
                    >
                    <button 
                      type="button" 
                      class="input-group-text bg-crema-suave border-start-0 text-muted"
                      @click="showPassword = !showPassword"
                    >
                      <i :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                    </button>
                  </div>
                </div>

                <!-- RECORDARME -->
                <div class="mb-4 form-check">
                  <input 
                    class="form-check-input custom-checkbox" 
                    type="checkbox" 
                    id="remember" 
                    v-model="remember"
                  >
                  <label class="form-check-label text-muted small" for="remember">
                    Recordar mi sesión
                  </label>
                </div>

                <!-- BOTÓN INGRESAR -->
                <button type="submit" class="btn btn-naranja w-100 fw-bold py-2 shadow-sm rounded-3 mb-3" :disabled="cargando">
                  <span v-if="cargando" class="spinner-border spinner-border-sm me-2"></span>
                  🔑 Iniciar Sesión
                </button>

              </form>

              <!-- ENLACE DE REGISTRO VINCULADO -->
              <div class="text-center mt-4 pt-3 border-top">
                <p class="text-muted small mb-0">
                  ¿Aún no tienes una cuenta? 
                  <router-link to="/register" class="text-naranja fw-bold text-decoration-none link-hover">
                    Regístrate aquí
                  </router-link>
                </p>
              </div>

            </div>
          </div>

          <!-- ENLACE VOLVER AL INICIO -->
          <div class="text-center mt-3">
            <router-link to="/" class="text-muted small text-decoration-none hover-marron">
              <i class="bi bi-arrow-left me-1"></i> Volver a la página principal
            </router-link>
          </div>

        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.text-marron { color: #4B2E20 !important; }
.text-naranja { color: #F58220 !important; }
.bg-crema-suave { background-color: #FFFBF7 !important; }
.btn-naranja {
  background-color: #F58220;
  color: #ffffff;
  border: none;
  transition: all 0.3s ease;
}
.btn-naranja:hover {
  background-color: #d96f17;
  color: #ffffff;
}
.form-control:focus {
  border-color: #F58220;
  box-shadow: 0 0 0 0.25rem rgba(245, 130, 32, 0.15);
}
.custom-checkbox:checked {
  background-color: #F58220;
  border-color: #F58220;
}
.hover-marron:hover { color: #4B2E20 !important; }
.link-hover:hover { color: #d96f17 !important; text-decoration: underline !important; }
.fw-black { font-weight: 900; }
.bg-warning-subtle { background-color: #FFF3CD !important; }
</style>
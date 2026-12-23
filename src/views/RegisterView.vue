<script setup>
import { ref, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'

const router = useRouter()

const form = ref({
  nombres: '',
  apellidos: '',
  username: '',
  email: '',
  password: '',
  password_confirmation: '',
  terms: false
})

const showPassword = ref(false)
const showPasswordConfirm = ref(false)
const cargando = ref(false)
const errorMensaje = ref('')
const erroresValidacion = ref({})
const exitoMensaje = ref('')

let redirectTimer = null

onBeforeUnmount(() => {
  if (redirectTimer) {
    clearTimeout(redirectTimer)
  }
})

const registrarUsuario = async () => {
  if (form.value.password !== form.value.password_confirmation) {
    errorMensaje.value = 'Las contraseñas no coinciden.'
    return
  }

  cargando.value = true
  errorMensaje.value = ''
  erroresValidacion.value = {}
  exitoMensaje.value = ''

  try {
    const nombreCompleto = `${form.value.nombres} ${form.value.apellidos}`.trim()

    const response = await api.post('/register', {
      first_name: form.value.nombres.trim(),
      last_name: form.value.apellidos.trim(),
      name: nombreCompleto,
      username: form.value.username.trim(),
      email: form.value.email.trim(),
      password: form.value.password,
      password_confirmation: form.value.password_confirmation,
      terms: form.value.terms
    })

    const payload = response.data?.data ?? response.data ?? {}
    const token = payload.token || response.data?.token
    const user = payload.user || response.data?.user

    if (token) {
      localStorage.setItem('token', token)
      localStorage.setItem('auth_token', token)
    }

    if (user) {
      localStorage.setItem('user', JSON.stringify(user))
    }

    localStorage.setItem('user_name', user?.name || form.value.username.trim() || nombreCompleto)

    exitoMensaje.value = '¡Cuenta creada exitosamente! Redirigiendo al perfil...'

    redirectTimer = setTimeout(() => {
      router.push('/perfil')
    }, 1500)
  } catch (error) {
    console.error('Error detallado de registro:', error.response?.data)

    if (error.response?.data?.errors) {
      erroresValidacion.value = error.response.data.errors
      errorMensaje.value = 'Por favor, corrige los campos señalados a continuación.'
    } else if (error.response?.data?.message) {
      errorMensaje.value = error.response.data.message
    } else {
      errorMensaje.value = 'Ocurrió un error al conectar con el servidor.'
    }
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <section class="py-5 bg-crema-suave min-vh-100 d-flex align-items-center">
    <div class="container py-4">
      <div class="row justify-content-center">
        <div class="col-12 col-md-10 col-lg-7">
          <div class="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
            <div class="card-header bg-white border-0 pt-4 pb-2 text-center">
              <h3 class="fw-black text-marron mb-1">¡Crea tu Cuenta!</h3>
              <p class="text-muted small">Únete a <strong>Diogo Pastelería</strong> y disfruta de beneficios exclusivos</p>
            </div>

            <div class="card-body p-4 p-md-5 pt-2">
              <!-- AVISO INFORMATIVO -->
              <div class="alert alert-warning-subtle border-0 py-2 px-3 small rounded-3 mb-4 text-marron">
                <i class="bi bi-info-circle-fill me-1 text-naranja"></i>
                <strong>Consejo:</strong> Recuerda que tras registrarte podrás actualizar tu dirección habitual en <strong>Editar Perfil</strong> para una mejor experiencia al realizar tus pedidos.
              </div>

              <!-- ALERTA DE ÉXITO -->
              <div v-if="exitoMensaje" class="alert alert-success d-flex align-items-center py-2 px-3 rounded-3 mb-3" role="alert">
                <i class="bi bi-check-circle-fill me-2 fs-5"></i>
                <div>{{ exitoMensaje }}</div>
              </div>

              <!-- ALERTA DE ERROR GENERAL -->
              <div v-if="errorMensaje" class="alert alert-danger alert-dismissible fade show small rounded-3 mb-3" role="alert">
                <i class="bi bi-exclamation-triangle-fill me-2"></i>
                {{ errorMensaje }}
                <button type="button" class="btn-close" @click="errorMensaje = ''" aria-label="Close"></button>
              </div>

              <!-- FORMULARIO DE REGISTRO -->
              <form @submit.prevent="registrarUsuario">
                <div class="row g-3">
                  <!-- NOMBRES -->
                  <div class="col-md-6">
                    <label class="form-label fw-bold text-marron small">Nombres *</label>
                    <input
                      type="text"
                      v-model="form.nombres"
                      class="form-control bg-crema-suave"
                      placeholder="escribe tu nombre"
                      required
                    >
                    <div v-if="erroresValidacion.first_name || erroresValidacion.nombres" class="text-danger style-micro mt-1">
                      {{ erroresValidacion.first_name?.[0] || erroresValidacion.nombres?.[0] }}
                    </div>
                  </div>

                  <!-- APELLIDOS -->
                  <div class="col-md-6">
                    <label class="form-label fw-bold text-marron small">Apellidos (Para identificar tus pedidos) *</label>
                    <input
                      type="text"
                      v-model="form.apellidos"
                      class="form-control bg-crema-suave"
                      placeholder="escribe tu apellido"
                      required
                    >
                    <div v-if="erroresValidacion.last_name || erroresValidacion.apellidos" class="text-danger style-micro mt-1">
                      {{ erroresValidacion.last_name?.[0] || erroresValidacion.apellidos?.[0] }}
                    </div>
                  </div>

                  <!-- NOMBRE DE USUARIO -->
                  <div class="col-12">
                    <label class="form-label fw-bold text-marron small">Nombre de Usuario (Para el saludo en el perfil) *</label>
                    <input
                      type="text"
                      v-model="form.username"
                      class="form-control bg-crema-suave"
                      placeholder="escribe tu nombre de usuario"
                      required
                    >
                    <div v-if="erroresValidacion.username" class="text-danger style-micro mt-1">
                      {{ erroresValidacion.username[0] }}
                    </div>
                  </div>

                  <!-- CORREO ELECTRÓNICO -->
                  <div class="col-12">
                    <label class="form-label fw-bold text-marron small">Correo Electrónico *</label>
                    <input
                      type="email"
                      v-model="form.email"
                      class="form-control bg-crema-suave"
                      placeholder="ejemplo@correo.com"
                      required
                    >
                    <div v-if="erroresValidacion.email" class="text-danger style-micro mt-1">
                      {{ erroresValidacion.email[0] }}
                    </div>
                  </div>

                  <!-- CONTRASEÑA -->
                  <div class="col-md-6">
                    <label class="form-label fw-bold text-marron small">Contraseña *</label>
                    <div class="input-group">
                      <input
                        :type="showPassword ? 'text' : 'password'"
                        v-model="form.password"
                        class="form-control bg-crema-suave border-end-0"
                        placeholder="Mínimo 8 caracteres"
                        required
                      >
                      <button
  type="button"
  class="input-group-text border-start-0 px-3 cursor-pointer"
  style="background-color: #2b1d16; color: #f5f3ff; border-color: rgba(245, 243, 255, 0.2);"
  @click="showPassword = !showPassword"
  title="Mostrar/Ocultar contraseña"
>
  <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
  <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
</button>
                    </div>
                    <div v-if="erroresValidacion.password" class="text-danger style-micro mt-1">
                      {{ erroresValidacion.password[0] }}
                    </div>
                  </div>

                  <!-- CONFIRMAR CONTRASEÑA -->
                  <div class="col-md-6">
                    <label class="form-label fw-bold text-marron small">Confirmar Contraseña *</label>
                    <div class="input-group">
                      <input
                        :type="showPasswordConfirm ? 'text' : 'password'"
                        v-model="form.password_confirmation"
                        class="form-control bg-crema-suave border-end-0"
                        placeholder="Repite tu contraseña"
                        required
                      >
                      <button
  type="button"
  class="input-group-text border-start-0 px-3 cursor-pointer"
  style="background-color: #2b1d16; color: #f5f3ff; border-color: rgba(245, 243, 255, 0.2);"
  @click="showPasswordConfirm = !showPasswordConfirm"
  title="Mostrar/Ocultar contraseña"
>
  <svg v-if="showPasswordConfirm" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
  <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
</button>
                    </div>
                  </div>
                </div>

                <!-- TÉRMINOS Y CONDICIONES -->
                <div class="my-4 form-check">
                  <input
                    class="form-check-input custom-checkbox"
                    type="checkbox"
                    v-model="form.terms"
                    id="terms"
                    required
                  >
                  <label class="form-check-label text-muted small" for="terms">
                    Acepto los <router-link to="/terminos" class="text-naranja fw-semibold link-hover">Términos y Condiciones</router-link> y las <router-link to="/privacidad" class="text-naranja fw-semibold link-hover">Políticas de Privacidad</router-link>
                  </label>
                </div>

                <!-- BOTÓN REGISTRARSE -->
                <button
                  type="submit"
                  class="btn btn-naranja w-100 fw-bold py-2 shadow-sm rounded-3 mb-3 d-flex align-items-center justify-content-center gap-2"
                  :disabled="cargando"
                >
                  <span v-if="cargando" class="spinner-border spinner-border-sm" role="status"></span>
                  <span>Crear Mi Cuenta</span>
                </button>
              </form>

              <!-- YA TIENE CUENTA -->
              <div class="text-center mt-4 pt-3 border-top">
                <p class="text-muted small mb-0">
                  ¿Ya tienes una cuenta registrada?
                  <router-link to="/login" class="text-naranja fw-bold text-decoration-none link-hover">
                    Inicia sesión aquí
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

.cursor-pointer { cursor: pointer; }

.input-group-text {
  transition: all 0.2s;
}
.input-group-text:hover {
  background-color: #F58220 !important;
  color: #ffffff !important;
  border-color: #dee2e6;
}

.form-control:focus {
  border-color: #F58220;
  box-shadow: 0 0 0 0.25rem rgba(245, 130, 32, 0.15);
}
.custom-checkbox:checked {
  background-color: #F58220;
  border-color: #F58220;
}
.custom-checkbox:focus {
  box-shadow: 0 0 0 0.25rem rgba(245, 130, 32, 0.15);
}
.link-hover:hover {
  text-decoration: underline !important;
  color: #d96f17 !important;
}
.hover-marron:hover {
  color: #4B2E20 !important;
}
.style-micro { font-size: 0.75rem; }
.fw-black { font-weight: 900; }
.bg-warning-subtle { background-color: #FFF3CD !important; }
</style>
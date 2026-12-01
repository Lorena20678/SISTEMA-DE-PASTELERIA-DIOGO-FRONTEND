<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@/services/api' // Instancia Axios configurada

const route = useRoute()
const router = useRouter()

const tabActiva = ref(route.query.tab || 'datos')
const cargando = ref(false)
const cargandoPedidos = ref(false)
const cargandoDisenos = ref(false)
const mensajeExito = ref('')
const mensajeError = ref('')

const usuario = ref({
  id: null,
  name: '',
  email: '',
  phone: '',
  address: '',
  avatar: ''
})

const passwordData = ref({
  current_password: '',
  new_password: '',
  new_password_confirmation: ''
})

const misPedidos = ref([])
const misDisenosIA = ref([])

// 1. Obtener perfil del usuario y precargar datos en los inputs
const obtenerPerfil = async () => {
  cargando.value = true
  try {
    const response = await api.get('/user/profile')
    console.log("Datos recibidos del backend:", response.data)
    
    const userData = response.data.user || response.data
    if (userData) {
      usuario.value = userData
      
      if (userData.name) {
        localStorage.setItem('user_name', userData.name)
      }
      if (userData.address) {
        localStorage.setItem('user_default_address', userData.address)
      }
    }
  } catch (error) {
    console.error('Error cargando perfil:', error)
  } finally {
    cargando.value = false
  }
}

const obtenerMisPedidos = async () => {
  cargandoPedidos.value = true
  try {
    const token = localStorage.getItem('token') || localStorage.getItem('auth_token')
    const response = await api.get('/orders/my-orders', {
      headers: { Authorization: `Bearer ${token}` }
    })
    misPedidos.value = response.data
  } catch (error) {
    console.error('Error al obtener pedidos:', error)
  } finally {
    cargandoPedidos.value = false
  }
}

const obtenerMisDisenosIA = async () => {
  cargandoDisenos.value = true
  try {
    const token = localStorage.getItem('token') || localStorage.getItem('auth_token')
    const response = await api.get('/ai-generations', {
      headers: { Authorization: `Bearer ${token}` }
    })
    misDisenosIA.value = response.data
  } catch (error) {
    console.error('Error al obtener diseños de IA:', error)
  } finally {
    cargandoDisenos.value = false
  }
}

// 2. Actualizar perfil y contraseña en la Base de Datos
const actualizarPerfilBD = async () => {
  mensajeExito.value = ''
  mensajeError.value = ''
  
  if (passwordData.value.new_password) {
    if (passwordData.value.new_password !== passwordData.value.new_password_confirmation) {
      mensajeError.value = 'Las nuevas contraseñas no coinciden.'
      return
    }
  }

  try {
    const payload = {
      ...usuario.value,
      ...passwordData.value
    }
    
    const token = localStorage.getItem('token') || localStorage.getItem('auth_token')
    await api.put(`/user/profile`, payload, {
      headers: { Authorization: `Bearer ${token}` }
    })
    
    if (usuario.value.address) {
      localStorage.setItem('user_default_address', usuario.value.address)
    }
    if (usuario.value.name) {
      localStorage.setItem('user_name', usuario.value.name)
    }

    mensajeExito.value = '¡Perfil y dirección predeterminada actualizados correctamente!'
    passwordData.value.current_password = ''
    passwordData.value.new_password = ''
    passwordData.value.new_password_confirmation = ''
  } catch (error) {
    mensajeError.value = error.response?.data?.message || 'No se pudo actualizar los datos.'
  }
}

const cerrarSesion = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('auth_token')
  localStorage.removeItem('user_default_address')
  localStorage.removeItem('user_name')
  localStorage.removeItem('user')
  router.push('/login')
}

// Validación estricta de seguridad al montar la vista
onMounted(() => {
  const token = localStorage.getItem('token') || localStorage.getItem('auth_token')
  if (!token) {
    router.push('/login')
    return
  }

  obtenerPerfil()
  if (tabActiva.value === 'pedidos') {
    obtenerMisPedidos()
  } else if (tabActiva.value === 'disenos-ia') {
    obtenerMisDisenosIA()
  }
})

watch(() => tabActiva.value, (nuevaTab) => {
  if (nuevaTab === 'pedidos') {
    obtenerMisPedidos()
  } else if (nuevaTab === 'disenos-ia') {
    obtenerMisDisenosIA()
  }
})
</script>

<template>
  <div class="container py-5 min-vh-100">
    <div class="row g-4">
      
      <!-- Panel Izquierdo: Opciones del Perfil -->
      <div class="col-md-3">
        <div class="card border-0 shadow-sm rounded-4 p-3 bg-white">
          <div class="text-center py-3 border-bottom mb-3">
            <div class="mx-auto mb-2 overflow-hidden avatar-container shadow-sm rounded-circle">
              <img v-if="usuario.avatar" :src="usuario.avatar" alt="Avatar" class="w-100 h-100 object-fit-cover">
              <div v-else class="avatar-circle w-100 h-100 bg-naranja text-white fw-bold fs-3 d-flex align-items-center justify-content-center">
                {{ usuario.name ? usuario.name.charAt(0).toUpperCase() : 'U' }}
              </div>
            </div>

            <h6 class="fw-bold text-marron mb-0 text-truncate px-2">{{ usuario.name || 'Mi Cuenta' }}</h6>
            <small class="text-muted text-truncate d-block px-2">{{ usuario.email }}</small>
          </div>

          <div class="nav flex-column nav-pills gap-2">
            <button class="nav-link text-start rounded-3 fw-semibold" :class="{ 'active bg-naranja': tabActiva === 'datos' }" @click="tabActiva = 'datos'">
              <i class="bi bi-person-gear me-2"></i> Editar Perfil
            </button>
            <button class="nav-link text-start rounded-3 fw-semibold" :class="{ 'active bg-naranja': tabActiva === 'pedidos' }" @click="tabActiva = 'pedidos'">
              <i class="bi bi-bag-check me-2"></i> Mis Pedidos
            </button>
            <button class="nav-link text-start rounded-3 fw-semibold" :class="{ 'active bg-naranja': tabActiva === 'disenos-ia' }" @click="tabActiva = 'disenos-ia'">
              <i class="bi bi-magic me-2"></i> Mis Diseños & IA
            </button>
            <button class="nav-link text-start text-danger rounded-3 fw-semibold mt-3" @click="cerrarSesion">
              <i class="bi bi-box-arrow-right me-2"></i> Cerrar Sesión
            </button>
          </div>
        </div>
      </div>

      <!-- Panel Derecho: Datos precargados -->
      <div class="col-md-9">
        <div class="card border-0 shadow-sm rounded-4 p-4 bg-white">
          
          <div v-if="tabActiva === 'datos'">
            <h4 class="fw-bold text-marron mb-4">Editar Datos Personales y Dirección</h4>
            
            <div v-if="mensajeExito" class="alert alert-success rounded-3 mb-3">{{ mensajeExito }}</div>
            <div v-if="mensajeError" class="alert alert-danger rounded-3 mb-3">{{ mensajeError }}</div>

            <form @submit.prevent="actualizarPerfilBD">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label small fw-bold text-marron">Nombre Completo</label>
                  <input type="text" v-model="usuario.name" class="form-control" required>
                </div>
                <div class="col-md-6">
                  <label class="form-label small fw-bold text-marron">Correo Electrónico</label>
                  <input type="email" v-model="usuario.email" class="form-control" readonly disabled>
                </div>
                <div class="col-md-6">
                  <label class="form-label small fw-bold text-marron">Teléfono / Celular</label>
                  <input type="tel" v-model="usuario.phone" class="form-control" placeholder="Ej. 987654321">
                </div>
                <div class="col-md-6">
                  <label class="form-label small fw-bold text-marron">URL de Imagen de Perfil (Opcional)</label>
                  <input type="url" v-model="usuario.avatar" class="form-control" placeholder="https://ejemplo.com/foto.jpg">
                </div>
                
                <div class="col-12">
                  <label class="form-label small fw-bold text-marron">Dirección Predeterminada para Pedidos</label>
                  <textarea v-model="usuario.address" class="form-control" rows="2" placeholder="Ej. Av. Principal 123, Chilca"></textarea>
                  <div class="form-text text-muted">Esta dirección se cargará por defecto cuando realices un pedido, pero podrás cambiarla puntualmente al momento de pagar si lo requieres.</div>
                </div>

                <div class="col-12 mt-4 pt-3 border-top">
                  <h5 class="fw-bold text-marron mb-3 fs-6">Cambiar Contraseña (Opcional)</h5>
                </div>
                <div class="col-md-4">
                  <label class="form-label small fw-bold text-marron">Contraseña Actual</label>
                  <input type="password" v-model="passwordData.current_password" class="form-control" placeholder="••••••••">
                </div>
                <div class="col-md-4">
                  <label class="form-label small fw-bold text-marron">Nueva Contraseña</label>
                  <input type="password" v-model="passwordData.new_password" class="form-control" placeholder="••••••••">
                </div>
                <div class="col-md-4">
                  <label class="form-label small fw-bold text-marron">Confirmar Nueva Contraseña</label>
                  <input type="password" v-model="passwordData.new_password_confirmation" class="form-control" placeholder="••••••••">
                </div>
              </div>

              <button type="submit" class="btn btn-naranja fw-bold px-4 mt-4 rounded-3" :disabled="cargando">
                <span v-if="cargando" class="spinner-border spinner-border-sm me-1"></span>
                Guardar Cambios
              </button>
            </form>
          </div>

          <!-- Pestaña Pedidos -->
          <div v-if="tabActiva === 'pedidos'">
            <h4 class="fw-bold text-marron mb-4">Mis Pedidos Realizados</h4>
            <div v-if="cargandoPedidos" class="text-center py-5"><div class="spinner-border text-naranja" role="status"></div></div>
            <div v-else-if="misPedidos.length === 0" class="text-center py-5 text-muted">No registras pedidos en tu historial.</div>
            <div v-else class="d-flex flex-column gap-3">
              <div v-for="pedido in misPedidos" :key="pedido.id" class="border rounded-3 p-3 bg-light">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span class="fw-bold text-marron">Pedido #{{ pedido.id }}</span>
                  <span class="badge bg-warning text-dark">{{ pedido.estado || pedido.status || 'En Proceso' }}</span>
                </div>
                
                <!-- Listado de ítems del pedido -->
                <div v-if="pedido.items && pedido.items.length > 0" class="small text-muted mb-2">
                  <div v-for="item in pedido.items" :key="item.id">
                    • {{ item.product_name }} (Cant: {{ item.quantity }}) - S/ {{ Number(item.unit_price).toFixed(2) }}
                  </div>
                </div>

                <div class="d-flex justify-content-between align-items-center border-top pt-2">
                  <small class="text-muted">{{ new Date(pedido.created_at).toLocaleDateString() }}</small>
                  <strong class="text-naranja fs-5">S/ {{ Number(pedido.total_price || pedido.total || 0).toFixed(2) }}</strong>
                </div>
              </div>
            </div>
          </div>

          <!-- Pestaña Diseños IA -->
<div v-if="tabActiva === 'disenos-ia'">
  <div class="d-flex justify-content-between align-items-center mb-4">
    <h4 class="fw-bold text-marron m-0">Mis Diseños de Tortas & IA</h4>
    <router-link to="/disena-tu-torta" class="btn btn-sm btn-naranja fw-semibold rounded-3">Nuevo Diseño IA</router-link>
  </div>
  <div v-if="cargandoDisenos" class="text-center py-5"><div class="spinner-border text-naranja" role="status"></div></div>
  <div v-else-if="misDisenosIA.length === 0" class="text-center py-5 text-muted border border-dashed rounded-3 bg-light">Aún no tienes diseños guardados.</div>
  <div v-else class="row g-3">
    <div v-for="diseno in misDisenosIA" :key="diseno.id" class="col-md-6">
      <div class="card h-100 border shadow-sm rounded-3 overflow-hidden">
        <!-- CAMBIADO DE image_url a generated_image_url -->
        <img :src="diseno.generated_image_url || 'https://placehold.co/400x250?text=Torta'" class="card-img-top object-fit-cover" style="height: 180px;">
        <div class="card-body">
          <!-- CAMBIADO DE prompt a prompt_text -->
          <h6 class="fw-bold text-marron">{{ diseno.prompt_text || 'Diseño Personalizado' }}</h6>
          <small class="text-muted">Creado el: {{ new Date(diseno.created_at).toLocaleDateString() }}</small>
        </div>
      </div>
    </div>
  </div>
</div>

        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
.text-marron { color: #4B2E20; }
.text-naranja { color: #F58220; }
.bg-naranja { background-color: #F58220 !important; color: white; }
.btn-naranja { background-color: #F58220; color: white; border: none; }
.btn-naranja:hover { background-color: #d96f17; color: white; }
.avatar-container { width: 70px; height: 70px; }
</style>
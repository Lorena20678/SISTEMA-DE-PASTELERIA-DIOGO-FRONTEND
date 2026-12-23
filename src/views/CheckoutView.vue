<script setup>
import { ref, onMounted, computed, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import api from '@/services/api'

const router = useRouter()
const cartStore = useCartStore()

const cliente = ref({
  id: null,
  name: '',
  email: '',
  telefono: '',
  direccion: 'Cargando ubicación del mapa...',
  lat: -12.046374,
  lng: -77.042793,
  metodoPago: 'yape',
  fechaEntrega: '',
  horaEntrega: '10:00 - 12:00',
  celularYape: '',
  codigoYape: '',
  numeroTarjeta: '',
  expiracionTarjeta: '',
  cvcTarjeta: '',
  nombreTarjeta: ''
})

const cargando = ref(false)
const buscandoDireccion = ref(false)
const errorMessage = ref('')
const mostrarModalExito = ref(false)

const resumenPedidoExito = ref({
  esPersonalizada: false,
  tiempoEstimadoTexto: '',
  tieneParaHornear: false,
  fechaEntrega: '',
  horaEntrega: ''
})

let mapa = null
let marcador = null

const tieneTortaPersonalizada = computed(() => {
  if (cartStore.tienePersonalizada) return true
  return (cartStore.items || []).some((item) =>
    Boolean(item.esPersonalizada || item.tipo === 'personalizada')
  )
})

const esPedidoMixto = computed(() => {
  const tieneNormales = (cartStore.items || []).some(
    (item) => !Boolean(item.esPersonalizada || item.tipo === 'personalizada')
  )
  return tieneTortaPersonalizada.value && tieneNormales
})

const fechaMinimaEntrega = computed(() => {
  const hoy = new Date()
  hoy.setDate(hoy.getDate() + 14)
  return hoy.toISOString().split('T')[0]
})

const obtenerFechaHeredadaCarrito = () => {
  const itemPersonalizado = (cartStore.items || []).find(
    (item) => item.fechaEntrega || item.fecha_entrega
  )
  return (
    cartStore.fechaEntrega ||
    cartStore.fechaEntregaProgramada ||
    itemPersonalizado?.fechaEntrega ||
    itemPersonalizado?.fecha_entrega ||
    ''
  )
}

const cargarPerfilUsuario = async () => {
  try {
    const response = await api.get('/user/profile')
    const perfil = response.data?.user ?? response.data
    if (perfil) {
      cliente.value.id = perfil.id ?? null
      cliente.value.name = perfil.name || perfil.nombre || ''
      cliente.value.email = perfil.email || ''
      if (perfil.phone || perfil.telefono) {
        cliente.value.telefono = perfil.phone || perfil.telefono
      }
      if (perfil.address) {
        cliente.value.direccion = perfil.address
      }
    }
  } catch (error) {
    console.warn('No se pudo obtener el perfil remoto.', error)
  }
}

onMounted(async () => {
  await cargarPerfilUsuario()

  if (tieneTortaPersonalizada.value && !cliente.value.fechaEntrega) {
    const fechaHeredada = String(obtenerFechaHeredadaCarrito()).trim()
    cliente.value.fechaEntrega =
      fechaHeredada && fechaHeredada >= fechaMinimaEntrega.value
        ? fechaHeredada
        : fechaMinimaEntrega.value
  }

  await cargarLeaflet()
  await nextTick()
  initMap()
})

const cargarLeaflet = () => {
  return new Promise((resolve) => {
    if (window.L) return resolve()

    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
    document.head.appendChild(link)

    const script = document.createElement('script')
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
    script.onload = () => resolve()
    document.head.appendChild(script)
  })
}

const initMap = () => {
  if (window.L && document.getElementById('mapa-delivery')) {
    mapa = window.L.map('mapa-delivery').setView([cliente.value.lat, cliente.value.lng], 15)

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(mapa)

    marcador = window.L.marker([cliente.value.lat, cliente.value.lng], { draggable: true }).addTo(mapa)

    marcador.on('dragend', (e) => {
      const pos = e.target.getLatLng()
      cliente.value.lat = pos.lat
      cliente.value.lng = pos.lng
      obtenerDireccion(pos.lat, pos.lng)
    })

    mapa.on('click', (e) => {
      marcador.setLatLng(e.latlng)
      cliente.value.lat = e.latlng.lat
      cliente.value.lng = e.latlng.lng
      obtenerDireccion(e.latlng.lat, e.latlng.lng)
    })
  }
}

const obtenerDireccion = async (lat, lng) => {
  buscandoDireccion.value = true
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
    )
    const data = await res.json()
    if (data && data.display_name) {
      cliente.value.direccion = data.display_name
    }
  } catch (err) {
    console.error('Error al obtener dirección del mapa', err)
  } finally {
    buscandoDireccion.value = false
  }
}

const procesarPago = async () => {
  if (cartStore.items.length === 0) {
    errorMessage.value = 'El carrito está vacío.'
    return
  }

  cargando.value = true
  errorMessage.value = ''

  if (!cliente.value.telefono) {
    errorMessage.value = 'Por favor ingresa un número de teléfono de contacto.'
    cargando.value = false
    return
  }

  if (tieneTortaPersonalizada.value) {
    if (!cliente.value.fechaEntrega) {
      errorMessage.value = 'Por favor selecciona una fecha de entrega para tu pedido programado.'
      cargando.value = false
      return
    }
    if (cliente.value.fechaEntrega < fechaMinimaEntrega.value) {
      errorMessage.value = `La fecha de entrega debe ser como mínimo ${fechaMinimaEntrega.value} (14 días de elaboración).`
      cargando.value = false
      return
    }
  }

  if (cliente.value.metodoPago === 'yape') {
    if (!cliente.value.celularYape || !cliente.value.codigoYape) {
      errorMessage.value = 'Por favor ingresa tu celular y código de aprobación de Yape.'
      cargando.value = false
      return
    }
  } else if (cliente.value.metodoPago === 'tarjeta') {
    if (!cliente.value.numeroTarjeta || !cliente.value.expiracionTarjeta || !cliente.value.cvcTarjeta) {
      errorMessage.value = 'Por favor completa los datos de tu tarjeta.'
      cargando.value = false
      return
    }
  }

  const tiempoEstimadoActual = cartStore.tiempoEntregaEstimadoTexto
  const tieneHorneoActual = Boolean(cartStore.tieneParaHornear)
  const personalizadaActual = tieneTortaPersonalizada.value

  const ordenData = {
    customer_name: cliente.value.name,
    customer_email: cliente.value.email,
    customer_phone: cliente.value.telefono,
    phone: cliente.value.telefono,
    delivery_address: cliente.value.direccion,
    latitude: cliente.value.lat,
    longitude: cliente.value.lng,
    is_custom_order: personalizadaActual,
    scheduled_date: personalizadaActual ? cliente.value.fechaEntrega : null,
    scheduled_time: personalizadaActual ? cliente.value.horaEntrega : null,
    payment_method: cliente.value.metodoPago,
    payment_details:
      cliente.value.metodoPago === 'yape'
        ? { phone: cliente.value.celularYape, approval_code: cliente.value.codigoYape }
        : { card_number: cliente.value.numeroTarjeta, exp: cliente.value.expiracionTarjeta },
    items: cartStore.items.map((item) => ({
      id: item.id,
      productoId: item.id,
      nombre: item.nombre || item.name,
      cantidad: item.cantidad || item.quantity || 1,
      esPersonalizada: Boolean(item.esPersonalizada || item.tipo === 'personalizada'),
      es_personalizada: Boolean(item.esPersonalizada || item.tipo === 'personalizada'),
      requierePreparacion: Boolean(item.requierePreparacion || item.estado === 'a_preparar'),
      requiere_preparacion: Boolean(item.requierePreparacion || item.estado === 'a_preparar'),
      fechaEntrega: item.fechaEntrega || item.fecha_entrega || (personalizadaActual ? cliente.value.fechaEntrega : null)
    }))
  }

  try {
    const response = await api.post('/orders', ordenData)
    const ordenGuardada = response.data?.order ?? response.data?.data ?? {}

    resumenPedidoExito.value = {
      esPersonalizada: Boolean(ordenGuardada.is_custom_order ?? personalizadaActual),
      tiempoEstimadoTexto: ordenGuardada.estimated_delivery_text || tiempoEstimadoActual,
      tieneParaHornear: Boolean(ordenGuardada.requires_baking ?? tieneHorneoActual),
      fechaEntrega: ordenGuardada.scheduled_date || cliente.value.fechaEntrega,
      horaEntrega: ordenGuardada.scheduled_time || cliente.value.horaEntrega
    }

    if (cartStore.clearCart) cartStore.clearCart()
    cartStore.fechaEntrega = ''
    cartStore.fechaEntregaProgramada = ''
    mostrarModalExito.value = true
  } catch (error) {
    console.error('Error al guardar pedido en BD:', error)
    errorMessage.value =
      error.response?.data?.message || 'Ocurrió un error al procesar tu pedido en la base de datos.'
  } finally {
    cargando.value = false
  }
}

const irAlInicio = () => {
  mostrarModalExito.value = false
  router.push('/')
}
</script>

<template>
  <section class="py-5 bg-crema-suave min-vh-100">
    <div class="container py-3">
      <h2 class="fw-black text-marron mb-4">Finalizar Compra</h2>

      <div v-if="errorMessage" class="alert alert-danger rounded-3 mb-4 shadow-sm" role="alert">
        <i class="bi bi-exclamation-triangle-fill me-2"></i> {{ errorMessage }}
      </div>

      <div class="row g-4">
        <!-- COLUMNA IZQUIERDA: RESUMEN DEL CARRITO -->
        <div class="col-12 col-lg-5">
          <div class="card border-0 shadow-sm rounded-4 bg-white p-4">
            <h4 class="fw-bold text-marron mb-3">Resumen de Productos</h4>

            <div v-if="tieneTortaPersonalizada" class="alert alert-warning border-0 rounded-3 mb-3 small text-marron bg-warning-subtle">
              <i class="bi bi-calendar-event-fill me-1 text-warning"></i>
              <strong>Pedido Programado:</strong>
              <span v-if="esPedidoMixto">
                Tu carrito contiene un diseño personalizado junto con productos del catálogo. Todo el pedido se entregará junto en la fecha elegida (mínimo 2 semanas).
              </span>
              <span v-else>
                Incluyes un diseño personalizado. Requiere mínimo 2 semanas de elaboración.
              </span>
            </div>

            <div v-if="cartStore.items.length > 0" class="table-responsive">
              <table class="table align-middle">
                <thead>
                  <tr class="text-muted small">
                    <th>Producto</th>
                    <th class="text-center">Precio</th>
                    <th class="text-center">Cant.</th>
                    <th class="text-end">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in cartStore.items" :key="item.id">
                    <td>
                      <span class="fw-bold text-marron d-block">{{ item.nombre || item.name }}</span>
                      <span
                        v-if="item.esPersonalizada || item.tipo === 'personalizada'"
                        class="badge bg-naranja style-micro"
                      >
                        Diseño Exclusivo
                      </span>
                      <span
                        v-else-if="item.requierePreparacion || item.estado === 'a_preparar'"
                        class="badge bg-warning text-dark style-micro"
                      >
                        ⏳ Horneo en Día
                      </span>
                      <span v-else class="badge bg-secondary style-micro">🟢 Stock Listo</span>
                    </td>
                    <td class="text-center text-nowrap">
                      S/ {{ Number(item.precioActual ?? item.precio ?? item.price ?? 0).toFixed(2) }}
                    </td>

                    <td class="text-center">
                      <div class="d-flex align-items-center justify-content-center gap-1">
                        <button
                          type="button"
                          @click="cartStore.updateQuantity(item.id, -1)"
                          class="btn btn-sm btn-outline-secondary py-0 px-1 border-0"
                        >
                          -
                        </button>
                        <span class="fw-bold">{{ item.cantidad || item.quantity || 1 }}</span>
                        <button
                          type="button"
                          @click="cartStore.updateQuantity(item.id, 1)"
                          class="btn btn-sm btn-outline-secondary py-0 px-1 border-0"
                        >
                          +
                        </button>
                      </div>
                    </td>

                    <td class="text-end fw-bold text-naranja text-nowrap">
                      S/ {{
                        (
                          Number(item.precioActual ?? item.precio ?? item.price ?? 0) *
                          (Number(item.cantidad ?? item.quantity) || 1)
                        ).toFixed(2)
                      }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div v-else class="text-center py-4">
              <p class="text-muted mb-3">Tu carrito está vacío.</p>
              <router-link to="/catalogo" class="btn btn-naranja text-white fw-bold">Ir al Catálogo</router-link>
            </div>

            <hr class="my-3">

            <div class="d-flex justify-content-between align-items-center fs-5 fw-bold text-marron">
              <span>Total a Pagar:</span>
              <span class="text-naranja fs-4">
                S/ {{ Number(cartStore.totalPrice || cartStore.subtotalPrice || 0).toFixed(2) }}
              </span>
            </div>
          </div>
        </div>

        <!-- COLUMNA DERECHA: ENVÍO Y PAGO -->
        <div class="col-12 col-lg-7">
          <div class="card border-0 shadow-sm rounded-4 bg-white p-4">

            <div class="p-3 bg-crema-suave rounded-3 mb-4 d-flex justify-content-between align-items-center">
              <div>
                <span class="text-muted small d-block">Cliente Autenticado:</span>
                <strong class="text-marron"><i class="bi bi-person-fill me-1"></i>{{ cliente.name || 'Cargando...' }}</strong>
              </div>
              <span class="badge bg-white text-marron border fw-normal">{{ cliente.email || 'Sin correo' }}</span>
            </div>

            <form @submit.prevent="procesarPago">

              <div class="mb-4">
                <label class="form-label fw-bold text-marron small">Teléfono de Contacto *</label>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0 text-naranja">
                    <i class="bi bi-telephone-fill"></i>
                  </span>
                  <input
                    type="tel"
                    v-model="cliente.telefono"
                    class="form-control bg-light border-start-0 text-marron fw-semibold"
                    placeholder="Ej. 912345678"
                    maxlength="9"
                    required
                  >
                </div>
              </div>

              <div v-if="tieneTortaPersonalizada" class="p-3 bg-light border border-warning rounded-3 mb-4 shadow-sm">
                <h6 class="fw-bold text-marron mb-2">Agenda la entrega de tu Pedido</h6>
                <p class="text-muted small mb-3">
                  Los diseños a medida requieren un mínimo de 14 días de elaboración. Todos los ítems de tu carrito llegarán juntos el día seleccionado.
                </p>

                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label fw-bold text-marron small">Fecha de Entrega *</label>
                    <input
                      type="date"
                      v-model="cliente.fechaEntrega"
                      :min="fechaMinimaEntrega"
                      class="form-control border-warning"
                      required
                    >
                  </div>
                  <div class="col-md-6">
                    <label class="form-label fw-bold text-marron small">Rango Horario *</label>
                    <select v-model="cliente.horaEntrega" class="form-select border-warning">
                      <option value="10:00 - 12:00">10:00 AM - 12:00 PM</option>
                      <option value="14:00 - 16:00">02:00 PM - 04:00 PM</option>
                      <option value="16:00 - 18:00">04:00 PM - 06:00 PM</option>
                    </select>
                  </div>
                </div>
              </div>

              <div class="mb-4">
                <label class="form-label fw-bold text-marron small mb-1">
                  Ubicación exacta para el envío (Precargada desde tu perfil)
                </label>

                <div id="mapa-delivery" class="rounded-3 border mb-2" style="height: 220px; width: 100%; z-index: 1;"></div>

                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0 text-naranja">
                    <span v-if="buscandoDireccion" class="spinner-border spinner-border-sm"></span>
                    <i v-else class="bi bi-geo-alt-fill"></i>
                  </span>
                  <input
                    type="text"
                    v-model="cliente.direccion"
                    class="form-control bg-light border-start-0 text-marron fw-semibold small"
                    placeholder="Puedes ajustar la dirección o mover el pin en el mapa"
                  >
                </div>
              </div>

              <div class="mb-4">
                <label class="form-label fw-bold text-marron small mb-2">Método de Pago *</label>

                <div class="d-flex gap-3 mb-3">
                  <div class="form-check form-check-inline">
                    <input class="form-check-input" type="radio" value="yape" v-model="cliente.metodoPago" id="pagoYape">
                    <label class="form-check-label fw-bold text-marron cursor-pointer" for="pagoYape">Yape / Plin</label>
                  </div>
                  <div class="form-check form-check-inline">
                    <input class="form-check-input" type="radio" value="tarjeta" v-model="cliente.metodoPago" id="pagoTarjeta">
                    <label class="form-check-label fw-bold text-marron cursor-pointer" for="pagoTarjeta">Tarjeta de Débito / Crédito</label>
                  </div>
                </div>

                <div v-if="cliente.metodoPago === 'yape'" class="p-3 border rounded-3 bg-light">
                  <div class="row g-3">
                    <div class="col-md-6">
                      <label class="form-label fw-bold text-marron small">Número de Celular *</label>
                      <input type="tel" v-model="cliente.celularYape" class="form-control" placeholder="Ej. 912345678" maxlength="9" required>
                    </div>
                    <div class="col-md-6">
                      <label class="form-label fw-bold text-marron small">Código de Aprobación Yape *</label>
                      <input type="text" v-model="cliente.codigoYape" class="form-control" placeholder="Ej. 654321" maxlength="6" required>
                    </div>
                  </div>
                </div>

                <div v-if="cliente.metodoPago === 'tarjeta'" class="p-3 border rounded-3 bg-light">
                  <div class="row g-3">
                    <div class="col-12">
                      <label class="form-label fw-bold text-marron small">Nombre en la Tarjeta *</label>
                      <input type="text" v-model="cliente.nombreTarjeta" class="form-control" placeholder="Ej. LORENA MANTARI" required>
                    </div>
                    <div class="col-12">
                      <label class="form-label fw-bold text-marron small">Número de Tarjeta *</label>
                      <input type="text" v-model="cliente.numeroTarjeta" class="form-control" placeholder="0000 0000 0000 0000" maxlength="19" required>
                    </div>
                    <div class="col-md-6">
                      <label class="form-label fw-bold text-marron small">Expiración (MM/AA) *</label>
                      <input type="text" v-model="cliente.expiracionTarjeta" class="form-control" placeholder="MM/AA" maxlength="5" required>
                    </div>
                    <div class="col-md-6">
                      <label class="form-label fw-bold text-marron small">CVV / CVC *</label>
                      <input type="password" v-model="cliente.cvcTarjeta" class="form-control" placeholder="123" maxlength="4" required>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                class="btn btn-naranja w-100 fw-bold py-3 rounded-3 fs-5 shadow-sm d-flex align-items-center justify-content-center gap-2"
                :disabled="cargando || cartStore.items.length === 0"
              >
                <span v-if="cargando" class="spinner-border spinner-border-sm"></span>
                <span>Confirmar y Pagar (S/ {{ Number(cartStore.totalPrice || cartStore.subtotalPrice || 0).toFixed(2) }})</span>
              </button>

            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL DE CONFIRMACIÓN -->
    <div v-if="mostrarModalExito" class="modal-backdrop-custom d-flex align-items-center justify-content-center">
      <div class="modal-card bg-white p-4 p-md-5 rounded-4 shadow-lg text-center">

        <div class="gif-container mx-auto mb-3">
          <img
            src="/videos/carrito.gif"
            alt="Pedido Agendado"
            class="w-100 h-100 object-fit-contain"
          />
        </div>

        <h3 class="fw-black text-marron mb-2">
          {{ resumenPedidoExito.esPersonalizada ? '¡Pedido Agendado!' : '¡Pedido Recibido!' }}
        </h3>

        <p class="text-muted small mb-3">
          {{ resumenPedidoExito.esPersonalizada
            ? 'Tu pedido completo (torta personalizada y postres) ha ingresado a nuestra agenda de producción.'
            : 'Hemos recibido tu orden. Nuestro equipo se encargará de despacharla a la ubicación seleccionada.' }}
        </p>

        <div v-if="resumenPedidoExito.esPersonalizada" class="alert alert-warning-subtle py-2 px-3 rounded-3 text-marron small mb-4">
          Entrega de todo el pedido agendada para:<br>
          <strong>{{ resumenPedidoExito.fechaEntrega }} ({{ resumenPedidoExito.horaEntrega }})</strong>
        </div>

        <div v-else class="alert alert-warning-subtle py-3 px-3 rounded-3 text-marron small mb-4 text-start">
          <div class="d-flex align-items-center gap-2 mb-1">
            <i class="bi bi-clock-history fs-5 text-naranja"></i>
            <strong class="fs-6">Tiempo Estimado de Entrega:</strong>
          </div>

          <p class="mb-0 fw-bold text-naranja fs-6 ms-4">
            {{ resumenPedidoExito.tiempoEstimadoTexto }}
          </p>

          <small v-if="resumenPedidoExito.tieneParaHornear" class="text-muted d-block ms-4 mt-1 style-micro">
            Incluye productos horneados desde cero para garantizar la máxima frescura.
          </small>
        </div>

        <button type="button" @click="irAlInicio" class="btn btn-naranja w-100 fw-bold py-2 rounded-3">
          Entendido / Volver al Inicio
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.text-marron { color: #4B2E20 !important; }
.text-naranja { color: #F58220 !important; }
.bg-naranja { background-color: #F58220 !important; color: #fff; }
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

.fw-black { font-weight: 900; }
.cursor-pointer { cursor: pointer; }
.style-micro { font-size: 0.72rem; }

.gif-container {
  width: 140px;
  height: 140px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-backdrop-custom {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(4px);
  z-index: 9999;
}

.modal-card {
  max-width: 450px;
  width: 90%;
  animation: popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

@keyframes popIn {
  from { transform: scale(0.7); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.alert-warning-subtle {
  background-color: #FFF3CD;
  border: 1px solid #FFE69C;
}
</style>
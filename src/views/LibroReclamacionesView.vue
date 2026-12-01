<script setup>
import { ref } from 'vue'
import api from '@/services/api' // Asegúrate de que apunte correctamente a tu servicio de Axios

const reclamacion = ref({
  tipoDoc: 'DNI',
  numeroDoc: '',
  nombres: '',
  apellidos: '',
  email: '',
  telefono: '',
  direccion: '',
  departamento: 'Junín',
  provincia: 'Huancayo',
  distrito: 'Chilca',
  tipoBien: 'producto',
  montoReclamado: '',
  descripcionBien: '',
  tipoReclamo: 'reclamo',
  detalleReclamo: '',
  pedidoCliente: ''
})

const cargando = ref(false)
const enviadoExito = ref(false)
const codigoReclamo = ref('')
const errorMessage = ref('')

const enviarReclamo = async () => {
  cargando.value = true
  errorMessage.value = ''

  try {
    const response = await api.post('/reclamaciones', reclamacion.value)
    
    if (response.data && response.data.codigo_reclamo) {
      codigoReclamo.value = response.data.codigo_reclamo
      enviadoExito.value = true
    }
  } catch (error) {
    console.error('Error al registrar el reclamo:', error)
    errorMessage.value = error.response?.data?.message || 'Ocurrió un error al registrar tu reclamo en el servidor. Inténtalo nuevamente.'
  } finally {
    cargando.value = false
  }
}

const limpiarFormulario = () => {
  reclamacion.value = {
    tipoDoc: 'DNI',
    numeroDoc: '',
    nombres: '',
    apellidos: '',
    email: '',
    telefono: '',
    direccion: '',
    departamento: 'Junín',
    provincia: 'Huancayo',
    distrito: 'Chilca',
    tipoBien: 'producto',
    montoReclamado: '',
    descripcionBien: '',
    tipoReclamo: 'reclamo',
    detalleReclamo: '',
    pedidoCliente: ''
  }
  enviadoExito.value = false
}
</script>

<template>
  <section class="py-5 bg-crema-suave min-vh-100">
    <div class="container py-3" style="max-width: 900px;">
      
      <!-- ENCABEZADO -->
      <div class="text-center mb-5">
        <div class="mb-3">
          <span class="badge bg-naranja px-3 py-2 rounded-pill fw-semibold text-uppercase style-micro tracking-wide">
            Canal Oficial de Atención
          </span>
        </div>
        <h2 class="fw-black text-marron mb-2">Libro de Reclamaciones Virtual</h2>
        <p class="text-muted small mx-auto" style="max-width: 650px;">
          En <strong>Pastelería Diogo</strong> valoramos tu opinión y nos comprometemos a brindarte la mejor experiencia. Conforme al Código de Protección y Defensa del Consumidor, ponemos a tu disposición este espacio.
        </p>
      </div>

      <!-- PARTE 1: INFORMACIÓN GENERAL Y EDUCATIVA (COMO LOS TÉRMINOS) -->
      <div class="card border-0 shadow-sm rounded-4 bg-white p-4 p-md-4 mb-4">
        <h4 class="fw-bold text-marron mb-3 d-flex align-items-center gap-2">
          <i class="bi bi-info-circle-fill text-naranja"></i> ¿Qué debes saber sobre nuestro Libro de Reclamaciones?
        </h4>
        <div class="text-muted small lh-lg">
          <p class="mb-2">
            <strong>¿Qué es un Reclamo?</strong> Es una disconformidad relacionada directamente a los productos adquiridos o a los servicios de atención brindados en nuestra pastelería.
          </p>
          <p class="mb-2">
            <strong>¿Qué es una Queja?</strong> Es un malestar o descontento respecto a la atención al público o aspectos ajenos a la contratación directa del bien.
          </p>
          <p class="mb-0">
            <strong>Plazo de respuesta:</strong> Una vez registrado tu reclamo o queja a través del siguiente formato, la empresa emitirá una respuesta formal a tu correo electrónico en un plazo máximo de <strong>15 días hábiles</strong> improrrogables, conforme a ley.
          </p>
        </div>
      </div>

      <!-- MENSAJE DE ÉXITO -->
      <div v-if="enviadoExito" class="card border-0 shadow-sm rounded-4 bg-white p-5 text-center">
        <div class="fs-1 text-success mb-3">✅</div>
        <h3 class="fw-bold text-marron mb-2">¡Reclamación Registrada con Éxito!</h3>
        <p class="text-muted mb-4">
          Tu reclamo ha sido ingresado correctamente en nuestro sistema bajo el código: <br>
          <strong class="text-naranja fs-4">{{ codigoReclamo }}</strong>
        </p>
        <p class="small text-muted mb-4">
          Conforme a ley, nos pondremos en contacto contigo a través de tu correo electrónico en un plazo máximo de 15 días hábiles.
        </p>
        <button @click="limpiarFormulario" class="btn btn-naranja fw-bold py-2 px-4 rounded-pill mx-auto">
          Registrar Otro Reclamo
        </button>
      </div>

      <!-- PARTE 2: FORMULARIO INTERACTIVO DE RECLAMACIÓN -->
      <form v-else @submit.prevent="enviarReclamo" class="card border-0 shadow-sm rounded-4 bg-white p-4 p-md-5">
        
        <div class="mb-4">
          <h4 class="fw-bold text-marron mb-1">Formulario de Registro</h4>
          <p class="text-muted small">Completa los campos obligatorios (*) para procesar tu solicitud.</p>
        </div>

        <!-- ALERTA DE ERROR SI FALLA LA CONEXIÓN -->
        <div v-if="errorMessage" class="alert alert-danger rounded-3 mb-4 shadow-sm" role="alert">
          <i class="bi bi-exclamation-triangle-fill me-2"></i> {{ errorMessage }}
        </div>

        <!-- 1. IDENTIFICACIÓN DEL CONSUMIDOR -->
        <h5 class="fw-bold text-marron mb-3 border-bottom pb-2">
          1. Identificación del Consumidor
        </h5>

        <div class="row g-3 mb-4">
          <div class="col-md-4">
            <label class="form-label fw-semibold small text-marron">Tipo de Documento *</label>
            <select v-model="reclamacion.tipoDoc" class="form-select form-select-sm" required>
              <option value="DNI">DNI</option>
              <option value="CE">Carné de Extranjería</option>
              <option value="PASAPORTE">Pasaporte</option>
            </select>
          </div>
          <div class="col-md-8">
            <label class="form-label fw-semibold small text-marron">N° de Documento *</label>
            <input type="text" v-model="reclamacion.numeroDoc" class="form-control form-control-sm" placeholder="Ingrese número" required>
          </div>

          <div class="col-md-6">
            <label class="form-label fw-semibold small text-marron">Nombres *</label>
            <input type="text" v-model="reclamacion.nombres" class="form-control form-control-sm" placeholder="Tus nombres" required>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold small text-marron">Apellidos *</label>
            <input type="text" v-model="reclamacion.apellidos" class="form-control form-control-sm" placeholder="Tus apellidos" required>
          </div>

          <div class="col-md-6">
            <label class="form-label fw-semibold small text-marron">Correo Electrónico *</label>
            <input type="email" v-model="reclamacion.email" class="form-control form-control-sm" placeholder="ejemplo@correo.com" required>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold small text-marron">Teléfono / Celular *</label>
            <input type="tel" v-model="reclamacion.telefono" class="form-control form-control-sm" placeholder="912345678" maxlength="9" required>
          </div>

          <div class="col-12">
            <label class="form-label fw-semibold small text-marron">Dirección *</label>
            <input type="text" v-model="reclamacion.direccion" class="form-control form-control-sm" placeholder="Calle, Av., Jirón..." required>
          </div>

          <div class="col-md-4">
            <label class="form-label fw-semibold small text-marron">Departamento</label>
            <input type="text" v-model="reclamacion.departamento" class="form-control form-control-sm bg-light" readonly>
          </div>
          <div class="col-md-4">
            <label class="form-label fw-semibold small text-marron">Provincia</label>
            <input type="text" v-model="reclamacion.provincia" class="form-control form-control-sm bg-light" readonly>
          </div>
          <div class="col-md-4">
            <label class="form-label fw-semibold small text-marron">Distrito</label>
            <input type="text" v-model="reclamacion.distrito" class="form-control form-control-sm bg-light" readonly>
          </div>
        </div>

        <!-- 2. IDENTIFICACIÓN DEL BIEN CONTRATADO -->
        <h5 class="fw-bold text-marron mb-3 border-bottom pb-2">
          2. Identificación del Bien Contratado
        </h5>

        <div class="row g-3 mb-4">
          <div class="col-md-6">
            <label class="form-label fw-semibold small text-marron">Tipo de Bien *</label>
            <div class="d-flex gap-4 mt-2">
              <div class="form-check">
                <input class="form-check-input" type="radio" value="producto" v-model="reclamacion.tipoBien" id="bienProducto">
                <label class="form-check-label small text-marron fw-semibold" for="bienProducto">Producto</label>
              </div>
              <div class="form-check">
                <input class="form-check-input" type="radio" value="servicio" v-model="reclamacion.tipoBien" id="bienServicio">
                <label class="form-check-label small text-marron fw-semibold" for="bienServicio">Servicio</label>
              </div>
            </div>
          </div>

          <div class="col-md-6">
            <label class="form-label fw-semibold small text-marron">Monto Reclamado (S/) (Opcional)</label>
            <input type="number" step="0.01" v-model="reclamacion.montoReclamado" class="form-control form-control-sm" placeholder="Ej. 85.00">
          </div>

          <div class="col-12">
            <label class="form-label fw-semibold small text-marron">Descripción del Producto o Servicio *</label>
            <input type="text" v-model="reclamacion.descripcionBien" class="form-control form-control-sm" placeholder="Ej. Torta de chocolate mediana adquirida en catálogo..." required>
          </div>
        </div>

        <!-- 3. DETALLE DE LA RECLAMACIÓN Y PEDIDO -->
        <h5 class="fw-bold text-marron mb-3 border-bottom pb-2">
          3. Detalle de la Reclamación y Pedido
        </h5>

        <div class="row g-3 mb-4">
          <div class="col-md-12">
            <label class="form-label fw-semibold small text-marron">Tipo de Reclamo *</label>
            <div class="d-flex gap-4 mt-1">
              <div class="form-check">
                <input class="form-check-input" type="radio" value="reclamo" v-model="reclamacion.tipoReclamo" id="tipoReclamo">
                <label class="form-check-label small text-marron" for="tipoReclamo">
                  <strong>Reclamo:</strong> Disconformidad relacionada a los productos o servicios.
                </label>
              </div>
            </div>
            <div class="d-flex gap-4 mt-2">
              <div class="form-check">
                <input class="form-check-input" type="radio" value="queja" v-model="reclamacion.tipoReclamo" id="tipoQueja">
                <label class="form-check-label small text-marron" for="tipoQueja">
                  <strong>Queja:</strong> Malestar o descontento respecto a la atención al público.
                </label>
              </div>
            </div>
          </div>

          <div class="col-12">
            <label class="form-label fw-semibold small text-marron">Detalle del Reclamo o Queja *</label>
            <textarea v-model="reclamacion.detalleReclamo" rows="4" class="form-control form-control-sm" placeholder="Explique detalladamente los hechos..." required></textarea>
          </div>

          <div class="col-12">
            <label class="form-label fw-semibold small text-marron">Pedido o Solicitud del Consumidor *</label>
            <textarea v-model="reclamacion.pedidoCliente" rows="3" class="form-control form-control-sm" placeholder="¿Qué solución espera de parte de Pastelería Diogo?" required></textarea>
          </div>
        </div>

        <!-- NOTA LEGAL -->
        <div class="alert alert-warning-subtle small text-marron rounded-3 p-3 mb-4">
          <i class="bi bi-info-circle-fill text-naranja me-1"></i>
          La formulación del reclamo no impide acudir a otras vías de solución de controversias ni es requisito previo para interponer una denuncia ante el INDECOPI.
        </div>

        <!-- BOTÓN DE ENVÍO -->
        <button type="submit" class="btn btn-naranja w-100 fw-bold py-3 rounded-3 fs-6 shadow-sm d-flex align-items-center justify-content-center gap-2" :disabled="cargando">
          <span v-if="cargando" class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
          <span>{{ cargando ? 'Enviando Reclamo...' : 'Enviar Reclamo Oficial' }}</span>
        </button>

      </form>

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
.style-micro { font-size: 0.72rem; }
.tracking-wide { letter-spacing: 0.05em; }

.alert-warning-subtle {
  background-color: #FFF3CD;
  border: 1px solid #FFE69C;
}
</style>
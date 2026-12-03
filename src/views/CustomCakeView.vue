<script setup>
import { ref, reactive, computed, watch, onMounted, defineAsyncComponent } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import api from '../services/api'
import { normalizarPisos } from '@/data/tortasComunidadData'

const CakeHistoryModal = defineAsyncComponent(() => import('@/components/CakeHistoryModal.vue'))

const router = useRouter()
const cartStore = useCartStore()

// === [NAVEGACIÓN DEL LIBRITO DINÁMICO POR PASOS] ===
const pasoActual = ref(1)
const totalPasos = 5

// === [BISCOCHITO: 5 GIFS POR PASO + GLOBO DE DIÁLOGO] ===
const biscochitoData = [
  {
    paso: 1,
    gif: '/personalizar/conejito/biscochito-paso-1.gif',
    titulo: '1. Elige la ocasión de tu torta',
    frase: '¡Hola! Soy Biscochito. ¡Qué tal, futuro maestro pastelero! Aquí eliges la ocasión: ¿Cumpleaños, Boda, Promoción, Bautizo, Aniversario o Baby Shower? ¡Tú manda, que yo anoto!',
  },
  {
    paso: 2,
    gif: '/personalizar/conejito/biscochito-paso-2.gif',
    titulo: '2. Foto de referencia (motivo principal en la torta)',
    frase: '¡Sube aquí la foto de lo que quieres que vaya en tu torta! Yo saco el prompt principal para ponerlo como protagonista y te aviso cuando esté listo.',
  },
  {
    paso: 3,
    gif: '/personalizar/conejito/biscochito-paso-3.gif',
    titulo: '3. Detalles extra para añadir',
    frase: '¿Quieres sumar algún detalle extra encima de tu torta? Solo presiona las opciones que quieras añadir a tu imagen, ¡sin escribir nada!',
  },
  {
    paso: 4,
    gif: '/personalizar/conejito/biscochito-paso-4.gif',
    titulo: '4. Forma, pisos, decoración y relleno',
    frase: '¡Ahora armamos la base de la torta! Aquí eliges la forma, los pisos, el tamaño (pequeña, mediana o grande), la decoración y el relleno.',
  },
  {
    paso: 5,
    gif: '/personalizar/conejito/biscochito-paso-5.gif',
    titulo: '5. Edad, dedicatoria, fecha y tu nombre',
    frase: '¡Casi lista para salir del horno! Pon la edad si aplica, completa tu dedicatoria, indica la fecha de entrega o recojo y escribe tu nombre para dejarla de lujo.',
  },
]

const biscochitoActual = computed(() => {
  return biscochitoData.find((b) => b.paso === pasoActual.value) || biscochitoData[0]
})

const gifBiscochitoError = ref(false)
const animarDialogo = ref(false)

// === [AVISO DE AYUDA DE BISCOCHITO + AUDIO POR PASO] ===
const mostrarAvisoVoz = ref(true)
const vozActivada = ref(false)
const reproduciendoAudio = ref(false)
let audioActual = null

const detenerAudioBiscochito = () => {
  if (audioActual) {
    audioActual.pause()
    audioActual.currentTime = 0
    audioActual = null
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
  reproduciendoAudio.value = false
}

const hablarConSpeechFallback = (texto) => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    reproduciendoAudio.value = false
    return
  }
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(texto)
  utterance.lang = 'es-PE'
  utterance.rate = 1.02
  utterance.onend = () => {
    reproduciendoAudio.value = false
  }
  utterance.onerror = () => {
    reproduciendoAudio.value = false
  }
  reproduciendoAudio.value = true
  window.speechSynthesis.speak(utterance)
}

const reproducirVozPaso = (pasoObj = biscochitoActual.value) => {
  if (!vozActivada.value || !pasoObj) return
  detenerAudioBiscochito()
  const rutaAudio = `/personalizar/audios/audio-paso-${pasoObj.paso}.mp3`
  const audio = new Audio(rutaAudio)
  audioActual = audio
  reproduciendoAudio.value = true
  audio.onended = () => {
    reproduciendoAudio.value = false
    audioActual = null
  }
  audio.onerror = () => {
    audioActual = null
    hablarConSpeechFallback(pasoObj.frase)
  }
  audio.play().catch(() => {
    audioActual = null
    hablarConSpeechFallback(pasoObj.frase)
  })
}

const responderAvisoVoz = (aceptarAyuda) => {
  mostrarAvisoVoz.value = false
  vozActivada.value = Boolean(aceptarAyuda)
  if (vozActivada.value) {
    reproducirVozPaso(biscochitoActual.value)
  } else {
    detenerAudioBiscochito()
  }
}

const alternarVozBiscochito = () => {
  vozActivada.value = !vozActivada.value
  if (vozActivada.value) {
    reproducirVozPaso(biscochitoActual.value)
  } else {
    detenerAudioBiscochito()
  }
}

watch(
  pasoActual,
  () => {
    gifBiscochitoError.value = false
    animarDialogo.value = false
    requestAnimationFrame(() => {
      animarDialogo.value = true
    })
    if (vozActivada.value && !mostrarAvisoVoz.value) {
      reproducirVozPaso(biscochitoActual.value)
    }
  },
  { immediate: true }
)

// === [OPCIONES DE PERSONALIZACIÓN Y TARIFAS CARGADAS DESDE API] ===
const ocasionesPorDefecto = [
  { id: 'cumpleanos', label: 'Cumpleaños', subtitulo: 'Fiesta y celebración', imagenIcono: '/icon/cumpleanos.png', frasePorDefecto: '¡Feliz Cumpleaños ' },
  { id: 'boda', label: 'Boda', subtitulo: 'Matrimonio y unión', imagenIcono: '/icon/boda.png', frasePorDefecto: '¡Felicidades en su Boda ' },
  { id: 'promocion', label: 'Promoción', subtitulo: 'Graduación y logros', imagenIcono: '/icon/promocion.png', frasePorDefecto: '¡Felicitaciones Promoción ' },
  { id: 'bautizo', label: 'Bautizo', subtitulo: 'Bendición especial', imagenIcono: '/icon/bautizo.png', frasePorDefecto: '¡En tu Bautizo ' },
  { id: 'aniversario', label: 'Aniversario', subtitulo: 'Un año más juntos', imagenIcono: '/icon/aniversario.png', frasePorDefecto: '¡Feliz Aniversario ' },
  { id: 'baby-shower', label: 'Baby Shower', subtitulo: 'Dulce espera', imagenIcono: '/icon/baby-shower.png', frasePorDefecto: '¡Bienvenido ' },
]

const opcionesTematicas = ref([...ocasionesPorDefecto])
const opcionesForma = ref([
  { label: 'Redonda', valor: 'Redonda', radioPreview: '24px' },
  { label: 'Cuadrada', valor: 'Cuadrada', radioPreview: '10px' },
  { label: 'Corazón', valor: 'Corazón', radioPreview: '24px' },
  { label: 'Rectangular', valor: 'Rectangular', radioPreview: '12px' },
])
const opcionesPisos = ref([
  { label: '1 piso', valor: '1 piso', extraPrecio: 0 },
  { label: '2 pisos', valor: '2 pisos', extraPrecio: 35 },
  { label: '3 pisos', valor: '3 pisos', extraPrecio: 70 },
])
const opcionesTamano = ref([
  { label: 'Torta pequeña', categoriaTamano: 'Pequeña', porciones: '8-10 porciones', valor: 'Pequeña', precio: 45 },
  { label: 'Torta mediana', categoriaTamano: 'Mediana', porciones: '15-20 porciones', valor: 'Mediana', precio: 65 },
  { label: 'Torta grande', categoriaTamano: 'Grande', porciones: '25-30 porciones', valor: 'Grande', precio: 90 },
])
const opcionesDecoracion = ref([
  { label: 'Chocolate', valor: 'Chocolate' },
  { label: 'Buttercream', valor: 'Buttercream' },
  { label: 'Fondant', valor: 'Fondant' },
  { label: 'Otro', valor: 'Otro' },
])
const opcionesRelleno = ref([
  { label: 'Manjar', valor: 'Manjar' },
  { label: 'Fudge', valor: 'Fudge' },
  { label: 'Fresa', valor: 'Fresa' },
  { label: 'Otro', valor: 'Otro' },
])
const chipsSugerenciasApi = ref([
  'Esferas decorativas',
  'Detalles con brillo o grageas',
  'Bordes prolijos en los lados altos',
  'Estrellas y detalles extra',
  'Acabado limpio de pastelería',
])

const precioServidor = ref(0)
const tematicaSeleccionada = ref('cumpleanos')

const tematicaActualObj = computed(() => {
  return (
    opcionesTematicas.value.find((t) => t.id === tematicaSeleccionada.value) ||
    opcionesTematicas.value[0] ||
    ocasionesPorDefecto[0]
  )
})

const tituloFotoPaso2 = computed(() => {
  if (tematicaSeleccionada.value === 'cumpleanos') return 'Sube la foto de lo que quieres que vaya en tu torta (motivo principal)'
  if (tematicaSeleccionada.value === 'boda') return 'Sube la foto del motivo principal que quieres para tu torta de boda'
  if (tematicaSeleccionada.value === 'promocion') return 'Sube la foto del motivo principal que quieres para tu torta de promoción'
  if (tematicaSeleccionada.value === 'bautizo') return 'Sube la foto del motivo principal que quieres para tu torta de bautizo'
  if (tematicaSeleccionada.value === 'aniversario') return 'Sube la foto del motivo principal que quieres para tu torta de aniversario'
  return 'Sube la foto del motivo principal que quieres para tu torta de Baby Shower'
})

// === [ESTADO DE FOTO, CARGANDO Y PROMPT EXTRAÍDO EDITABLE] ===
const fotoReferenciaFile = ref(null)
const fotoReferenciaPreview = ref('')
const fotoReferenciaNombre = ref('')
const inputArchivoRef = ref(null)
const arrastrandoEnPaso = ref(false)
const arrastrandoSobrePreview = ref(false)

const extrayendoPrompt = ref(false)
const promptExtraido = ref('')
const promptListo = ref(false)
const editandoPrompt = ref(false)

const resumirTextoCorto = (texto = '', maxLen = 160) => {
  const limpio = String(texto || '')
    .replace(/\*+/g, '')
    .replace(/\b\d+\)\s*|\b\d+\.\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (limpio.length <= maxLen) return limpio
  const corte = limpio.slice(0, maxLen)
  const ultimoEspacio = corte.lastIndexOf(' ')
  return `${ultimoEspacio > 40 ? corte.slice(0, ultimoEspacio) : corte}...`
}

// === [DETALLES ADICIONALES: SOLO OPCIONES PRESIONABLES] ===
const chipsSeleccionados = ref([])
const chipsDinamicos = computed(() => chipsSugerenciasApi.value)

const toggleChipAdicional = (chip) => {
  const idx = chipsSeleccionados.value.indexOf(chip)
  if (idx >= 0) {
    chipsSeleccionados.value.splice(idx, 1)
  } else {
    chipsSeleccionados.value.push(chip)
  }
}

const detalleCombinadoCliente = computed(() => chipsSeleccionados.value.join(', '))

// === [FORMA, PISOS, DECORACIÓN Y RELLENO] ===
const configuracion = reactive({
  forma: 'Redonda',
  pisos: '1 piso',
  tamano: 'Mediana',
  decoracion: 'Chocolate',
  relleno: 'Manjar',
})
const decoracionPersonalizada = ref('')
const rellenoPersonalizado = ref('')

const formaActualObj = computed(
  () => opcionesForma.value.find((f) => f.valor === configuracion.forma) || opcionesForma.value[0] || { label: configuracion.forma, valor: configuracion.forma, radioPreview: '24px' }
)
const pisosActualObj = computed(
  () => opcionesPisos.value.find((p) => p.valor === configuracion.pisos) || opcionesPisos.value[0] || { label: configuracion.pisos, valor: configuracion.pisos, extraPrecio: 0 }
)
const tamanoActualObj = computed(
  () => opcionesTamano.value.find((t) => t.valor === configuracion.tamano) || opcionesTamano.value[0] || { label: configuracion.tamano, categoriaTamano: configuracion.tamano, porciones: '', valor: configuracion.tamano, precio: 65 }
)

const decoracionFinal = computed(() => {
  if (configuracion.decoracion === 'Otro') {
    return decoracionPersonalizada.value.trim() || 'Decoración especial'
  }
  return configuracion.decoracion
})

const rellenoFinal = computed(() => {
  if (configuracion.relleno === 'Otro') {
    return rellenoPersonalizado.value.trim() || 'Relleno especial'
  }
  return configuracion.relleno
})

const calcularPrecioEstimadoLocal = () => {
  const baseTamano = Number(tamanoActualObj.value?.precio ?? 65)
  const extraPiso = Number(pisosActualObj.value?.extraPrecio ?? 0)
  return Math.max(0, baseTamano + extraPiso)
}

const actualizarPrecioDesdeBackend = async () => {
  precioServidor.value = calcularPrecioEstimadoLocal()
  try {
    const res = await api.post('/cakes/quote', {
      pisos: configuracion.pisos,
      tamano: configuracion.tamano,
      tematica: tematicaSeleccionada.value,
      guide_prompt: resumirTextoCorto(promptExtraido.value, 220),
    })
    const data = res.data?.data ?? res.data
    if (typeof data?.precio === 'number') {
      precioServidor.value = data.precio
    }
    if (Array.isArray(data?.sugerencias) && data.sugerencias.length > 0) {
      chipsSugerenciasApi.value = data.sugerencias
      chipsSeleccionados.value = chipsSeleccionados.value.filter((c) => data.sugerencias.includes(c))
    }
  } catch {
    // Mantiene el cálculo estimado local si /cakes/quote aún no está disponible
  }
}

const precioCalculado = computed(() => Number(precioServidor.value || 0))

watch(
  [() => configuracion.pisos, () => configuracion.tamano, tematicaSeleccionada, promptExtraido],
  () => {
    actualizarPrecioDesdeBackend()
  }
)

watch(editandoPrompt, (estaEditando) => {
  if (!estaEditando && promptExtraido.value.trim()) {
    actualizarPrecioDesdeBackend()
  }
})

const normalizarCategoria = (cat = '') =>
  String(cat)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()

const inferirCategoriaTamano = (texto = '') => {
  const norm = normalizarCategoria(texto)
  if (norm.includes('pequen') || norm.includes('mini')) return 'Pequeña'
  if (norm.includes('grand') || norm.includes('familiar')) return 'Grande'
  return 'Mediana'
}

const cargarOpcionesPersonalizacion = async () => {
  try {
    const res = await api.get('/customization-options')
    const raw = res.data?.data ?? res.data
    if (Array.isArray(raw)) {
      const tematicasApi = raw
        .filter((item) => ['ocasion', 'ocasiones', 'tematica', 'tematicas'].includes(normalizarCategoria(item.category)))
        .map((item) => {
          const label = item.name ?? item.label ?? 'Cumpleaños'
          const id = label
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
          return {
            id,
            label,
            subtitulo: item.subtitulo ?? '',
            imagenIcono: item.imagenIcono ?? '/personalizar/infantil.png',
            frasePorDefecto: `¡Feliz ${label} `,
          }
        })
      opcionesTematicas.value = tematicasApi.length > 0 ? tematicasApi : [...ocasionesPorDefecto]

      const formasApi = raw
        .filter((item) => ['forma', 'formas'].includes(normalizarCategoria(item.category)))
        .map((item) => ({
          label: item.name ?? item.label,
          valor: item.name ?? item.valor,
          radioPreview: item.radioPreview ?? '24px',
        }))
      if (formasApi.length > 0) opcionesForma.value = formasApi

      const pisosApi = raw
        .filter((item) => ['piso', 'pisos'].includes(normalizarCategoria(item.category)))
        .map((item) => ({
          label: item.name ?? item.label,
          valor: item.name ?? item.valor,
          extraPrecio: Number(item.extra_price ?? item.extraPrecio ?? 0),
        }))
      if (pisosApi.length > 0) opcionesPisos.value = pisosApi

      const tamanosApi = raw
        .filter((item) => ['tamano', 'tamanos', 'tamaño', 'tamaños'].includes(normalizarCategoria(item.category)))
        .map((item) => {
          const rawLabel = item.name ?? item.label ?? 'Mediana'
          const catTamano = inferirCategoriaTamano(rawLabel)
          const labelConPrefijo = /^torta\s+/i.test(rawLabel)
            ? rawLabel
            : `Torta ${rawLabel.charAt(0).toLowerCase()}${rawLabel.slice(1)}`
          return {
            label: labelConPrefijo,
            categoriaTamano: catTamano,
            porciones: item.porciones ?? '',
            valor: item.valor ?? rawLabel,
            precio: Number(item.extra_price ?? item.precio ?? 0),
          }
        })
      if (tamanosApi.length > 0) opcionesTamano.value = tamanosApi

      const decoracionesApi = raw
        .filter((item) => ['decoracion', 'decoraciones'].includes(normalizarCategoria(item.category)))
        .map((item) => ({
          label: item.name ?? item.label,
          valor: item.name ?? item.valor,
        }))
      if (decoracionesApi.length > 0) {
        const tieneOtro = decoracionesApi.some((d) => normalizarCategoria(d.valor) === 'otro')
        opcionesDecoracion.value = tieneOtro
          ? decoracionesApi
          : [...decoracionesApi, { label: 'Otro', valor: 'Otro' }]
      }

      const rellenosApi = raw
        .filter((item) => ['relleno', 'rellenos'].includes(normalizarCategoria(item.category)))
        .map((item) => ({
          label: item.name ?? item.label,
          valor: item.name ?? item.valor,
        }))
      if (rellenosApi.length > 0) {
        const tieneOtro = rellenosApi.some((r) => normalizarCategoria(r.valor) === 'otro')
        opcionesRelleno.value = tieneOtro
          ? rellenosApi
          : [...rellenosApi, { label: 'Otro', valor: 'Otro' }]
      }
    } else {
      const data = raw ?? {}
      opcionesTematicas.value =
        Array.isArray(data.tematicas) && data.tematicas.length > 0 ? data.tematicas : [...ocasionesPorDefecto]
      if (Array.isArray(data.formas) && data.formas.length > 0) opcionesForma.value = data.formas
      if (Array.isArray(data.pisos) && data.pisos.length > 0) opcionesPisos.value = data.pisos
      if (Array.isArray(data.tamanos) && data.tamanos.length > 0) {
        opcionesTamano.value = data.tamanos.map((t) => {
          const rawLabel = t.name ?? t.label ?? t.valor ?? 'Mediana'
          const catTamano = t.categoriaTamano ?? inferirCategoriaTamano(rawLabel)
          const labelConPrefijo = /^torta\s+/i.test(rawLabel)
            ? rawLabel
            : `Torta ${rawLabel.charAt(0).toLowerCase()}${rawLabel.slice(1)}`
          return {
            ...t,
            label: labelConPrefijo,
            categoriaTamano: catTamano,
            valor: t.valor ?? rawLabel,
            precio: Number(t.extra_price ?? t.precio ?? 0),
          }
        })
      }
      if (Array.isArray(data.decoraciones) && data.decoraciones.length > 0) {
        const tieneOtro = data.decoraciones.some((d) => normalizarCategoria(d.valor) === 'otro')
        opcionesDecoracion.value = tieneOtro
          ? data.decoraciones
          : [...data.decoraciones, { label: 'Otro', valor: 'Otro' }]
      }
      if (Array.isArray(data.rellenos) && data.rellenos.length > 0) {
        const tieneOtro = data.rellenos.some((r) => normalizarCategoria(r.valor) === 'otro')
        opcionesRelleno.value = tieneOtro
          ? data.rellenos
          : [...data.rellenos, { label: 'Otro', valor: 'Otro' }]
      }
      if (Array.isArray(data.sugerencias) && data.sugerencias.length > 0) {
        chipsSugerenciasApi.value = data.sugerencias
      }
    }

    if (opcionesTematicas.value.length > 0 && !opcionesTematicas.value.some((t) => t.id === tematicaSeleccionada.value)) {
      tematicaSeleccionada.value = opcionesTematicas.value[0].id
    }
    if (opcionesForma.value.length > 0 && !opcionesForma.value.some((f) => f.valor === configuracion.forma)) {
      configuracion.forma = opcionesForma.value[0].valor
    }
    if (opcionesPisos.value.length > 0 && !opcionesPisos.value.some((p) => p.valor === configuracion.pisos)) {
      configuracion.pisos = opcionesPisos.value[0].valor
    }
    if (opcionesTamano.value.length > 0 && !opcionesTamano.value.some((t) => t.valor === configuracion.tamano)) {
      configuracion.tamano = opcionesTamano.value[0].valor
    }
    if (opcionesDecoracion.value.length > 0 && !opcionesDecoracion.value.some((d) => d.valor === configuracion.decoracion)) {
      configuracion.decoracion = opcionesDecoracion.value[0].valor
    }
    if (opcionesRelleno.value.length > 0 && !opcionesRelleno.value.some((r) => r.valor === configuracion.relleno)) {
      configuracion.relleno = opcionesRelleno.value[0].valor
    }

    await actualizarPrecioDesdeBackend()
  } catch (err) {
    console.error('Error al cargar opciones de personalización:', err)
    precioServidor.value = calcularPrecioEstimadoLocal()
  }
}

// === [EDAD, DEDICATORIA, FECHA ENTREGA Y NOMBRE] ===
const edadCliente = ref('')
const saludoPredeterminado = ref('¡Feliz Cumpleaños ')
const nombreHomenajeado = ref('')
const sinDedicatoria = ref(false)
const fechaEntrega = ref('')
const nombreCreador = ref('')

watch(
  tematicaSeleccionada,
  () => {
    if (!sinDedicatoria.value && tematicaActualObj.value?.frasePorDefecto !== undefined) {
      saludoPredeterminado.value = tematicaActualObj.value.frasePorDefecto
    }
  },
  { immediate: true }
)

const usarOtraOcasionLibre = () => {
  sinDedicatoria.value = false
  saludoPredeterminado.value = ''
}
const activarSinDedicatoria = () => {
  sinDedicatoria.value = true
  saludoPredeterminado.value = ''
  nombreHomenajeado.value = ''
}
const restaurarSaludoOcasion = () => {
  sinDedicatoria.value = false
  saludoPredeterminado.value = tematicaActualObj.value.frasePorDefecto || ''
}

const dedicatoriaCompleta = computed(() => {
  if (sinDedicatoria.value) return ''
  const saludo = saludoPredeterminado.value.trim()
  const nombre = nombreHomenajeado.value.trim()
  if (!saludo && !nombre) return ''
  if (!nombre) return saludo
  return `${saludo} ${nombre}!`.replace(/!+$/, '!')
})

// === [GENERACIÓN CON IA, RESUMEN TRAS GENERAR E HISTORIAL DESDE BD] ===
const cargandoIA = ref(false)
const disenoGenerado = ref(false)
const imagenGeneradaUrl = ref('')
const resumenGenerado = ref(null)
const mensajeError = ref('')
const mostrarModalAdvertencia = ref(false)
const mostrarModalHistorial = ref(false)

const historialTortasUsuarios = ref([])
const cargandoHistorial = ref(false)
const errorHistorial = ref('')

const resolverImagenProducto = (ruta) => {
  if (!ruta) return '/images/torta_fresa.jpg'
  if (ruta.startsWith('http://') || ruta.startsWith('https://') || ruta.startsWith('data:')) {
    return ruta
  }
  const limpia = ruta.replace(/^\/+/, '')
  return limpia.startsWith('storage/') ? `/${limpia}` : `/${limpia}`
}

const mapearTortaHistorial = (item, idx = 0) => {
  const pisosNum = normalizarPisos(item.pisos)
  return {
    id: item.id ?? `bd-${idx}`,
    usuario: item.usuario || item.usuario_nombre || item.user_name || item.cliente || 'Cliente Diogo',
    titulo: item.titulo || item.tematica || 'Torta personalizada',
    tematica: item.tematica || 'Cumpleaños',
    forma: item.forma || 'Redonda',
    pisos: pisosNum,
    tamano: item.tamano || item.size || 'Mediana',
    sabor: item.sabor || item.decoracion || 'Chocolate',
    relleno: item.relleno || 'Manjar',
    especificaciones: item.especificaciones || '',
    guide_prompt: item.guide_prompt || item.prompt || '',
    dedicatoria: item.dedicatoria || '',
    precio: Number(item.precio ?? item.price ?? 0),
    reutilizaciones: Number(item.reutilizaciones ?? item.reutilizaciones_count ?? 0),
    es_top_premio: Boolean(item.es_top_premio ?? item.premio_otorgado ?? false),
    premio_texto: item.premio_texto || '',
    imagen: resolverImagenProducto(item.imagen || item.image_url || item.foto_url),
  }
}

const cargarHistorialUsuarios = async () => {
  cargandoHistorial.value = true
  errorHistorial.value = ''
  const endpoints = ['/cakes/history', '/cakes/community', '/cakes']
  for (const ep of endpoints) {
    try {
      const res = await api.get(ep)
      const lista = Array.isArray(res.data) ? res.data : res.data?.data || res.data?.cakes || []
      if (Array.isArray(lista)) {
        historialTortasUsuarios.value = lista.map((item, idx) => mapearTortaHistorial(item, idx))
        cargandoHistorial.value = false
        return
      }
    } catch {
      // Intenta el siguiente endpoint disponible
    }
  }
  historialTortasUsuarios.value = []
  errorHistorial.value = 'No se pudo consultar el historial de tortas desde el servidor.'
  cargandoHistorial.value = false
}

onMounted(async () => {
  await cargarOpcionesPersonalizacion()
  await cargarHistorialUsuarios()
})

const registrarReutilizacionEnServidor = async (tortaItem) => {
  if (!tortaItem?.id || String(tortaItem.id).startsWith('bd-')) return null
  try {
    const res = await api.post(`/cakes/${tortaItem.id}/reuse`)
    await cargarHistorialUsuarios()
    return res.data || null
  } catch {
    return null
  }
}

const seleccionarTortaHistorial = async (tortaItem) => {
  await registrarReutilizacionEnServidor(tortaItem)
  if (opcionesForma.value.some((f) => f.valor === tortaItem.forma)) {
    configuracion.forma = tortaItem.forma
  }
  const numPisos = normalizarPisos(tortaItem.pisos)
  const etiquetaPisos = `${numPisos} ${numPisos === 1 ? 'piso' : 'pisos'}`
  if (opcionesPisos.value.some((p) => p.valor === etiquetaPisos)) {
    configuracion.pisos = etiquetaPisos
  }
  if (opcionesTamano.value.some((t) => t.valor === tortaItem.tamano)) {
    configuracion.tamano = tortaItem.tamano
  }
  if (opcionesDecoracion.value.some((d) => d.valor === tortaItem.sabor)) {
    configuracion.decoracion = tortaItem.sabor
  } else if (tortaItem.sabor) {
    configuracion.decoracion = 'Otro'
    decoracionPersonalizada.value = tortaItem.sabor
  }
  if (opcionesRelleno.value.some((r) => r.valor === tortaItem.relleno)) {
    configuracion.relleno = tortaItem.relleno
  } else if (tortaItem.relleno) {
    configuracion.relleno = 'Otro'
    rellenoPersonalizado.value = tortaItem.relleno
  }
  if (tortaItem.guide_prompt) {
    promptExtraido.value = resumirTextoCorto(tortaItem.guide_prompt, 220)
    promptListo.value = true
  }
  if (tortaItem.especificaciones) {
    chipsSeleccionados.value = tortaItem.especificaciones
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  }
  imagenGeneradaUrl.value = tortaItem.imagen
  disenoGenerado.value = false
  resumenGenerado.value = null
  mostrarModalHistorial.value = false
  pasoActual.value = 3
}

const agregarDirectoDesdeHistorial = async (tortaItem) => {
  await registrarReutilizacionEnServidor(tortaItem)
  const item = {
    id: `torta-hist-${Date.now()}`,
    nombre: `${tortaItem.titulo} · ${tortaItem.sabor} / ${tortaItem.relleno} (De: ${tortaItem.usuario})`,
    precio: Number(tortaItem.precio || 0),
    cantidad: 1,
    imagen: tortaItem.imagen,
    esPersonalizada: true,
    tipo: 'personalizada',
  }
  if (cartStore.addToCart) {
    cartStore.addToCart(item)
  } else if (cartStore.items) {
    cartStore.items.push(item)
  }
  mostrarModalHistorial.value = false
  router.push('/carrito')
}

const imagenVistaPrevia = computed(() => {
  return imagenGeneradaUrl.value || fotoReferenciaPreview.value || ''
})

// === [SUBIDA DE FOTO Y EXTRACCIÓN AUTOMÁTICA DEL PROMPT] ===
const abrirSelectorFoto = () => {
  if (inputArchivoRef.value) inputArchivoRef.value.click()
}

const extraerPromptDeFoto = async (file) => {
  extrayendoPrompt.value = true
  promptListo.value = false
  editandoPrompt.value = false
  promptExtraido.value = ''
  mensajeError.value = ''
  chipsSeleccionados.value = []
  try {
    const formData = new FormData()
    formData.append('foto_guia_tematica', file)
    formData.append('contexto', tematicaActualObj.value.label)
    const res = await api.post('/cakes/extract-guide-prompt', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    const extraido = resumirTextoCorto(res.data?.guide_prompt || '', 220)
    promptExtraido.value = extraido || `Motivo principal de ${file.name} para ${tematicaActualObj.value.label}`
    promptListo.value = true
  } catch (error) {
    console.error('Error al extraer prompt:', error)
    promptExtraido.value = `Motivo principal (${file.name}) para ${tematicaActualObj.value.label}`
    promptListo.value = true
  } finally {
    extrayendoPrompt.value = false
  }
}

const procesarArchivo = async (file) => {
  if (!file) return
  if (!file.type.startsWith('image/')) {
    mensajeError.value = 'Selecciona una imagen válida (JPG, PNG o WEBP).'
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    mensajeError.value = 'La imagen no debe superar los 5 MB.'
    return
  }
  mensajeError.value = ''
  fotoReferenciaFile.value = file
  fotoReferenciaNombre.value = file.name
  imagenGeneradaUrl.value = ''
  disenoGenerado.value = false
  resumenGenerado.value = null
  const reader = new FileReader()
  reader.onload = (e) => {
    fotoReferenciaPreview.value = e.target?.result || ''
  }
  reader.readAsDataURL(file)
  await extraerPromptDeFoto(file)
}

const onSeleccionarArchivo = (event) => {
  const file = event.target.files?.[0]
  procesarArchivo(file)
}

const onDropFoto = (event) => {
  arrastrandoEnPaso.value = false
  arrastrandoSobrePreview.value = false
  const file = event.dataTransfer?.files?.[0]
  if (file) procesarArchivo(file)
}

const quitarFoto = () => {
  fotoReferenciaFile.value = null
  fotoReferenciaPreview.value = ''
  fotoReferenciaNombre.value = ''
  promptExtraido.value = ''
  promptListo.value = false
  editandoPrompt.value = false
  extrayendoPrompt.value = false
  chipsSeleccionados.value = []
  if (inputArchivoRef.value) inputArchivoRef.value.value = ''
}

// === [NAVEGACIÓN ENTRE PASOS] ===
const siguientePaso = () => {
  mensajeError.value = ''
  if (extrayendoPrompt.value) {
    mensajeError.value = 'Espera a que termine de extraerse el prompt de tu foto.'
    return
  }
  if (pasoActual.value < totalPasos) pasoActual.value += 1
}

const anteriorPaso = () => {
  mensajeError.value = ''
  if (pasoActual.value > 1) pasoActual.value -= 1
}

const irAPaso = (destino) => {
  mensajeError.value = ''
  if (extrayendoPrompt.value) {
    mensajeError.value = 'Espera a que termine de extraerse el prompt de tu foto.'
    return
  }
  pasoActual.value = destino
}

// === [GENERAR DISEÑO FINAL CON IA] ===
const generarDisenoIA = async () => {
  mensajeError.value = ''
  if (extrayendoPrompt.value) {
    mensajeError.value = 'Espera a que termine de extraerse el prompt de tu foto.'
    return
  }
  cargandoIA.value = true
  try {
    const motivoLimpio = resumirTextoCorto(promptExtraido.value, 220)
    const partesTema = [
      `Ocasion: ${tematicaActualObj.value.label}`,
      `Forma: ${configuracion.forma}`,
      `Pisos: ${configuracion.pisos}`,
      `Tamano de torta: ${tamanoActualObj.value.label} (${tamanoActualObj.value.categoriaTamano})`,
      `Decoracion: ${decoracionFinal.value}`,
      `Relleno: ${rellenoFinal.value}`,
      motivoLimpio ? `Motivo principal de la foto: ${motivoLimpio}` : '',
      detalleCombinadoCliente.value ? `Detalles extra añadidos: ${detalleCombinadoCliente.value}` : '',
      edadCliente.value.trim() ? `Edad o numero: ${edadCliente.value.trim()}` : '',
      fechaEntrega.value ? `Fecha de entrega o recojo: ${fechaEntrega.value}` : '',
    ].filter(Boolean)

    const formData = new FormData()
    formData.append('tematica', partesTema.join('. '))
    formData.append('forma', configuracion.forma)
    formData.append('pisos', configuracion.pisos)
    formData.append('tamano', configuracion.tamano)
    formData.append('sabor', decoracionFinal.value)
    formData.append('relleno', rellenoFinal.value)
    formData.append('edad_fecha', edadCliente.value.trim())
    formData.append('dedicatoria', dedicatoriaCompleta.value)
    formData.append('especificaciones', detalleCombinadoCliente.value)
    if (nombreCreador.value.trim()) {
      formData.append('usuario_nombre', nombreCreador.value.trim())
    }
    if (fechaEntrega.value) {
      formData.append('fecha_entrega', fechaEntrega.value)
    }
    if (motivoLimpio) {
      formData.append('guide_prompt', motivoLimpio)
    }
    if (fotoReferenciaFile.value) {
      formData.append('foto_referencia', fotoReferenciaFile.value)
      formData.append('foto_guia_tematica', fotoReferenciaFile.value)
    }

    const res = await api.post('/cakes/generate', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })

    const url = res.data?.image_url
    if (!url) throw new Error('No se recibió una imagen generada.')

    imagenGeneradaUrl.value = url
    disenoGenerado.value = true

    const precioFinal = Number(res.data?.cake?.precio ?? precioCalculado.value)
    if (precioFinal > 0) {
      precioServidor.value = precioFinal
    }

    resumenGenerado.value = {
      ocasion: tematicaActualObj.value.label,
      forma: configuracion.forma,
      pisos: configuracion.pisos,
      tamano: tamanoActualObj.value.label,
      decoracion: decoracionFinal.value,
      relleno: rellenoFinal.value,
      motivoFoto: resumirTextoCorto(motivoLimpio, 160),
      adicionales: detalleCombinadoCliente.value,
      edad: edadCliente.value.trim(),
      dedicatoria: dedicatoriaCompleta.value,
      fechaEntrega: fechaEntrega.value,
      creador: nombreCreador.value.trim(),
      precio: precioFinal,
    }

    let tortaGuardada = res.data?.cake ? mapearTortaHistorial(res.data.cake) : null
    if (!tortaGuardada) {
      const saveRes = await api.post('/cakes', {
        usuario_nombre: nombreCreador.value.trim() || 'Cliente Diogo',
        titulo: `Torta ${tematicaActualObj.value.label} · ${configuracion.pisos}`,
        tematica: tematicaActualObj.value.label,
        forma: configuracion.forma,
        pisos: normalizarPisos(configuracion.pisos),
        tamano: configuracion.tamano,
        sabor: decoracionFinal.value,
        relleno: rellenoFinal.value,
        especificaciones: detalleCombinadoCliente.value || null,
        guide_prompt: motivoLimpio || null,
        dedicatoria: dedicatoriaCompleta.value || null,
        precio: precioFinal,
        image_url: url,
        compartida_comunidad: true,
      })
      if (saveRes.data?.data) {
        tortaGuardada = mapearTortaHistorial(saveRes.data.data)
      }
    }

    if (tortaGuardada) {
      historialTortasUsuarios.value = [
        tortaGuardada,
        ...historialTortasUsuarios.value.filter((t) => t.id !== tortaGuardada.id),
      ]
      errorHistorial.value = ''
    }

    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (err) {
    mensajeError.value = err.response?.data?.message || err.message || 'No se pudo generar la torta.'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } finally {
    cargandoIA.value = false
  }
}

const confirmarAgregarCarrito = async () => {
  const creador = nombreCreador.value.trim() || nombreHomenajeado.value.trim() || 'Cliente'
  const titulo = `Torta ${tematicaActualObj.value.label} · ${configuracion.forma} · ${configuracion.pisos} (${tamanoActualObj.value.label})`
  const extraEntrega = fechaEntrega.value ? ` [Entrega: ${fechaEntrega.value}]` : ''
  const textoFinal = dedicatoriaCompleta.value
    ? `${titulo} - "${dedicatoriaCompleta.value}"${extraEntrega}`
    : `${titulo}${extraEntrega}`

  const item = {
    id: `torta-ia-${Date.now()}`,
    nombre: `${textoFinal} (Para: ${creador})`,
    precio: precioCalculado.value,
    cantidad: 1,
    imagen: imagenVistaPrevia.value,
    esPersonalizada: true,
    tipo: 'personalizada',
  }

  if (cartStore.addToCart) {
    cartStore.addToCart(item)
  } else if (cartStore.items) {
    cartStore.items.push(item)
  }
  mostrarModalAdvertencia.value = false
  router.push('/carrito')
}

const reiniciarTodo = () => {
  detenerAudioBiscochito()
  pasoActual.value = 1
  if (opcionesTematicas.value.length > 0) {
    tematicaSeleccionada.value = opcionesTematicas.value[0].id
  }
  quitarFoto()
  if (opcionesForma.value.length > 0) configuracion.forma = opcionesForma.value[0].valor
  if (opcionesPisos.value.length > 0) configuracion.pisos = opcionesPisos.value[0].valor
  if (opcionesTamano.value.length > 0) configuracion.tamano = opcionesTamano.value[0].valor
  if (opcionesDecoracion.value.length > 0) configuracion.decoracion = opcionesDecoracion.value[0].valor
  if (opcionesRelleno.value.length > 0) configuracion.relleno = opcionesRelleno.value[0].valor
  decoracionPersonalizada.value = ''
  rellenoPersonalizado.value = ''
  edadCliente.value = ''
  sinDedicatoria.value = false
  saludoPredeterminado.value = tematicaActualObj.value?.frasePorDefecto || ''
  nombreHomenajeado.value = ''
  fechaEntrega.value = ''
  nombreCreador.value = ''
  imagenGeneradaUrl.value = ''
  disenoGenerado.value = false
  resumenGenerado.value = null
  mensajeError.value = ''
  actualizarPrecioDesdeBackend()
}
</script>

<template>
  <section class="disena-torta py-4 bg-crema-suave min-vh-100">
    <div class="container" style="max-width: 1080px;">
      <!-- CABECERA -->
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h2 class="fw-black text-marron m-0">Diseña tu Torta paso a paso</h2>
          <p class="text-muted small m-0">Biscochito te acompaña dentro de cada página para armar tu torta</p>
        </div>
        <div class="d-flex flex-wrap align-items-center gap-2">
          <button
            type="button"
            class="btn btn-sm rounded-pill px-3 fw-bold shadow-sm"
            :class="vozActivada ? 'btn-naranja text-white' : 'btn-outline-secondary'"
            @click="alternarVozBiscochito"
          >
            {{ vozActivada ? '🔊 Voz activa' : '🔇 Voz apagada' }}
          </button>
          <button
            type="button"
            class="btn btn-sm btn-marron-oscuro text-white rounded-pill px-3 fw-bold shadow-sm"
            @click="mostrarModalHistorial = true; if (historialTortasUsuarios.length === 0) cargarHistorialUsuarios()"
          >
            Historial de tortas hechas por usuarios
          </button>
        </div>
      </div>

      <input
        ref="inputArchivoRef"
        type="file"
        accept="image/*"
        class="d-none"
        @change="onSeleccionarArchivo"
      >

      <div v-if="mensajeError" class="alert alert-danger rounded-3 shadow-sm border-0 mb-3" role="alert">
        <strong>{{ mensajeError }}</strong>
      </div>

      <div class="row g-4 align-items-start">
        <!-- IZQUIERDA: VISTA PREVIA + RESUMEN TRAS GENERAR + PRECIO -->
        <div class="col-12 col-lg-5 lg-sticky-preview">
          <div
            class="card border-0 shadow-sm p-3 p-md-4 rounded-4 bg-white drop-zone-card"
            :class="{ 'drop-zone-activa': arrastrandoSobrePreview }"
            @dragover.prevent="arrastrandoSobrePreview = true"
            @dragleave.prevent="arrastrandoSobrePreview = false"
            @drop.prevent="onDropFoto"
          >
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="badge bg-rosa-suave text-marron px-3 py-1 rounded-pill style-micro fw-bold">
                {{ tematicaActualObj.label }} · {{ configuracion.pisos }} · {{ tamanoActualObj.label }}
              </span>
              <button
                type="button"
                class="btn btn-sm btn-link text-muted p-0 style-micro text-decoration-none"
                @click="reiniciarTodo"
              >
                Reiniciar
              </button>
            </div>

            <div
              class="marco-preview-ia overflow-hidden border position-relative d-flex align-items-center justify-content-center p-2"
              :style="{ borderRadius: formaActualObj.radioPreview }"
            >
              <img
                v-if="imagenVistaPrevia"
                :src="imagenVistaPrevia"
                @error="(e) => { e.target.src = '/images/torta_fresa.jpg' }"
                alt="Vista previa de torta"
                class="w-100 h-auto"
              >
              <div v-else class="text-center px-3 py-5 text-muted small">
                <div class="fw-bold text-marron mb-1">Tu vista previa aparecerá aquí</div>
                Sube la foto del motivo principal o genera tu torta.
              </div>
              <div v-if="cargandoIA" class="loading-overlay d-flex flex-column align-items-center justify-content-center">
                <div class="spinner-border text-naranja mb-2" role="status"></div>
                <span class="fw-bold text-marron small">Creando tu torta...</span>
              </div>
            </div>

            <!-- MINIATURA DEL MOTIVO IMPORTADO CUANDO YA SE GENERÓ LA TORTA -->
            <div
              v-if="disenoGenerado && fotoReferenciaPreview"
              class="d-flex align-items-center gap-2 mt-3 p-2 rounded-3 bg-crema-suave border"
            >
              <img
                :src="fotoReferenciaPreview"
                alt="Motivo de foto importada"
                class="rounded-2 border flex-shrink-0"
                style="width: 44px; height: 44px; object-fit: cover;"
              >
              <div class="min-w-0 flex-grow-1">
                <div class="style-micro fw-bold text-marron">Motivo de tu foto importada</div>
                <div class="style-micro text-muted text-truncate">{{ fotoReferenciaNombre }}</div>
              </div>
            </div>

            <div v-if="disenoGenerado && resumenGenerado" class="resumen-generado p-3 rounded-3 border mt-3">
              <div class="style-micro fw-bold text-naranja text-uppercase mb-1">Resumen de tu torta generada</div>
              <div class="small text-marron fw-bold">
                {{ resumenGenerado.ocasion }} · {{ resumenGenerado.forma }} · {{ resumenGenerado.pisos }} · {{ resumenGenerado.tamano }}
              </div>
              <div class="style-micro text-marron mt-1">
                Decoración: <strong>{{ resumenGenerado.decoracion }}</strong> · Relleno: <strong>{{ resumenGenerado.relleno }}</strong>
              </div>
              <div v-if="resumenGenerado.motivoFoto" class="style-micro text-muted mt-1">
                Motivo principal (foto): {{ resumenGenerado.motivoFoto }}
              </div>
              <div v-if="resumenGenerado.adicionales" class="style-micro text-muted mt-1">
                Detalles extra: {{ resumenGenerado.adicionales }}
              </div>
              <div v-if="resumenGenerado.edad || resumenGenerado.dedicatoria" class="style-micro text-muted mt-1">
                {{ resumenGenerado.edad ? `Edad: ${resumenGenerado.edad}` : '' }}
                {{ resumenGenerado.dedicatoria ? `· "${resumenGenerado.dedicatoria}"` : '' }}
              </div>
              <div v-if="resumenGenerado.fechaEntrega" class="style-micro text-muted mt-1">
                Fecha de entrega/recojo: {{ resumenGenerado.fechaEntrega }}
              </div>
              <div v-if="resumenGenerado.creador" class="style-micro text-muted mt-1">
                Pedido por: {{ resumenGenerado.creador }}
              </div>
            </div>

            <div class="mt-3 pt-3 border-top d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div>
                <span class="text-muted style-micro d-block">Precio estimado</span>
                <h3 class="fw-bold text-naranja m-0">S/ {{ precioCalculado.toFixed(2) }}</h3>
              </div>
              <button
                v-if="disenoGenerado && imagenVistaPrevia"
                type="button"
                class="btn btn-naranja text-white fw-bold px-3 py-2 rounded-3 shadow-sm style-micro"
                @click="mostrarModalAdvertencia = true"
              >
                Agregar al carrito
              </button>
            </div>
          </div>
        </div>

        <!-- DERECHA: PÁGINA DEL LIBRITO CON BISCOCHITO -->
        <div class="col-12 col-lg-7">
          <div class="card border-0 shadow-sm p-3 p-md-4 rounded-4 bg-white libro-hoja">
            <div>
              <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-3 mb-3 border-bottom">
                <div>
                  <span class="badge bg-rosa-suave text-marron rounded-pill px-3 py-1 style-micro fw-bold">
                    Paso {{ pasoActual }} de {{ totalPasos }}
                  </span>
                  <h5 class="fw-bold text-marron mt-1 mb-0">{{ biscochitoActual.titulo }}</h5>
                </div>
                <div class="d-flex gap-1">
                  <button
                    v-for="num in totalPasos"
                    :key="num"
                    type="button"
                    class="btn btn-sm rounded-circle pagina-pill fw-bold"
                    :class="{ 'activa': pasoActual === num }"
                    @click="irAPaso(num)"
                  >
                    {{ num }}
                  </button>
                </div>
              </div>

              <div class="biscochito-inline mb-4 d-flex align-items-start gap-2 gap-sm-3">
                <div class="biscochito-avatar flex-shrink-0 text-center" style="width: 100px;">
                  <img
                    v-if="!gifBiscochitoError"
                    :src="biscochitoActual.gif"
                    :alt="`Biscochito - Paso ${pasoActual}`"
                    class="biscochito-gif-libre"
                    @error="gifBiscochitoError = true"
                  >
                  <div v-else class="py-3 style-micro text-marron fw-bold">
                    Biscochito
                  </div>
                  <div class="style-micro fw-bold text-marron mt-1">Biscochito</div>
                </div>
                <div
                  class="globo-dialogo position-relative flex-grow-1 p-3 rounded-4 border"
                  :class="{ 'globo-animado': animarDialogo }"
                >
                  <span class="globo-cola" aria-hidden="true"></span>
                  <div class="d-flex justify-content-between align-items-start gap-2">
                    <p class="text-marron fw-semibold small m-0">
                      {{ biscochitoActual.frase }}
                    </p>
                    <button
                      v-if="vozActivada"
                      type="button"
                      class="btn btn-sm btn-link text-naranja p-0 fw-bold style-micro text-decoration-none flex-shrink-0"
                      title="Escuchar nuevamente este paso"
                      @click="reproducirVozPaso(biscochitoActual)"
                    >
                      {{ reproduciendoAudio ? '🔉 Hablando...' : '🔁 Repetir' }}
                    </button>
                  </div>
                </div>
              </div>

              <!-- PASO 1 -->
              <div v-show="pasoActual === 1" class="hoja-contenido">
                <label class="fw-bold text-marron small d-block mb-2">¿Qué celebramos hoy? Elige una ocasión:</label>
                <div class="row g-2">
                  <div v-for="tem in opcionesTematicas" :key="tem.id" class="col-6 col-md-4">
                    <div
                      class="card-opcion-paso p-3 rounded-3 border cursor-pointer d-flex flex-column align-items-center text-center gap-2 h-100"
                      :class="{ 'activa': tematicaSeleccionada === tem.id }"
                      @click="tematicaSeleccionada = tem.id"
                    >
                      <img :src="tem.imagenIcono" :alt="tem.label" style="width: 34px; height: 34px; object-fit: contain;">
                      <div>
                        <div class="fw-bold text-marron small">{{ tem.label }}</div>
                        <div class="text-muted style-micro">{{ tem.subtitulo }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- PASO 2 -->
              <div v-show="pasoActual === 2" class="hoja-contenido">
                <div
                  class="zona-guia-ia p-3 rounded-3 border"
                  :class="{ 'drop-zone-activa': arrastrandoEnPaso }"
                  @dragover.prevent="arrastrandoEnPaso = true"
                  @dragleave.prevent="arrastrandoEnPaso = false"
                  @drop.prevent="onDropFoto"
                >
                  <div class="fw-bold text-marron small mb-1">{{ tituloFotoPaso2 }}</div>
                  <p class="text-muted style-micro mb-3">
                    Esta imagen define el motivo principal que irá en tu torta. Al subirla, extraeremos su prompt automáticamente.
                  </p>
                  <div class="d-flex flex-wrap gap-2 mb-3">
                    <button
                      type="button"
                      class="btn btn-naranja text-white rounded-pill px-4 py-2 fw-bold small shadow-sm"
                      @click="abrirSelectorFoto"
                    >
                      {{ fotoReferenciaPreview ? 'Cambiar foto de referencia' : 'Subir foto de referencia' }}
                    </button>
                    <button
                      v-if="fotoReferenciaPreview"
                      type="button"
                      class="btn btn-outline-danger rounded-pill px-3 py-2 fw-bold style-micro"
                      @click="quitarFoto"
                    >
                      Quitar foto
                    </button>
                  </div>

                  <div v-if="fotoReferenciaPreview" class="bg-white p-3 rounded-3 border">
                    <div class="d-flex align-items-center gap-3">
                      <img
                        :src="fotoReferenciaPreview"
                        alt="Foto de referencia"
                        class="rounded-2 border flex-shrink-0"
                        style="width: 56px; height: 56px; object-fit: cover;"
                      >
                      <div class="min-w-0 flex-grow-1">
                        <div class="fw-bold text-marron small text-truncate">{{ fotoReferenciaNombre }}</div>
                        <div v-if="extrayendoPrompt" class="d-flex align-items-center gap-2 mt-1">
                          <div class="spinner-border spinner-border-sm text-naranja" role="status"></div>
                          <span class="style-micro fw-bold text-marron">Extrayendo prompt...</span>
                        </div>
                        <div v-else-if="promptListo" class="mt-1">
                          <span class="badge bg-success text-white style-micro">Motivo listo para la torta</span>
                        </div>
                      </div>
                    </div>

                    <div v-if="promptListo" class="mt-3 pt-2 border-top">
                      <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                        <span class="style-micro fw-bold text-marron">
                          Motivo principal detectado de tu foto (¿está bien o quieres ajustarlo?):
                        </span>
                        <button
                          type="button"
                          class="btn btn-sm btn-link text-naranja p-0 style-micro fw-bold text-decoration-none"
                          @click="editandoPrompt = !editandoPrompt"
                        >
                          {{ editandoPrompt ? 'Listo' : 'Corregir / ampliar' }}
                        </button>
                      </div>
                      <div v-if="!editandoPrompt" class="style-micro text-muted bg-crema-suave p-2 rounded-2 border">
                        {{ promptExtraido }}
                      </div>
                      <div v-else>
                        <textarea
                          v-model="promptExtraido"
                          rows="2"
                          class="form-control form-control-sm rounded-3"
                          placeholder="Escribe o corrige aquí el motivo principal de tu foto..."
                        ></textarea>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- PASO 3: DETALLES EXTRA -->
              <div v-show="pasoActual === 3" class="hoja-contenido">
                <label class="fw-bold text-marron small d-block mb-1">
                  Elige los detalles extra que quieras añadir a tu torta
                </label>
                <p class="text-muted style-micro mb-3">
                  Estos botones agregan complementos extra alrededor o encima de tu motivo principal:
                </p>
                <div v-if="chipsDinamicos.length > 0" class="bg-crema-suave p-3 rounded-3 border">
                  <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                    <span class="fw-bold text-marron style-micro">
                      Detalles extra disponibles ({{ chipsSeleccionados.length }} seleccionados):
                    </span>
                    <button
                      v-if="chipsSeleccionados.length > 0"
                      type="button"
                      class="btn btn-sm btn-link text-muted p-0 style-micro text-decoration-none"
                      @click="chipsSeleccionados = []"
                    >
                      Limpiar selección
                    </button>
                  </div>
                  <div class="d-flex flex-wrap gap-2">
                    <button
                      v-for="chip in chipsDinamicos"
                      :key="chip"
                      type="button"
                      class="btn btn-sm rounded-pill chip-sugerencia style-micro px-3 py-2 fw-semibold"
                      :class="{ 'chip-activa': chipsSeleccionados.includes(chip) }"
                      @click="toggleChipAdicional(chip)"
                    >
                      {{ chipsSeleccionados.includes(chip) ? '✓ ' : '+ ' }}{{ chip }}
                    </button>
                  </div>
                </div>
                <div v-if="detalleCombinadoCliente" class="mt-3 p-2 rounded-3 bg-white border style-micro text-marron">
                  <strong>Detalles extra seleccionados:</strong> {{ detalleCombinadoCliente }}
                </div>
              </div>

              <!-- PASO 4 -->
              <div v-show="pasoActual === 4" class="hoja-contenido">
                <div class="mb-3">
                  <label class="fw-bold text-marron small d-block mb-1">Forma</label>
                  <div class="row g-2">
                    <div v-for="f in opcionesForma" :key="f.valor" class="col-6 col-sm-3">
                      <div
                        class="card-opcion-paso p-2 text-center rounded-3 border cursor-pointer"
                        :class="{ 'activa': configuracion.forma === f.valor }"
                        @click="configuracion.forma = f.valor"
                      >
                        <div class="fw-bold text-marron small">{{ f.label }}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="mb-3">
                  <label class="fw-bold text-marron small d-block mb-1">Pisos</label>
                  <div class="row g-2 mb-3">
                    <div v-for="p in opcionesPisos" :key="p.valor" class="col-6 col-sm-4">
                      <div
                        class="card-opcion-paso p-2 text-center rounded-3 border cursor-pointer"
                        :class="{ 'activa': configuracion.pisos === p.valor }"
                        @click="configuracion.pisos = p.valor"
                      >
                        <div class="fw-bold text-marron small">{{ p.label }}</div>
                        <div class="text-naranja style-micro fw-bold">
                          {{ Number(p.extraPrecio || 0) > 0 ? `+ S/ ${Number(p.extraPrecio).toFixed(2)}` : 'Base' }}
                        </div>
                      </div>
                    </div>
                  </div>

                  <label class="fw-bold text-marron small d-block mb-1">Tamaño de torta (pequeña, mediana o grande)</label>
                  <div class="row g-2">
                    <div v-for="t in opcionesTamano" :key="t.valor" class="col-4">
                      <div
                        class="card-opcion-paso p-2 text-center rounded-3 border cursor-pointer h-100"
                        :class="{ 'activa': configuracion.tamano === t.valor }"
                        @click="configuracion.tamano = t.valor"
                      >
                        <div class="fw-bold text-marron small">{{ t.label }}</div>
                        <div v-if="t.porciones" class="text-muted style-micro">{{ t.porciones }}</div>
                        <div class="text-naranja style-micro fw-bold">S/ {{ Number(t.precio || 0).toFixed(2) }}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="row g-3">
                  <div class="col-12 col-sm-6">
                    <label class="fw-bold text-marron small d-block mb-1">Decoración</label>
                    <select v-model="configuracion.decoracion" class="form-select form-select-sm rounded-3">
                      <option v-for="d in opcionesDecoracion" :key="d.valor" :value="d.valor">
                        {{ d.label }}
                      </option>
                    </select>
                    <div v-if="configuracion.decoracion === 'Otro'" class="mt-2">
                      <input
                        type="text"
                        v-model="decoracionPersonalizada"
                        class="form-control form-control-sm rounded-3"
                        placeholder="Escribe otra decoración (ej. Chantilly, Ganache, Merengue)..."
                      >
                      <div class="style-micro text-muted mt-1">
                        Se aplicará: <strong>{{ decoracionFinal }}</strong>
                      </div>
                    </div>
                  </div>
                  <div class="col-12 col-sm-6">
                    <label class="fw-bold text-marron small d-block mb-1">Relleno</label>
                    <select v-model="configuracion.relleno" class="form-select form-select-sm rounded-3">
                      <option v-for="r in opcionesRelleno" :key="r.valor" :value="r.valor">
                        {{ r.label }}
                      </option>
                    </select>
                    <div v-if="configuracion.relleno === 'Otro'" class="mt-2">
                      <input
                        type="text"
                        v-model="rellenoPersonalizado"
                        class="form-control form-control-sm rounded-3"
                        placeholder="Escribe otro relleno (ej. Lúcuma, Oreo, Crema pastelera)..."
                      >
                      <div class="style-micro text-muted mt-1">
                        Se aplicará: <strong>{{ rellenoFinal }}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- PASO 5 -->
              <div v-show="pasoActual === 5" class="hoja-contenido">
                <div class="mb-3">
                  <label class="fw-bold text-marron small d-block mb-1">Edad o número a celebrar (opcional)</label>
                  <input
                    type="text"
                    v-model="edadCliente"
                    class="form-control form-control-sm rounded-3"
                    placeholder="Ej. 5 años, 18 años, 25 años..."
                  >
                </div>

                <div class="mb-3">
                  <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
                    <label class="fw-bold text-marron small m-0">Dedicatoria y nombre</label>
                    <div class="d-flex flex-wrap gap-1">
                      <button
                        type="button"
                        class="btn btn-sm btn-outline-secondary rounded-pill px-2 py-0 style-micro fw-bold"
                        @click="usarOtraOcasionLibre"
                      >
                        Otra ocasión
                      </button>
                      <button
                        type="button"
                        class="btn btn-sm btn-outline-secondary rounded-pill px-2 py-0 style-micro fw-bold"
                        :class="{ 'active': sinDedicatoria }"
                        @click="activarSinDedicatoria"
                      >
                        Sin dedicatoria
                      </button>
                      <button
                        v-if="sinDedicatoria"
                        type="button"
                        class="btn btn-sm btn-link text-naranja p-0 style-micro fw-bold text-decoration-none ms-1"
                        @click="restaurarSaludoOcasion"
                      >
                        Usar saludo
                      </button>
                    </div>
                  </div>
                  <div v-if="!sinDedicatoria" class="row g-2">
                    <div class="col-12 col-sm-6">
                      <input
                        type="text"
                        v-model="saludoPredeterminado"
                        class="form-control form-control-sm rounded-3 fw-bold text-marron"
                        placeholder="Frase o saludo..."
                      >
                    </div>
                    <div class="col-12 col-sm-6">
                      <input
                        type="text"
                        v-model="nombreHomenajeado"
                        class="form-control form-control-sm rounded-3"
                        placeholder="Escribe el nombre (ej. Mateo)..."
                      >
                    </div>
                  </div>
                  <div v-else class="style-micro text-muted fst-italic">
                    Se omitirá la dedicatoria en la torta.
                  </div>
                  <div v-if="dedicatoriaCompleta" class="style-micro text-naranja fw-bold mt-1">
                    Vista previa de dedicatoria: {{ dedicatoriaCompleta }}
                  </div>
                </div>

                <div class="row g-2">
                  <div class="col-12 col-sm-6">
                    <label class="fw-bold text-marron small d-block mb-1">Fecha de entrega o recojo (opcional)</label>
                    <input
                      type="date"
                      v-model="fechaEntrega"
                      class="form-control form-control-sm rounded-3"
                    >
                  </div>
                  <div class="col-12 col-sm-6">
                    <label class="fw-bold text-marron small d-block mb-1">Tu nombre (quien realiza el pedido)</label>
                    <input
                      type="text"
                      v-model="nombreCreador"
                      class="form-control form-control-sm rounded-3"
                      placeholder="Ej. Carlos Mendoza"
                    >
                  </div>
                </div>
              </div>
            </div>

            <!-- BOTONES DE NAVEGACIÓN -->
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-4 pt-3 border-top">
              <button
                type="button"
                class="btn btn-outline-secondary rounded-3 px-4 py-2 fw-bold"
                :disabled="pasoActual === 1 || cargandoIA"
                @click="anteriorPaso"
              >
                ← Anterior
              </button>
              <button
                v-if="pasoActual < totalPasos"
                type="button"
                class="btn btn-naranja text-white rounded-3 px-4 py-2 fw-bold shadow-sm"
                @click="siguientePaso"
              >
                Siguiente →
              </button>
              <button
                v-else
                type="button"
                class="btn btn-verde-ia text-white rounded-3 px-4 py-2 fw-bold shadow-sm"
                :disabled="cargandoIA"
                @click="generarDisenoIA"
              >
                {{ cargandoIA ? 'Generando imagen...' : 'Generar mi torta' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- AVISO INICIAL DE AYUDA DE BISCOCHITO CON AUDIO -->
    <div
      v-if="mostrarAvisoVoz"
      class="modal-backdrop-custom d-flex align-items-center justify-content-center p-3"
    >
      <div class="modal-card bg-white p-4 rounded-4 shadow-lg text-center">
        <img
          src="/personalizar/conejito/biscochito-paso-1.gif"
          alt="Biscochito saludando"
          class="biscochito-gif-libre mx-auto d-block mb-2"
        >
        <h5 class="fw-bold text-marron mb-2">¿Quieres ayuda de Biscochito con audio en cada paso?</h5>
        <p class="text-muted small mb-4">
          Si activas la ayuda por voz, Biscochito te irá explicando cada paso mientras avanzas para armar tu torta.
        </p>
        <div class="d-flex gap-2">
          <button
            type="button"
            class="btn btn-outline-secondary w-50 fw-bold rounded-3 small"
            @click="responderAvisoVoz(false)"
          >
            No, solo texto
          </button>
          <button
            type="button"
            class="btn btn-naranja text-white w-50 fw-bold rounded-3 small"
            @click="responderAvisoVoz(true)"
          >
            Sí, activar audio
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL HISTORIAL EXTERNO -->
    <CakeHistoryModal
      v-if="mostrarModalHistorial"
      :items="historialTortasUsuarios"
      :cargando="cargandoHistorial"
      :error-carga="errorHistorial"
      @close="mostrarModalHistorial = false"
      @refresh="cargarHistorialUsuarios"
      @select="seleccionarTortaHistorial"
      @add-to-cart="agregarDirectoDesdeHistorial"
    />

    <!-- MODAL CONFIRMAR CARRITO -->
    <div v-if="mostrarModalAdvertencia" class="modal-backdrop-custom d-flex align-items-center justify-content-center p-3">
      <div class="modal-card bg-white p-4 rounded-4 shadow-lg text-center">
        <h5 class="fw-bold text-marron mb-2">Confirmar diseño para el carrito</h5>
        <p class="text-muted small mb-3">
          La imagen es referencial y se elaborará de forma artesanal según tus elecciones.
        </p>
        <div class="d-flex gap-2">
          <button type="button" class="btn btn-outline-secondary w-50 fw-bold rounded-3 small" @click="mostrarModalAdvertencia = false">
            Volver
          </button>
          <button type="button" class="btn btn-naranja text-white w-50 fw-bold rounded-3 small" @click="confirmarAgregarCarrito">
            Agregar al carrito
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.bg-crema-suave { background-color: #FFFBF7 !important; }
.text-marron { color: #4B2E20 !important; }
.text-naranja { color: #E56A00 !important; }
.bg-rosa-suave { background-color: #FDF2F0; }
.cursor-pointer { cursor: pointer; }
.style-micro { font-size: 0.78rem; }
.btn-marron-oscuro { background-color: #4B2E20; border: none; }
.btn-marron-oscuro:hover { background-color: #362016; }
.btn-naranja { background-color: #E56A00; border: none; }
.btn-naranja:hover { background-color: #cb5d00; }
.btn-verde-ia { background-color: #482d1f; border: none; }
.btn-verde-ia:hover { background-color: #5c2e17; }
.biscochito-gif-libre {
  width: 96px;
  height: 96px;
  object-fit: contain;
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  border-radius: 0 !important;
}
.globo-dialogo {
  background-color: #FFF9F2;
  border-color: #F3D5B5 !important;
  opacity: 0;
  transform: translateY(8px) scale(0.98);
}
.globo-animado {
  animation: aparecerGlobo 0.34s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes aparecerGlobo {
  0% { opacity: 0; transform: translateY(10px) scale(0.96); }
  70% { opacity: 1; transform: translateY(-2px) scale(1.01); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
.globo-cola {
  position: absolute;
  left: -9px;
  top: 22px;
  width: 16px;
  height: 16px;
  background-color: #FFF9F2;
  border-left: 1px solid #F3D5B5;
  border-bottom: 1px solid #F3D5B5;
  transform: rotate(45deg);
}
.drop-zone-card { border: 2px dashed transparent !important; transition: all 0.2s ease; }
.drop-zone-activa { border-color: #E56A00 !important; background-color: #FFF9F3 !important; }
.zona-guia-ia { background-color: #FFF9F2; border-color: #F3D5B5 !important; }
.libro-hoja { min-height: 410px; display: flex; flex-direction: column; justify-content: space-between; }
.pagina-pill {
  width: 30px;
  height: 30px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  background-color: #FFFDFB;
  color: #4B2E20;
  border: 1px solid #E56A00;
}
.pagina-pill.activa { background-color: #E56A00; color: #FFFFFF; }
@media (min-width: 992px) {
  .lg-sticky-preview { position: sticky; top: 1.25rem; }
}
.card-opcion-paso { transition: all 0.2s ease; background-color: #FFFFFF; }
.card-opcion-paso:hover { border-color: #E56A00 !important; transform: translateY(-2px); }
.card-opcion-paso.activa {
  border-color: #E56A00 !important;
  background-color: #FFF6EE !important;
  box-shadow: 0 0 0 1px #E56A00;
}
.chip-sugerencia {
  background-color: #FFFFFF;
  color: #4B2E20;
  border: 1px solid #E56A00;
  transition: all 0.15s ease;
}
.chip-sugerencia:hover,
.chip-activa { background-color: #E56A00 !important; color: #FFFFFF !important; }
.resumen-generado { background-color: #FFF9F2; border-color: #F3D5B5 !important; }
.marco-preview-ia {
  width: 100%;
  height: auto;
  min-height: 180px;
  max-height: none;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #FFFDFB;
  box-shadow: inset 0 0 0 6px #FFFDFB, 0 6px 16px rgba(75, 46, 32, 0.08);
  overflow: visible;
}
.marco-preview-ia img {
  width: 100%;
  height: auto;
  max-height: none;
  max-width: 100%;
  object-fit: contain !important;
  display: block;
}
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.88);
  z-index: 10;
}
.modal-backdrop-custom {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1050;
}
.modal-card { width: 100%; max-width: 480px; border-radius: 16px; }
</style>
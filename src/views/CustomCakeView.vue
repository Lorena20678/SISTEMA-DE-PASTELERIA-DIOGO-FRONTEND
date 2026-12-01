<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import api from '../services/api'

const router = useRouter()
const cartStore = useCartStore()

// === [NAVEGACIÓN DEL LIBRITO DINÁMICO POR PASOS] ===
const pasoActual = ref(1)
const totalPasos = 5

// === [BISCOCHITO: 5 GIFS POR PASO + GLOBO DE DIÁLOGO SIN RECTÁNGULO EN EL GIF] ===
const biscochitoData = [
  { paso: 1, gif: '/personalizar/conejito/biscochito-paso-1.gif', titulo: '1. Elige la ocasión de tu torta', frase: '¡Hola! Soy Biscochito. ¡Qué tal, futuro maestro pastelero! Aquí eliges la ocasión: ¿Cumpleaños, Boda, Promoción, Bautizo, Aniversario o Baby Shower? ¡Tú manda, que yo anoto!' },
  { paso: 2, gif: '/personalizar/conejito/biscochito-paso-2.gif', titulo: '2. Foto de referencia y prompt extraído', frase: '¡Sube aquí la foto de tu personaje o estilo favorito! Yo le echo un ojito, saco el prompt y te aviso cuando esté listo.' },
  { paso: 3, gif: '/personalizar/conejito/biscochito-paso-3.gif', titulo: '3. Detalles del tema y adicionales', frase: '¿Quieres darle un toque extra? Aquí puedes agregar más detalles o elegir cositas que combinen con tu tema, ¡sin miedo al éxito!' },
  { paso: 4, gif: '/personalizar/conejito/biscochito-paso-4.gif', titulo: '4. Forma, pisos, decoración y relleno', frase: '¡Ahora sí viene lo sabroso! Aquí puedes elegir la forma, los pisos de tu torta, el tamaño, la decoración y el relleno.' },
  { paso: 5, gif: '/personalizar/conejito/biscochito-paso-5.gif', titulo: '5. Edad, dedicatoria, fecha y tu nombre', frase: '¡Casi lista para salir del horno! Pon la edad si aplica, completa tu dedicatoria, indica la fecha de entrega o recojo y escribe tu nombre para dejarla de lujo.' }
]

const biscochitoActual = computed(() => {
  return biscochitoData.find(b => b.paso === pasoActual.value) || biscochitoData[0]
})

const gifBiscochitoError = ref(false)
const animarDialogo = ref(false)

watch(
  pasoActual,
  () => {
    gifBiscochitoError.value = false
    animarDialogo.value = false
    requestAnimationFrame(() => {
      animarDialogo.value = true
    })
  },
  { immediate: true }
)

// === [6 TEMÁTICAS / OCASIONES EN BLOQUE SIMÉTRICO 3x2 / 2x3] ===
const opcionesTematicas = [
  { id: 'cumpleanos', label: 'Cumpleaños', subtitulo: 'Personajes, temas o sorpresas', imagenIcono: '/personalizar/infantil.png', frasePorDefecto: '¡Feliz Cumpleaños ' },
  { id: 'boda', label: 'Boda', subtitulo: 'Novios, elegancia y ceremonia', imagenIcono: '/personalizar/elegante.png', frasePorDefecto: '¡Felicidades en su Boda ' },
  { id: 'promocion', label: 'Promoción', subtitulo: 'Graduación, logros y metas', imagenIcono: '/personalizar/futbol.png', frasePorDefecto: '¡Felicitaciones por tu Promoción ' },
  { id: 'bautizo', label: 'Bautizo', subtitulo: 'Dulzura, angelitos y familia', imagenIcono: '/torta.png', frasePorDefecto: '¡Bendiciones en tu Bautizo ' },
  { id: 'aniversario', label: 'Aniversario', subtitulo: 'Parejas y fechas especiales', imagenIcono: '/personalizar/elegante.png', frasePorDefecto: '¡Feliz Aniversario ' },
  { id: 'baby_shower', label: 'Baby Shower', subtitulo: 'Bienvenida al bebé en camino', imagenIcono: '/personalizar/infantil.png', frasePorDefecto: '¡Bienvenido bebé ' }
]

const tematicaSeleccionada = ref('cumpleanos')
const tematicaActualObj = computed(() => {
  return opcionesTematicas.find(t => t.id === tematicaSeleccionada.value) || opcionesTematicas[0]
})

const tituloFotoPaso2 = computed(() => {
  if (tematicaSeleccionada.value === 'cumpleanos') {
    return 'Sube una foto de tu personaje o tema que quieras en tu torta'
  }
  if (tematicaSeleccionada.value === 'boda') {
    return 'Sube una foto de referencia de estilo de boda o pareja'
  }
  if (tematicaSeleccionada.value === 'promocion') {
    return 'Sube una foto de referencia de estilo de promoción o graduación'
  }
  if (tematicaSeleccionada.value === 'bautizo') {
    return 'Sube una foto de referencia para el bautizo'
  }
  if (tematicaSeleccionada.value === 'aniversario') {
    return 'Sube una foto de referencia para el aniversario'
  }
  return 'Sube una foto de referencia para el Baby Shower'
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

// === [DETALLES ADICIONALES Y SUGERENCIAS DINÁMICAS] ===
const especificacionExtra = ref('')
const chipsSeleccionados = ref([])

const chipsDinamicos = computed(() => {
  const texto = `${promptExtraido.value} ${tematicaActualObj.value.label}`.toLowerCase()
  if (texto.includes('paw patrol') || texto.includes('patrulla canina') || texto.includes('puppy') || texto.includes('dog')) {
    return ['Carritos de rescate', 'Huellas y huesos', 'Rojo, azul y amarillo', 'Insignias de cachorros']
  }
  if (texto.includes('spider') || texto.includes('hero') || texto.includes('super')) {
    return ['Telarañas y estrellas', 'Rojo y azul intenso', 'Emblemas heroicos', 'Toppers llamativos']
  }
  if (texto.includes('princess') || texto.includes('princesa') || texto.includes('unicorn') || texto.includes('castle')) {
    return ['Corona y estrellas', 'Tonos pastel y lilas', 'Perlas delicadas', 'Detalles de fantasía']
  }
  if (tematicaSeleccionada.value === 'boda') {
    return ['Pareja o novios al centro', 'Flores blancas y dorados', 'Perlas y encaje fino', 'Estilo romántico']
  }
  if (tematicaSeleccionada.value === 'promocion') {
    return ['Birrete y diploma', 'Dorado y negro elegante', 'Estrellas de logro', 'Detalle festivo']
  }
  if (tematicaSeleccionada.value === 'bautizo') {
    return ['Angelito o paloma', 'Celeste o rosado suave', 'Perlas y crucecitas', 'Acabado tierno']
  }
  if (tematicaSeleccionada.value === 'aniversario') {
    return ['Corazones y flores', 'Dorado y rojo suave', 'Velas elegantes', 'Estilo romántico']
  }
  if (tematicaSeleccionada.value === 'baby_shower') {
    return ['Osito o zapatitos de bebé', 'Celeste o rosado pastel', 'Estrellas y nubes', 'Acabado tierno']
  }
  return ['Colores del personaje', 'Detalles decorativos', 'Toppers temáticos', 'Acabado limpio']
})

const toggleChipAdicional = (chip) => {
  const idx = chipsSeleccionados.value.indexOf(chip)
  if (idx >= 0) {
    chipsSeleccionados.value.splice(idx, 1)
  } else {
    chipsSeleccionados.value.push(chip)
  }
}

const detalleCombinadoCliente = computed(() => {
  const extra = especificacionExtra.value.trim()
  const chips = chipsSeleccionados.value.join(', ')
  if (extra && chips) return `${extra}, ${chips}`
  return extra || chips
})

// === [FORMA, PISOS, DECORACIÓN Y RELLENO] ===
const opcionesForma = [
  { label: 'Redonda', valor: 'Redonda', radioPreview: '24px' },
  { label: 'Cuadrada', valor: 'Cuadrada', radioPreview: '8px' },
  { label: 'Corazón', valor: 'Corazón', radioPreview: '32px' },
  { label: 'Rectangular', valor: 'Rectangular', radioPreview: '10px' }
]

const opcionesPisos = [
  { label: '1 piso', valor: '1 piso', extraPrecio: 0, promptDesc: 'single tier cake' },
  { label: '2 pisos', valor: '2 pisos', extraPrecio: 45, promptDesc: '2-tier stacked cake' },
  { label: '3 pisos', valor: '3 pisos', extraPrecio: 95, promptDesc: '3-tier stacked cake' },
  { label: '4 pisos', valor: '4 pisos', extraPrecio: 145, promptDesc: '4-tier grand stacked cake' }
]

const opcionesTamano = [
  { label: 'Mini', porciones: '4 - 6 porciones', valor: 'Mini', precio: 45.00 },
  { label: 'Mediana', porciones: '8 - 12 porciones', valor: 'Mediana', precio: 85.00 },
  { label: 'Familiar', porciones: '16 - 20 porciones', valor: 'Familiar', precio: 120.00 }
]

const opcionesDecoracion = [
  { label: 'Chocolate', valor: 'Chocolate' },
  { label: 'Vainilla', valor: 'Vainilla' },
  { label: 'Red Velvet', valor: 'Red Velvet' },
  { label: 'Lúcuma', valor: 'Lúcuma' },
  { label: 'Tres Leches', valor: 'Tres Leches' },
  { label: 'Otro (escribir)...', valor: 'Otro' }
]

const opcionesRelleno = [
  { label: 'Manjar', valor: 'Manjar' },
  { label: 'Fresa', valor: 'Fresa' },
  { label: 'Ganache', valor: 'Ganache' },
  { label: 'Oreo', valor: 'Oreo' },
  { label: 'Crema Pastelera', valor: 'Crema Pastelera' },
  { label: 'Otro (escribir)...', valor: 'Otro' }
]

const configuracion = reactive({
  forma: 'Redonda',
  pisos: '1 piso',
  tamano: 'Mediana',
  decoracion: 'Chocolate',
  relleno: 'Manjar'
})

const decoracionPersonalizada = ref('')
const rellenoPersonalizado = ref('')

const formaActualObj = computed(() => {
  return opcionesForma.find(f => f.valor === configuracion.forma) || opcionesForma[0]
})
const pisosActualObj = computed(() => {
  return opcionesPisos.find(p => p.valor === configuracion.pisos) || opcionesPisos[0]
})
const tamanoActualObj = computed(() => {
  return opcionesTamano.find(t => t.valor === configuracion.tamano) || opcionesTamano[1]
})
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
const precioCalculado = computed(() => {
  return Number((tamanoActualObj.value.precio + pisosActualObj.value.extraPrecio).toFixed(2))
})

// === [EDAD, DEDICATORIA, SIN DEDICATORIA / OTRA OCASIÓN, FECHA ENTREGA Y NOMBRE] ===
const edadCliente = ref('')
const saludoPredeterminado = ref('¡Feliz Cumpleaños ')
const nombreHomenajeado = ref('')
const sinDedicatoria = ref(false)
const fechaEntrega = ref('')
const nombreCreador = ref('')

watch(
  tematicaSeleccionada,
  () => {
    if (!sinDedicatoria.value) {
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
  saludoPredeterminado.value = tematicaActualObj.value.frasePorDefecto
}

const dedicatoriaCompleta = computed(() => {
  if (sinDedicatoria.value) return ''
  const saludo = saludoPredeterminado.value.trim()
  const nombre = nombreHomenajeado.value.trim()
  if (!saludo && !nombre) return ''
  if (!nombre) return saludo
  return `${saludo} ${nombre}!`.replace(/!+$/, '!')
})

// === [GENERACIÓN CON IA, RESUMEN SOLO AL GENERAR Y HISTORIAL TIPO PINTEREST] ===
const cargandoIA = ref(false)
const disenoGenerado = ref(false)
const imagenGeneradaUrl = ref('')
const resumenGenerado = ref(null)
const mensajeError = ref('')
const mostrarModalAdvertencia = ref(false)
const mostrarModalHistorial = ref(false)
const filtroHistorial = ref('')

const historialTortasUsuarios = ref([])
const tortaHistorialSeleccionada = ref(null)

const resolverImagenProducto = (ruta) => {
  if (!ruta) return '/images/torta_fresa.jpg'
  if (ruta.startsWith('http://') || ruta.startsWith('https://') || ruta.startsWith('data:')) return ruta
  const limpia = ruta.replace(/^\/+/, '')
  return limpia.startsWith('/') ? limpia : `/${limpia}`
}

const cargarHistorialUsuarios = async () => {
  const endpoints = ['/cakes/history', '/cakes/community', '/cakes']
  for (const ep of endpoints) {
    try {
      const res = await api.get(ep)
      const lista = Array.isArray(res.data) ? res.data : (res.data?.data || res.data?.cakes || [])
      if (Array.isArray(lista) && lista.length > 0) {
        historialTortasUsuarios.value = lista.map((item, idx) => {
          const tamRaw = String(item.tamano || item.size || item.pisos || '').toLowerCase()
          const esGrande = tamRaw.includes('familiar') || tamRaw.includes('3 pisos') || tamRaw.includes('4 pisos') || idx % 3 === 0
          return {
            id: item.id || `hist-${idx}`,
            usuarioNombre: item.usuario_nombre || item.user_name || item.cliente || item.creador || `Usuario #${idx + 1}`,
            titulo: item.titulo || item.tematica || item.nombre || 'Torta personalizada',
            imagen: resolverImagenProducto(item.image_url || item.imagen || item.foto_url),
            precio: Number(item.precio || item.price || (esGrande ? 120 : 85)),
            forma: item.forma || 'Redonda',
            pisos: item.pisos || (esGrande ? '2 pisos' : '1 piso'),
            tamano: item.tamano || (esGrande ? 'Familiar' : 'Mediana'),
            decoracion: item.sabor || item.decoracion || 'Chocolate',
            relleno: item.relleno || 'Manjar',
            prompt: item.guide_prompt || item.prompt || item.tematica || '',
            esGrande
          }
        })
        return
      }
    } catch {
      // Intenta siguiente endpoint si existe
    }
  }
  historialTortasUsuarios.value = [
    { id: 'demo-1', usuarioNombre: 'Camila Rojas', titulo: 'Torta Cumpleaños · 2 pisos', imagen: '/images/torta_fresa.jpg', precio: 130, forma: 'Redonda', pisos: '2 pisos', tamano: 'Familiar', decoracion: 'Chocolate', relleno: 'Manjar', prompt: 'Torta de dos pisos temática alegre con detalles coloridos', esGrande: true },
    { id: 'demo-2', usuarioNombre: 'Luis Paredes', titulo: 'Torta Aniversario · Mini', imagen: '/torta.png', precio: 45, forma: 'Corazón', pisos: '1 piso', tamano: 'Mini', decoracion: 'Vainilla', relleno: 'Fresa', prompt: 'Torta en forma de corazón con acabado romántico', esGrande: false },
    { id: 'demo-3', usuarioNombre: 'Valeria Quispe', titulo: 'Torta Baby Shower · 1 piso', imagen: '/personalizar/infantil.png', precio: 85, forma: 'Redonda', pisos: '1 piso', tamano: 'Mediana', decoracion: 'Tres Leches', relleno: 'Crema Pastelera', prompt: 'Torta suave temática bebé con tonos pasteles', esGrande: false },
    { id: 'demo-4', usuarioNombre: 'Diego Huamán', titulo: 'Torta Promoción · 3 pisos', imagen: '/personalizar/elegante.png', precio: 180, forma: 'Cuadrada', pisos: '3 pisos', tamano: 'Familiar', decoracion: 'Red Velvet', relleno: 'Ganache', prompt: 'Torta elegante de tres pisos para celebración de graduación', esGrande: true }
  ]
}

onMounted(() => {
  cargarHistorialUsuarios()
})

const historialFiltrado = computed(() => {
  const q = filtroHistorial.value.trim().toLowerCase()
  if (!q) return historialTortasUsuarios.value
  return historialTortasUsuarios.value.filter(item =>
    item.usuarioNombre.toLowerCase().includes(q) ||
    item.titulo.toLowerCase().includes(q)
  )
})

const agregarHistorialDirectoAlCarrito = (tortaItem) => {
  const item = {
    id: 'torta-hist-' + Date.now(),
    nombre: `${tortaItem.titulo} · ${tortaItem.decoracion} / ${tortaItem.relleno} (De: ${tortaItem.usuarioNombre})`,
    precio: Number(tortaItem.precio || 85),
    cantidad: 1,
    imagen: tortaItem.imagen,
    esPersonalizada: true,
    tipo: 'personalizada'
  }
  if (cartStore.addToCart) {
    cartStore.addToCart(item)
  } else if (cartStore.items) {
    cartStore.items.push(item)
  }
  tortaHistorialSeleccionada.value = null
  mostrarModalHistorial.value = false
  router.push('/carrito')
}

const personalizarDesdeHistorial = (tortaItem) => {
  if (opcionesForma.some(f => f.valor === tortaItem.forma)) {
    configuracion.forma = tortaItem.forma
  }
  if (opcionesPisos.some(p => p.valor === tortaItem.pisos)) {
    configuracion.pisos = tortaItem.pisos
  }
  if (opcionesTamano.some(t => t.valor === tortaItem.tamano)) {
    configuracion.tamano = tortaItem.tamano
  }
  if (tortaItem.prompt) {
    promptExtraido.value = tortaItem.prompt
    promptListo.value = true
  }
  if (!especificacionExtra.value.trim()) {
    especificacionExtra.value = `Basada en torta de ${tortaItem.usuarioNombre}`
  }
  imagenGeneradaUrl.value = tortaItem.imagen
  disenoGenerado.value = false
  resumenGenerado.value = null
  tortaHistorialSeleccionada.value = null
  mostrarModalHistorial.value = false
  pasoActual.value = 3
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
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    const extraido = (res.data?.guide_prompt || '').trim()
    if (extraido) {
      promptExtraido.value = extraido
      promptListo.value = true
    } else {
      promptExtraido.value = `Estilo visual de ${file.name} adaptado a ${tematicaActualObj.value.label}`
      promptListo.value = true
    }
  } catch (error) {
    console.error('Error al extraer prompt:', error)
    promptExtraido.value = `Referencia visual (${file.name}) para ${tematicaActualObj.value.label}`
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
  if (pasoActual.value < totalPasos) {
    pasoActual.value += 1
  }
}

const anteriorPaso = () => {
  mensajeError.value = ''
  if (pasoActual.value > 1) {
    pasoActual.value -= 1
  }
}

const irAPaso = (destino) => {
  mensajeError.value = ''
  if (extrayendoPrompt.value) {
    mensajeError.value = 'Espera a que termine de extraerse el prompt de tu foto.'
    return
  }
  pasoActual.value = destino
}

// === [GENERAR DISEÑO FINAL CON IA + MOSTRAR RESUMEN SOLO AL GENERAR] ===
const generarDisenoIA = async () => {
  mensajeError.value = ''
  if (extrayendoPrompt.value) {
    mensajeError.value = 'Espera a que termine de extraerse el prompt de tu foto.'
    return
  }

  cargandoIA.value = true
  try {
    const partesTema = [
      `Ocasion: ${tematicaActualObj.value.label}`,
      promptExtraido.value.trim() ? `Prompt extraido de foto: ${promptExtraido.value.trim()}` : '',
      detalleCombinadoCliente.value ? `Adicionales del cliente: ${detalleCombinadoCliente.value}` : '',
      edadCliente.value.trim() ? `Edad o numero: ${edadCliente.value.trim()}` : '',
      fechaEntrega.value ? `Fecha de entrega o recojo: ${fechaEntrega.value}` : ''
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

    if (fechaEntrega.value) {
      formData.append('fecha_entrega', fechaEntrega.value)
    }
    if (promptExtraido.value.trim()) {
      formData.append('guide_prompt', promptExtraido.value.trim())
    }
    if (fotoReferenciaFile.value) {
      formData.append('foto_referencia', fotoReferenciaFile.value)
    }

    const res = await api.post('/cakes/generate', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    const url = res.data?.image_url
    if (!url) throw new Error('No se recibió una imagen generada.')

    imagenGeneradaUrl.value = url
    disenoGenerado.value = true
    resumenGenerado.value = {
      ocasion: tematicaActualObj.value.label,
      forma: configuracion.forma,
      pisos: configuracion.pisos,
      tamano: configuracion.tamano,
      decoracion: decoracionFinal.value,
      relleno: rellenoFinal.value,
      adicionales: detalleCombinadoCliente.value,
      edad: edadCliente.value.trim(),
      dedicatoria: dedicatoriaCompleta.value,
      fechaEntrega: fechaEntrega.value,
      creador: nombreCreador.value.trim(),
      precio: precioCalculado.value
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
  const titulo = `Torta ${tematicaActualObj.value.label} · ${configuracion.forma} · ${configuracion.pisos} (${configuracion.tamano})`
  const extraEntrega = fechaEntrega.value ? ` [Entrega: ${fechaEntrega.value}]` : ''
  const textoFinal = dedicatoriaCompleta.value
    ? `${titulo} - "${dedicatoriaCompleta.value}"${extraEntrega}`
    : `${titulo}${extraEntrega}`

  const item = {
    id: 'torta-ia-' + Date.now(),
    nombre: `${textoFinal} (Para: ${creador})`,
    precio: precioCalculado.value,
    cantidad: 1,
    imagen: imagenVistaPrevia.value,
    esPersonalizada: true,
    tipo: 'personalizada'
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
  pasoActual.value = 1
  tematicaSeleccionada.value = 'cumpleanos'
  quitarFoto()
  especificacionExtra.value = ''
  configuracion.forma = 'Redonda'
  configuracion.pisos = '1 piso'
  configuracion.tamano = 'Mediana'
  configuracion.decoracion = 'Chocolate'
  configuracion.relleno = 'Manjar'
  decoracionPersonalizada.value = ''
  rellenoPersonalizado.value = ''
  edadCliente.value = ''
  sinDedicatoria.value = false
  saludoPredeterminado.value = '¡Feliz Cumpleaños '
  nombreHomenajeado.value = ''
  fechaEntrega.value = ''
  nombreCreador.value = ''
  imagenGeneradaUrl.value = ''
  disenoGenerado.value = false
  resumenGenerado.value = null
  mensajeError.value = ''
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
        <button
          type="button"
          class="btn btn-sm btn-marron-oscuro text-white rounded-pill px-3 fw-bold shadow-sm"
          @click="mostrarModalHistorial = true"
        >
          Historial de tortas hechas por usuarios
        </button>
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
        <!-- IZQUIERDA: VISTA PREVIA + RESUMEN SOLO TRAS GENERAR + PRECIO -->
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
                {{ tematicaActualObj.label }} · {{ configuracion.pisos }}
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
                Sube una foto de referencia o genera el diseño final.
              </div>

              <div v-if="cargandoIA" class="loading-overlay d-flex flex-column align-items-center justify-content-center">
                <div class="spinner-border text-naranja mb-2" role="status"></div>
                <span class="fw-bold text-marron small">Creando tu torta...</span>
              </div>
            </div>

            <!-- RESUMEN MOSTRADO ÚNICAMENTE CUANDO EL CLIENTE DA EN GENERAR -->
            <div v-if="disenoGenerado && resumenGenerado" class="resumen-generado p-3 rounded-3 border mt-3">
              <div class="style-micro fw-bold text-naranja text-uppercase mb-1">Resumen de tu torta generada</div>
              <div class="small text-marron fw-bold">
                {{ resumenGenerado.ocasion }} · {{ resumenGenerado.forma }} · {{ resumenGenerado.pisos }} · {{ resumenGenerado.tamano }}
              </div>
              <div class="style-micro text-marron mt-1">
                Decoración: <strong>{{ resumenGenerado.decoracion }}</strong> · Relleno: <strong>{{ resumenGenerado.relleno }}</strong>
              </div>
              <div v-if="resumenGenerado.adicionales" class="style-micro text-muted mt-1">
                Adicionales: {{ resumenGenerado.adicionales }}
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

        <!-- DERECHA: PÁGINA DEL LIBRITO CON BISCOCHITO SIN RECUADRO EN EL GIF -->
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

              <!-- BISCOCHITO (GIF LIMPIO SIN RECTÁNGULO) + GLOBO DE DIÁLOGO ANIMADO -->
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
                  <p class="text-marron fw-semibold small m-0">
                    {{ biscochitoActual.frase }}
                  </p>
                </div>
              </div>

              <!-- PASO 1: 6 OCASIONES (3x2 / 2x3) -->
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

              <!-- PASO 2: SUBIR FOTO + RUEDITA + CONFIRMACIÓN/CORRECCIÓN CLARA DEL PROMPT EXTRAÍDO -->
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
                    Puedes hacer clic en el botón o arrastrar la imagen aquí. Al subirla, extraeremos automáticamente lo que se ve en tu foto.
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
                          <span class="badge bg-success text-white style-micro">Confirmado por el sistema</span>
                        </div>
                      </div>
                    </div>
                    <div v-if="promptListo" class="mt-3 pt-2 border-top">
                      <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                        <span class="style-micro fw-bold text-marron">
                          Esto entendió el sistema de tu foto (¿está bien o quieres corregirlo?):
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
                          placeholder="Escribe o corrige aquí lo que debe tomarse de tu foto..."
                        ></textarea>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- PASO 3: ESPECIFICAR MÁS DETALLES + SUGERENCIAS DINÁMICAS -->
              <div v-show="pasoActual === 3" class="hoja-contenido">
                <label class="fw-bold text-marron small d-block mb-1">¿Quieres agregar algo más a tu torta?</label>
                <p class="text-muted style-micro mb-2">
                  Escribe lo que desees añadir y selecciona sugerencias relacionadas con tu elección:
                </p>
                <input
                  type="text"
                  v-model="especificacionExtra"
                  class="form-control form-control-sm rounded-3 mb-3"
                  placeholder="Ej. Con más estrellas, estilo alegre, colores vivos..."
                >
                <div class="bg-crema-suave p-3 rounded-3 border">
                  <div class="fw-bold text-marron style-micro mb-2">
                    Sugerencias relacionadas a tu tema / prompt extraído:
                  </div>
                  <div class="d-flex flex-wrap gap-2">
                    <button
                      v-for="chip in chipsDinamicos"
                      :key="chip"
                      type="button"
                      class="btn btn-sm rounded-pill chip-sugerencia style-micro px-3 py-1"
                      :class="{ 'chip-activa': chipsSeleccionados.includes(chip) }"
                      @click="toggleChipAdicional(chip)"
                    >
                      {{ chipsSeleccionados.includes(chip) ? '✓ ' : '+ ' }}{{ chip }}
                    </button>
                  </div>
                </div>
              </div>

              <!-- PASO 4: FORMA, PISOS, TAMAÑO, DECORACIÓN Y RELLENO -->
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
                  <label class="fw-bold text-marron small d-block mb-1">Pisos y tamaño</label>
                  <div class="row g-2 mb-2">
                    <div v-for="p in opcionesPisos" :key="p.valor" class="col-6 col-sm-3">
                      <div
                        class="card-opcion-paso p-2 text-center rounded-3 border cursor-pointer"
                        :class="{ 'activa': configuracion.pisos === p.valor }"
                        @click="configuracion.pisos = p.valor"
                      >
                        <div class="fw-bold text-marron small">{{ p.label }}</div>
                        <div class="text-naranja style-micro fw-bold">
                          {{ p.extraPrecio > 0 ? `+ S/ ${p.extraPrecio.toFixed(2)}` : 'Base' }}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="row g-2">
                    <div v-for="t in opcionesTamano" :key="t.valor" class="col-4">
                      <div
                        class="card-opcion-paso p-2 text-center rounded-3 border cursor-pointer"
                        :class="{ 'activa': configuracion.tamano === t.valor }"
                        @click="configuracion.tamano = t.valor"
                      >
                        <div class="fw-bold text-marron small">{{ t.label }}</div>
                        <div class="text-muted style-micro">{{ t.porciones }}</div>
                        <div class="text-naranja style-micro fw-bold">S/ {{ t.precio.toFixed(2) }}</div>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="row g-2">
                  <div class="col-12 col-sm-6">
                    <label class="fw-bold text-marron small d-block mb-1">Decoración</label>
                    <select v-model="configuracion.decoracion" class="form-select form-select-sm rounded-3">
                      <option v-for="d in opcionesDecoracion" :key="d.valor" :value="d.valor">
                        {{ d.label }}
                      </option>
                    </select>
                    <input
                      v-if="configuracion.decoracion === 'Otro'"
                      type="text"
                      v-model="decoracionPersonalizada"
                      class="form-control form-control-sm rounded-3 mt-2"
                      placeholder="Escribe tu decoración..."
                    >
                  </div>
                  <div class="col-12 col-sm-6">
                    <label class="fw-bold text-marron small d-block mb-1">Relleno</label>
                    <select v-model="configuracion.relleno" class="form-select form-select-sm rounded-3">
                      <option v-for="r in opcionesRelleno" :key="r.valor" :value="r.valor">
                        {{ r.label }}
                      </option>
                    </select>
                    <input
                      v-if="configuracion.relleno === 'Otro'"
                      type="text"
                      v-model="rellenoPersonalizado"
                      class="form-control form-control-sm rounded-3 mt-2"
                      placeholder="Escribe tu relleno..."
                    >
                  </div>
                </div>
              </div>

              <!-- PASO 5: EDAD, DEDICATORIA (CON BOTONES OTRA OCASIÓN / SIN DEDICATORIA), FECHA ENTREGA Y NOMBRE -->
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

    <!-- MODAL HISTORIAL DE TORTAS HECHAS POR USUARIOS (ESTILO PINTEREST) -->
    <div
      v-if="mostrarModalHistorial"
      class="modal-backdrop-custom d-flex align-items-center justify-content-center p-3"
      @click.self="mostrarModalHistorial = false; tortaHistorialSeleccionada = null"
    >
      <div class="modal-card modal-historial bg-white p-4 rounded-4 shadow-lg">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h5 class="fw-bold text-marron m-0">Historial de tortas hechas por usuarios</h5>
            <p class="text-muted style-micro m-0">Elige una torta para personalizarla o agregarla directo al carrito</p>
          </div>
          <button
            type="button"
            class="btn btn-sm btn-outline-secondary rounded-pill px-3"
            @click="mostrarModalHistorial = false; tortaHistorialSeleccionada = null"
          >
            Cerrar
          </button>
        </div>
        <input
          type="text"
          v-model="filtroHistorial"
          class="form-control form-control-sm rounded-pill mb-3"
          placeholder="Buscar por usuario o torta..."
        >

        <!-- DOS OPCIONES AL ELEGIR UNA TORTA DEL HISTORIAL: PERSONALIZAR O AGREGAR -->
        <div v-if="tortaHistorialSeleccionada" class="p-3 rounded-3 border bg-crema-suave mb-3">
          <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
            <div>
              <div class="fw-bold text-marron small">{{ tortaHistorialSeleccionada.titulo }}</div>
              <div class="style-micro text-muted">Creada por: {{ tortaHistorialSeleccionada.usuarioNombre }} · S/ {{ tortaHistorialSeleccionada.precio.toFixed(2) }}</div>
            </div>
            <button
              type="button"
              class="btn btn-sm btn-link text-muted p-0 style-micro text-decoration-none"
              @click="tortaHistorialSeleccionada = null"
            >
              Cambiar
            </button>
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button
              type="button"
              class="btn btn-sm btn-outline-dark rounded-pill px-3 fw-bold flex-fill"
              @click="personalizarDesdeHistorial(tortaHistorialSeleccionada)"
            >
              Personalizar
            </button>
            <button
              type="button"
              class="btn btn-sm btn-naranja text-white rounded-pill px-3 fw-bold flex-fill"
              @click="agregarHistorialDirectoAlCarrito(tortaHistorialSeleccionada)"
            >
              Agregar
            </button>
          </div>
        </div>

        <!-- MURO MASONRY ESTILO PINTEREST CON TAMAÑO SEGÚN TORTA GRANDE O PEQUEÑA -->
        <div class="pinterest-grid" style="max-height: 430px; overflow-y: auto;">
          <div
            v-for="item in historialFiltrado"
            :key="item.id"
            class="pinterest-pin rounded-3 border bg-white overflow-hidden cursor-pointer shadow-2xs"
            @click="tortaHistorialSeleccionada = item"
          >
            <img
              :src="item.imagen"
              :alt="item.titulo"
              class="w-100 d-block"
              :style="{
                height: item.esGrande ? '195px' : '125px',
                objectFit: 'cover'
              }"
              @error="(e) => { e.target.src = '/images/torta_fresa.jpg' }"
            >
            <div class="p-2">
              <div class="fw-bold text-marron style-micro text-truncate">{{ item.usuarioNombre }}</div>
              <div class="text-muted style-micro text-truncate">{{ item.titulo }}</div>
              <div class="d-flex justify-content-between align-items-center mt-1">
                <span class="text-naranja fw-bold style-micro">S/ {{ item.precio.toFixed(2) }}</span>
                <span class="badge bg-rosa-suave text-marron style-micro">Elegir</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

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

/* GIF de Biscochito libre sin rectángulo ni marco de caja */
.biscochito-gif-libre {
  width: 96px;
  height: 96px;
  object-fit: contain;
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  border-radius: 0 !important;
}

/* Globo de diálogo animado dentro de cada página */
.globo-dialogo {
  background-color: #FFF9F2;
  border-color: #F3D5B5 !important;
  opacity: 0;
  transform: translateY(8px) scale(0.98);
}
.globo-animado { animation: aparecerGlobo 0.34s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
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
.card-opcion-paso.activa { border-color: #E56A00 !important; background-color: #FFF6EE !important; box-shadow: 0 0 0 1px #E56A00; }

.chip-sugerencia { background-color: #FFFFFF; color: #4B2E20; border: 1px solid #E56A00; transition: all 0.15s ease; }
.chip-sugerencia:hover, .chip-activa { background-color: #E56A00 !important; color: #FFFFFF !important; }

.resumen-generado { background-color: #FFF9F2; border-color: #F3D5B5 !important; }

/* Muro estilo Pinterest con altura adaptada a torta grande o pequeña */
.pinterest-grid { column-count: 2; column-gap: 10px; }
@media (min-width: 576px) { .pinterest-grid { column-count: 3; } }
.pinterest-pin { break-inside: avoid; margin-bottom: 10px; transition: transform 0.15s ease, border-color 0.15s ease; }
.pinterest-pin:hover { transform: translateY(-2px); border-color: #E56A00 !important; }

.marco-preview-ia {
  width: 100%;
  height: auto;
  min-height: 240px;
  max-height: 540px;
  background-color: #FFFDFB;
  box-shadow: inset 0 0 0 6px #FFFDFB, 0 6px 16px rgba(75, 46, 32, 0.08);
}
.marco-preview-ia img {
  width: 100%;
  height: auto;
  max-height: 520px;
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
.modal-historial { max-width: 680px; }
</style>
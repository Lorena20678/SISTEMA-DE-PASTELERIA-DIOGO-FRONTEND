<script setup>
// ============================================================================
// SECCIÓN 1: IMPORTS, ROUTER, STORE Y COMPONENTES ASÍNCRONOS
// ============================================================================
import { ref, reactive, computed, watch, onMounted, defineAsyncComponent } from 'vue';
import { useRouter } from 'vue-router';
import { useCartStore } from '../stores/cart';
import api from '../services/api';
import { normalizarPisos } from '@/data/tortasComunidadData';

const CakeHistoryModal = defineAsyncComponent(() => import('@/components/CakeHistoryModal.vue'));

const router = useRouter();
const cartStore = useCartStore();

// ============================================================================
// SECCIÓN 2: NAVEGACIÓN DEL LIBRITO POR PASOS Y ASISTENTE BISCOCHITO
// ============================================================================
const pasoActual = ref(1);
const totalPasos = 6;

const biscochitoData = [
  {
    paso: 1,
    gif: '/personalizar/conejito/biscochito-paso-1.gif',
    fallbackGif: '/personalizar/conejito/biscochito-paso-1.gif',
    titulo: '1. Elige la ocasión de tu torta',
    frase: '¡Holaaa! Soy Biscochito, ¡qué alegría verte por aquí, futuro maestro pastelero! ¡Hoy armamos una torta de novela! Elige la ocasión que celebramos: ¿Cumpleaños, Boda, Promoción, Bautizo, Aniversario o Baby Shower? ¡Tú manda, que yo anoto al toque!',
  },
  {
    paso: 2,
    gif: '/personalizar/conejito/biscochito-paso-2.gif',
    fallbackGif: '/personalizar/conejito/biscochito-paso-2.gif',
    titulo: '2. Motivo o foto de referencia',
    frase: '¡Sube aquí la foto de lo que quieres que vaya en tu torta de cumpleaños! ¡Yo saco el motivo principal para ponerlo como protagonista y te aviso al toque cuando esté listo!',
    fraseCumpleanos: '¡Sube aquí la foto de lo que quieres que vaya en tu torta de cumpleaños! ¡Yo saco el motivo principal para ponerlo como protagonista y te aviso al toque cuando esté listo!',
    fraseOtrasOcasiones: '¡Aquí le damos vida al motivo de tu torta! ¡Puedes elegir qué detalles poner o subir una foto guía para que quede espectacular!',
    audioCumpleanos: '/personalizar/audios/audio-paso-2-cumpleanos.mp3',
    audioOtrasOcasiones: '/personalizar/audios/audio-paso-2-otras.mp3',
  },
  {
    paso: 3,
    gif: '/personalizar/conejito/biscochito-paso-3.gif',
    fallbackGif: '/personalizar/conejito/biscochito-paso-3.gif',
    titulo: '3. Colores, estilo y detalles extra',
    frase: '¡Ahora viene lo más divertido: el estilo! Elige los colores, qué tan cargada quieres la decoración y toca los detalles extra que quieras sumar encima de tu torta, ¡sin escribir nada!',
  },
  {
    paso: 4,
    gif: '/personalizar/conejito/biscochito-paso-4.gif',
    fallbackGif: '/personalizar/conejito/biscochito-paso-4.gif',
    titulo: '4. Forma, pisos, tamaño, cobertura y relleno',
    frase: '¡Manos a la masa, maestro! Aquí armamos la base de tu torta: elige la forma, los pisos, el tamaño que más te convenga y esa combinación deliciosa de cobertura y relleno que hace agua la boca.',
  },
  {
    paso: 5,
    gif: '/personalizar/conejito/biscochito-paso-5.gif',
    fallbackGif: '/personalizar/conejito/biscochito-paso-5.gif',
    titulo: '5. Edad, dedicatoria, fecha y tu nombre',
    frase: '¡Ya casi huele a torta recién horneada! Pon la edad si aplica, arma tu dedicatoria para la tarjeta aparte, elige la fecha de entrega o recojo y anota tu nombre para dejarla de lujo.',
  },
  {
    paso: 6,
    gif: '/personalizar/conejito/biscochito-paso-6.gif',
    fallbackGif: '/personalizar/conejito/biscochito-paso-6.gif',
    titulo: '6. Resumen de tu torta y carrito',
    frase: '¡Qué obra de arte nos quedó, maestro pastelero! Si quieres probar otro diseño, usa "Generar otra versión" bajo tu torta o presiona "Agregar al carrito" para hacer realidad este dulce pedido.',
  },
];

const biscochitoActual = computed(() => {
  return biscochitoData.find((b) => b.paso === pasoActual.value) || biscochitoData[0];
});

const gifBiscochitoError = ref(false);
const animarDialogo = ref(false);

const onErrorGifBiscochito = (e) => {
  const fallback = biscochitoActual.value?.fallbackGif;
  if (fallback && e?.target && e.target.dataset.fallbackApplied !== '1') {
    e.target.dataset.fallbackApplied = '1';
    e.target.src = fallback;
    return;
  }
  gifBiscochitoError.value = true;
};

// ============================================================================
// SECCIÓN 3: SISTEMA DE VOZ DE BISCOCHITO (MP3 + FALLBACK SPEECH SYNTHESIS)
// ============================================================================
const mostrarAvisoVoz = ref(true);
const vozActivada = ref(false);
const reproduciendoAudio = ref(false);
let audioActual = null;

const detenerAudioBiscochito = () => {
  if (audioActual) {
    audioActual.pause();
    audioActual.currentTime = 0;
    audioActual = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  reproduciendoAudio.value = false;
};

const hablarConSpeechFallback = (texto) => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !texto) {
    reproduciendoAudio.value = false;
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(texto);
  utterance.lang = 'es-PE';
  utterance.rate = 1.02;
  utterance.onend = () => {
    reproduciendoAudio.value = false;
  };
  utterance.onerror = () => {
    reproduciendoAudio.value = false;
  };
  reproduciendoAudio.value = true;
  window.speechSynthesis.speak(utterance);
};

const hablarMensajePastelero = (frase) => {
  if (!vozActivada.value || !frase) return;
  hablarConSpeechFallback(frase);
};

// ============================================================================
// SECCIÓN 4: OPCIONES DE PERSONALIZACIÓN, COTIZACIÓN Y CARGA DESDE API
// ============================================================================
const ocasionesPorDefecto = [
  { id: 'cumpleanos', label: 'Cumpleaños', subtitulo: 'Fiesta y celebración', imagenIcono: '/icon/cumpleanos.png', frasePorDefecto: '¡Feliz Cumpleaños ' },
  { id: 'boda', label: 'Boda', subtitulo: 'Matrimonio y unión', imagenIcono: '/icon/boda.png', frasePorDefecto: '¡Felicidades en su Boda ' },
  { id: 'promocion', label: 'Promoción', subtitulo: 'Graduación y logros', imagenIcono: '/icon/promocion.png', frasePorDefecto: '¡Felicitaciones Promoción ' },
  { id: 'bautizo', label: 'Bautizo', subtitulo: 'Bendición especial', imagenIcono: '/icon/bautizo.png', frasePorDefecto: '¡En tu Bautizo ' },
  { id: 'aniversario', label: 'Aniversario', subtitulo: 'Un año más juntos', imagenIcono: '/icon/aniversario.png', frasePorDefecto: '¡Feliz Aniversario ' },
  { id: 'baby-shower', label: 'Baby Shower', subtitulo: 'Dulce espera', imagenIcono: '/icon/baby-shower.png', frasePorDefecto: '¡Bienvenido ' },
];

const opcionesTematicas = ref([...ocasionesPorDefecto]);
const opcionesForma = ref([
  { label: 'Redonda', valor: 'Redonda', radioPreview: '24px' },
  { label: 'Cuadrada', valor: 'Cuadrada', radioPreview: '10px' },
  { label: 'Corazón', valor: 'Corazón', radioPreview: '24px' },
  { label: 'Rectangular', valor: 'Rectangular', radioPreview: '12px' },
]);
const opcionesPisos = ref([
  { label: '1 piso', valor: '1 piso', extraPrecio: 0 },
  { label: '2 pisos', valor: '2 pisos', extraPrecio: 35 },
  { label: '3 pisos', valor: '3 pisos', extraPrecio: 70 },
]);
const opcionesTamano = ref([
  { label: 'Torta pequeña', categoriaTamano: 'Pequeña', porciones: '8-10 porciones', valor: 'Pequeña', precio: 45 },
  { label: 'Torta mediana', categoriaTamano: 'Mediana', porciones: '15-20 porciones', valor: 'Mediana', precio: 65 },
  { label: 'Torta grande', categoriaTamano: 'Grande', porciones: '25-30 porciones', valor: 'Grande', precio: 90 },
]);
const opcionesDecoracion = ref([
  { label: 'Chocolate', valor: 'Chocolate' },
  { label: 'Buttercream', valor: 'Buttercream' },
  { label: 'Fondant', valor: 'Fondant' },
  { label: 'Otro', valor: 'Otro' },
]);
const opcionesRelleno = ref([
  { label: 'Manjar', valor: 'Manjar' },
  { label: 'Fudge', valor: 'Fudge' },
  { label: 'Fresa', valor: 'Fresa' },
  { label: 'Otro', valor: 'Otro' },
]);
const chipsSugerenciasApi = ref([
  'Agregar estrellas y brillos',
  'Agregar corazones',
  'Agregar mariposas',
  'Agregar bolitas dulces en los bordes',
  'Agregar rosetas de crema en el borde',
]);

const precioServidor = ref(0);
const tematicaSeleccionada = ref('cumpleanos');

const tematicaActualObj = computed(() => {
  return (
    opcionesTematicas.value.find((t) => t.id === tematicaSeleccionada.value) ||
    opcionesTematicas.value[0] ||
    ocasionesPorDefecto[0]
  );
});

const esCumpleanosSeleccionado = computed(() => {
  const norm = String(tematicaSeleccionada.value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return norm.includes('cumple');
});

const frasePaso2Actual = computed(() => {
  const paso2Obj = biscochitoData.find((b) => b.paso === 2);
  if (esCumpleanosSeleccionado.value) {
    return (
      paso2Obj?.fraseCumpleanos ||
      '¡Sube aquí la foto de lo que quieres que vaya en tu torta de cumpleaños! ¡Yo saco el motivo principal para ponerlo como protagonista y te aviso al toque cuando esté listo!'
    );
  }
  return (
    paso2Obj?.fraseOtrasOcasiones ||
    '¡Aquí le damos vida al motivo de tu torta! ¡Puedes elegir qué detalles poner o subir una foto guía para que quede espectacular!'
  );
});

const rutaAudioPaso2Actual = computed(() => {
  const paso2Obj = biscochitoData.find((b) => b.paso === 2);
  if (esCumpleanosSeleccionado.value) {
    return paso2Obj?.audioCumpleanos || '/personalizar/audios/audio-paso-2-cumpleanos.mp3';
  }
  return paso2Obj?.audioOtrasOcasiones || '/personalizar/audios/audio-paso-2-otras.mp3';
});

const fraseBiscochitoActiva = computed(() => {
  if (pasoActual.value === 2) return frasePaso2Actual.value;
  return biscochitoActual.value?.frase || '';
});

const reproducirVozPaso = (pasoObj = biscochitoActual.value) => {
  if (!vozActivada.value || !pasoObj) return;
  detenerAudioBiscochito();
  const esPaso2 = pasoObj.paso === 2;
  const rutaAudio = esPaso2 ? rutaAudioPaso2Actual.value : `/personalizar/audios/audio-paso-${pasoObj.paso}.mp3`;
  const fraseFallback = esPaso2 ? frasePaso2Actual.value : pasoObj.frase;

  const audio = new Audio(rutaAudio);
  audioActual = audio;
  reproduciendoAudio.value = true;

  audio.onended = () => {
    reproduciendoAudio.value = false;
    audioActual = null;
  };
  audio.onerror = () => {
    audioActual = null;
    hablarConSpeechFallback(fraseFallback);
  };
  audio.play().catch(() => {
    audioActual = null;
    hablarConSpeechFallback(fraseFallback);
  });
};

const responderAvisoVoz = (aceptarAyuda) => {
  mostrarAvisoVoz.value = false;
  vozActivada.value = Boolean(aceptarAyuda);
  if (vozActivada.value) {
    reproducirVozPaso(biscochitoActual.value);
  } else {
    detenerAudioBiscochito();
  }
};

const alternarVozBiscochito = () => {
  vozActivada.value = !vozActivada.value;
  if (vozActivada.value) {
    reproducirVozPaso(biscochitoActual.value);
  } else {
    detenerAudioBiscochito();
  }
};

// ============================================================================
// SECCIÓN 5: MOTIVO EN PASO 2, VISIÓN POR COMPUTADORA Y MONTAJE 3D
// ============================================================================
const modoMotivo = ref('foto');
const motivoTextoLibre = ref('');
const chipsMotivoSeleccionados = ref([]);

const mostrarExtrasPaso3 = computed(() => {
  return esCumpleanosSeleccionado.value || modoMotivo.value !== 'especificar';
});

const sugerenciasMotivoPorOcasion = {
  boda: ['Rosas blancas y detalles dorados', 'Topper elegante de pareja', 'Encaje comestible y perlas', 'Hojas verdes y flores naturales'],
  aniversario: ['Rosas rojas y corazones sutiles', 'Detalles dorados y elegantes', 'Flores suaves y perlas', 'Estilo romántico con brillos'],
  promocion: ['Birrete y cinta de promoción', 'Estrellas y detalles dorados', 'Pergamino o diploma decorativo', 'Acabado festivo en tonos de promoción'],
  bautizo: ['Paloma blanca y cruz delicada', 'Angelito y nubes suaves', 'Flores blancas y perlas', 'Detalles celestes o beige suaves'],
  'baby-shower': ['Osito tierno y estrellitas', 'Zapatitos o biberón decorativo', 'Nubes suaves y luna', 'Tonos pastel celeste o rosado'],
};

const chipsMotivoOcasionActual = computed(() => {
  const key = String(tematicaSeleccionada.value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return sugerenciasMotivoPorOcasion[key] || sugerenciasMotivoPorOcasion.boda;
});

const toggleChipMotivo = (labelEs) => {
  const idx = chipsMotivoSeleccionados.value.indexOf(labelEs);
  if (idx >= 0) {
    chipsMotivoSeleccionados.value.splice(idx, 1);
  } else {
    chipsMotivoSeleccionados.value.push(labelEs);
  }
};

const motivoEspecificadoCombinado = computed(() => {
  return [...chipsMotivoSeleccionados.value, motivoTextoLibre.value.trim()]
    .filter(Boolean)
    .join(', ');
});

const tituloFotoPaso2 = computed(() => {
  if (tematicaSeleccionada.value === 'cumpleanos') {
    return 'Sube la foto de lo que quieres que vaya en tu torta (motivo principal)';
  }
  if (tematicaSeleccionada.value === 'boda') return 'Define el motivo principal para tu torta de boda';
  if (tematicaSeleccionada.value === 'promocion') return 'Define el motivo principal para tu torta de promoción';
  if (tematicaSeleccionada.value === 'bautizo') return 'Define el motivo principal para tu torta de bautizo';
  if (tematicaSeleccionada.value === 'aniversario') return 'Define el motivo principal para tu torta de aniversario';
  return 'Define el motivo principal para tu torta de Baby Shower';
});

const fotoReferenciaFile = ref(null);
const fotoReferenciaPreview = ref('');
const fotoRecortadaSinFondo = ref('');
const quitandoFondo = ref(false);
const fotoReferenciaNombre = ref('');
const inputArchivoRef = ref(null);
const arrastrandoEnPaso = ref(false);
const arrastrandoSobrePreview = ref(false);
const cantidadPersonasDetectadas = ref(0);
const esGrupoTresOMas = computed(() => cantidadPersonasDetectadas.value >= 3);
const modoFoto = ref('cutout_3d');

const paletas = [
  { id: 'auto', label: 'Según mi foto', en: '' },
  { id: 'lila', label: 'Lila y rosado', en: 'lavender purple and soft pink' },
  { id: 'azul', label: 'Azul y plateado', en: 'sky blue and silver' },
  { id: 'rojo', label: 'Rojo y negro', en: 'deep red and black' },
  { id: 'dorado', label: 'Dorado y blanco', en: 'white and gold' },
  { id: 'pastel', label: 'Pastel multicolor', en: 'soft pastel rainbow' },
];
const paletaSeleccionada = ref('auto');

const estilosAcabado = [
  { id: 'rosetas', label: 'Rosetas de crema', en: 'ruffled buttercream rosettes along the top edge' },
  { id: 'ombre', label: 'Degradado (ombré)', en: 'smooth ombre gradient sides, clean top edge' },
  { id: 'drip', label: 'Chorreado (drip)', en: 'glossy drip glaze cascading from the top edge' },
  { id: 'minimalista', label: 'Liso minimalista', en: 'clean smooth frosting with crisp edges' },
  { id: 'acuarela', label: 'Acuarela', en: 'soft watercolor brush-stroke frosting' },
  { id: 'semi_desnuda', label: 'Semi desnuda', en: 'semi-naked style with visible sponge layers and fresh berries' },
];
const estiloAcabadoId = ref('rosetas');

const estiloAcabadoObj = computed(() => {
  return estilosAcabado.find((e) => e.id === estiloAcabadoId.value) || estilosAcabado[0];
});
const estiloAcabadoEn = computed(() => {
  return estiloAcabadoObj.value?.en || 'ruffled buttercream rosettes along the top edge';
});

const densidad = ref('sencilla');
const notaCliente = ref('');
const guiaIA = ref({ tema: '', paleta: '', elementos: [] });
const chipsEnMapa = ref({});

const paletaFinalEn = computed(() => {
  if (paletaSeleccionada.value === 'auto') return guiaIA.value.paleta || '';
  return paletas.find((p) => p.id === paletaSeleccionada.value)?.en || '';
});

const mensajeReglaFoto = computed(() => {
  if (!fotoReferenciaPreview.value) return '';
  if (esGrupoTresOMas.value) return 'Querido pastelero, su imagen será generada en 3D.';
  return 'Listo pastelero, ¿cuál de las 2 opciones eliges?';
});

const sincronizarModoSegunPersonas = (anunciarVoz = true) => {
  if (!fotoReferenciaPreview.value) return;
  if (esGrupoTresOMas.value) {
    modoFoto.value = 'cutout_3d';
    if (anunciarVoz) {
      hablarMensajePastelero('Querido pastelero, su imagen será generada en 3D.');
    }
  } else if (anunciarVoz) {
    hablarMensajePastelero('Listo pastelero, ¿cuál de las 2 opciones eliges?');
  }
};

const elegirModoFoto = (nuevoModo) => {
  if (nuevoModo === 'integrated' && esGrupoTresOMas.value) return;
  modoFoto.value = nuevoModo;
  if (disenoGenerado.value) {
    componerImagen3D();
  }
  if (vozActivada.value) {
    hablarMensajePastelero(
      nuevoModo === 'cutout_3d'
        ? '¡Perfecto! Tu imagen irá impresa en 3D sobre la torta.'
        : '¡Genial! Integraremos tu foto dentro del diseño de la torta.'
    );
  }
};

let faceDetectorPromise = null;

const obtenerFaceDetector = async () => {
  if (!faceDetectorPromise) {
    faceDetectorPromise = (async () => {
      const { FaceDetector, FilesetResolver } = await import('@mediapipe/tasks-vision');
      const fileset = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
      );
      return FaceDetector.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite',
        },
        runningMode: 'IMAGE',
        minDetectionConfidence: 0.4,
      });
    })();
  }
  return faceDetectorPromise;
};

const detectarRostrosEnNavegador = async (file) => {
  if (!file) return 0;
  try {
    const detector = await obtenerFaceDetector();
    const bitmap = await createImageBitmap(file);
    const count = detector.detect(bitmap).detections?.length || 0;
    bitmap.close?.();
    return count;
  } catch (e) {
    console.warn('Detector de rostros no disponible:', e);
    faceDetectorPromise = null;
    return 0;
  }
};

const cargarImagenElemento = (src) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
};

const estimarPersonasPorSilueta = async (urlPng) => {
  try {
    const img = await cargarImagenElemento(urlPng);
    const esc = 200 / Math.max(img.naturalWidth, img.naturalHeight);
    const w = Math.max(1, Math.round(img.naturalWidth * esc));
    const h = Math.max(1, Math.round(img.naturalHeight * esc));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h).data;
    let minX = w;
    let maxX = 0;
    let minY = h;
    let maxY = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 40) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX <= minX || maxY <= minY) return 0;
    const ratio = (maxX - minX + 1) / (maxY - minY + 1);
    return ratio >= 1.15 ? 3 : 0;
  } catch {
    return 0;
  }
};

const quitarFondoDeFoto = async (file) => {
  fotoRecortadaSinFondo.value = '';
  if (!file) return;
  quitandoFondo.value = true;
  try {
    const mod = await import('@imgly/background-removal');
    const removeBg = mod.removeBackground || mod.default;
    if (typeof removeBg !== 'function') {
      throw new Error('removeBackground no disponible');
    }
    const blobSinFondo = await removeBg(file);
    fotoRecortadaSinFondo.value = URL.createObjectURL(blobSinFondo);
    const estimado = await estimarPersonasPorSilueta(fotoRecortadaSinFondo.value);
    if (estimado > cantidadPersonasDetectadas.value) {
      cantidadPersonasDetectadas.value = estimado;
      sincronizarModoSegunPersonas(false);
    }
  } catch (e) {
    console.error('removeBackground falló:', e);
    fotoRecortadaSinFondo.value = '';
    mensajeError.value = 'No pudimos recortar el fondo de tu foto. Prueba con otra imagen o recárgala.';
  } finally {
    quitandoFondo.value = false;
    if (disenoGenerado.value && modoFoto.value === 'cutout_3d') {
      await componerImagen3D();
    }
  }
};

const imagenTopperActiva = computed(() => {
  return fotoRecortadaSinFondo.value || fotoReferenciaPreview.value || '';
});

const marcoPreviewRef = ref(null);
const posicionTopper = ref('libre');
const topperPctX = ref(50);
const topperPctY = ref(28);
const topperScale = ref(1.2);
const imagenCompuesta3D = ref('');

let arrastrandoTopper = false;
let startPointerX = 0;
let startPointerY = 0;
let basePctX = 50;
let basePctY = 28;

const clampPct = (val) => Math.min(92, Math.max(8, val));

const aplicarPresetPosicion = (preset) => {
  posicionTopper.value = preset;
  if (preset === 'corona') {
    topperPctX.value = 50;
    topperPctY.value = 22;
    topperScale.value = 1.25;
  } else if (preset === 'frente') {
    topperPctX.value = 50;
    topperPctY.value = 58;
    topperScale.value = 1.15;
  } else if (preset === 'centro') {
    topperPctX.value = 50;
    topperPctY.value = 42;
    topperScale.value = 1.2;
  }
  if (disenoGenerado.value) {
    componerImagen3D();
  }
};

const iniciarArrastreTopper = (e) => {
  e.preventDefault();
  e.stopPropagation();
  arrastrandoTopper = true;
  posicionTopper.value = 'libre';
  startPointerX = e.clientX;
  startPointerY = e.clientY;
  basePctX = topperPctX.value;
  basePctY = topperPctY.value;
  e.currentTarget.setPointerCapture?.(e.pointerId);
};

const moverArrastreTopper = (e) => {
  if (!arrastrandoTopper) return;
  const rect = marcoPreviewRef.value?.getBoundingClientRect();
  const ancho = rect?.width || 360;
  const alto = rect?.height || 420;
  const deltaPctX = ((e.clientX - startPointerX) / ancho) * 100;
  const deltaPctY = ((e.clientY - startPointerY) / alto) * 100;
  topperPctX.value = clampPct(basePctX + deltaPctX);
  topperPctY.value = clampPct(basePctY + deltaPctY);
};

const finalizarArrastreTopper = () => {
  if (!arrastrandoTopper) return;
  arrastrandoTopper = false;
  if (disenoGenerado.value) {
    componerImagen3D();
  }
};

const cambiarEscalaTopper = (delta) => {
  topperScale.value = Math.min(1.9, Math.max(0.55, Number((topperScale.value + delta).toFixed(2))));
  if (disenoGenerado.value) {
    componerImagen3D();
  }
};

const centrarTopper = () => {
  aplicarPresetPosicion('centro');
};

const componerImagen3D = async () => {
  if (!imagenGeneradaUrl.value || !fotoRecortadaSinFondo.value || modoFoto.value !== 'cutout_3d') {
    imagenCompuesta3D.value = '';
    return;
  }
  try {
    const [cakeImg, photoImg] = await Promise.all([
      cargarImagenElemento(imagenGeneradaUrl.value),
      cargarImagenElemento(fotoRecortadaSinFondo.value),
    ]);
    const canvas = document.createElement('canvas');
    const w = cakeImg.naturalWidth || 768;
    const h = cakeImg.naturalHeight || 768;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(cakeImg, 0, 0, w, h);

    const cutoutW = w * 0.42 * topperScale.value;
    const ratio = (photoImg.naturalHeight || 1) / (photoImg.naturalWidth || 1);
    const cutoutH = cutoutW * ratio;
    const cx = (topperPctX.value / 100) * w;
    const cy = (topperPctY.value / 100) * h;
    const dx = cx - cutoutW / 2;
    const dy = cy - cutoutH / 2;

    ctx.save();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.drawImage(photoImg, dx, dy, cutoutW, cutoutH);
    ctx.restore();

    imagenCompuesta3D.value = canvas.toDataURL('image/jpeg', 0.92);
  } catch {
    imagenCompuesta3D.value = '';
  }
};

const extrayendoPrompt = ref(false);
const promptExtraido = ref('');
const promptListo = ref(false);
const editandoPrompt = ref(false);

const resumirTextoCorto = (texto = '', maxLen = 260) => {
  const limpio = String(texto || '')
    .replace(/[_#`~]+/g, '')
    .replace(/\b\d+\s*|\b\d+\s*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (limpio.length <= maxLen) return limpio;
  const corte = limpio.slice(0, maxLen);
  const ultimoEspacio = corte.lastIndexOf(' ');
  return `${ultimoEspacio > 40 ? corte.slice(0, ultimoEspacio) : corte}...`;
};

const chipsSeleccionados = ref([]);
const chipsDinamicos = computed(() => chipsSugerenciasApi.value);

const toggleChipAdicional = (chip) => {
  const idx = chipsSeleccionados.value.indexOf(chip);
  if (idx >= 0) {
    chipsSeleccionados.value.splice(idx, 1);
  } else {
    chipsSeleccionados.value.push(chip);
  }
};

const detalleCombinadoCliente = computed(() => {
  if (!mostrarExtrasPaso3.value) return '';
  return chipsSeleccionados.value.join(', ');
});

const configuracion = reactive({
  forma: 'Redonda',
  pisos: '1 piso',
  tamano: 'Mediana',
  decoracion: 'Chocolate',
  relleno: 'Manjar',
});

const decoracionPersonalizada = ref('');
const rellenoPersonalizado = ref('');

const formaActualObj = computed(() => {
  return (
    opcionesForma.value.find((f) => f.valor === configuracion.forma) ||
    opcionesForma.value[0] || { label: configuracion.forma, valor: configuracion.forma, radioPreview: '24px' }
  );
});

const pisosActualObj = computed(() => {
  return (
    opcionesPisos.value.find((p) => p.valor === configuracion.pisos) ||
    opcionesPisos.value[0] || { label: configuracion.pisos, valor: configuracion.pisos, extraPrecio: 0 }
  );
});

const tamanoActualObj = computed(() => {
  return (
    opcionesTamano.value.find((t) => t.valor === configuracion.tamano) ||
    opcionesTamano.value[0] || {
      label: configuracion.tamano,
      categoriaTamano: configuracion.tamano,
      porciones: '',
      valor: configuracion.tamano,
      precio: 65,
    }
  );
});

const decoracionFinal = computed(() => {
  if (configuracion.decoracion === 'Otro') {
    return decoracionPersonalizada.value.trim() || 'Cobertura especial';
  }
  return configuracion.decoracion;
});

const rellenoFinal = computed(() => {
  if (configuracion.relleno === 'Otro') {
    return rellenoPersonalizado.value.trim() || 'Relleno especial';
  }
  return configuracion.relleno;
});

const calcularPrecioEstimadoLocal = () => {
  const baseTamano = Number(tamanoActualObj.value?.precio ?? 65);
  const extraPiso = Number(pisosActualObj.value?.extraPrecio ?? 0);
  return Math.max(0, baseTamano + extraPiso);
};

const actualizarPrecioDesdeBackend = async () => {
  precioServidor.value = calcularPrecioEstimadoLocal();
  try {
    const motivoCtx =
      modoMotivo.value === 'especificar' && !esCumpleanosSeleccionado.value
        ? motivoEspecificadoCombinado.value
        : promptExtraido.value;
    const res = await api.post('/cakes/quote', {
      pisos: configuracion.pisos,
      tamano: configuracion.tamano,
      tematica: tematicaSeleccionada.value,
      guide_prompt: resumirTextoCorto(motivoCtx, 220),
    });
    const data = res.data?.data ?? res.data;
    if (typeof data?.precio === 'number') {
      precioServidor.value = data.precio;
    }
    if (Array.isArray(data?.sugerencias) && data.sugerencias.length > 0 && !fotoReferenciaFile.value) {
      chipsSugerenciasApi.value = data.sugerencias;
      chipsSeleccionados.value = chipsSeleccionados.value.filter((c) => data.sugerencias.includes(c));
    }
  } catch {
    // Mantiene el cálculo estimado local si /cakes/quote no responde
  }
};

const precioCalculado = computed(() => Number(precioServidor.value || 0));

watch(
  [() => configuracion.pisos, () => configuracion.tamano, tematicaSeleccionada, promptExtraido],
  () => {
    actualizarPrecioDesdeBackend();
  }
);

watch(editandoPrompt, (estaEditando) => {
  if (!estaEditando && promptExtraido.value.trim()) {
    actualizarPrecioDesdeBackend();
  }
});

const normalizarCategoria = (cat = '') =>
  String(cat)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

const inferirCategoriaTamano = (texto = '') => {
  const norm = normalizarCategoria(texto);
  if (norm.includes('pequen') || norm.includes('mini')) return 'Pequeña';
  if (norm.includes('grand') || norm.includes('familiar')) return 'Grande';
  return 'Mediana';
};

const cargarOpcionesPersonalizacion = async () => {
  try {
    const res = await api.get('/customization-options');
    const raw = res.data?.data ?? res.data;

    if (Array.isArray(raw)) {
      const tematicasApi = raw
        .filter((item) => ['ocasion', 'ocasiones', 'tematica', 'tematicas'].includes(normalizarCategoria(item.category)))
        .map((item) => {
          const label = item.name ?? item.label ?? 'Cumpleaños';
          const id = label
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-');
          return {
            id,
            label,
            subtitulo: item.subtitulo ?? '',
            imagenIcono: item.imagenIcono ?? '/personalizar/infantil.png',
            frasePorDefecto: `¡Feliz ${label} `,
          };
        });
      opcionesTematicas.value = tematicasApi.length > 0 ? tematicasApi : [...ocasionesPorDefecto];

      const formasApi = raw
        .filter((item) => ['forma', 'formas'].includes(normalizarCategoria(item.category)))
        .map((item) => ({
          label: item.name ?? item.label,
          valor: item.name ?? item.valor,
          radioPreview: item.radioPreview ?? '24px',
        }));
      if (formasApi.length > 0) opcionesForma.value = formasApi;

      const pisosApi = raw
        .filter((item) => ['piso', 'pisos'].includes(normalizarCategoria(item.category)))
        .map((item) => ({
          label: item.name ?? item.label,
          valor: item.name ?? item.valor,
          extraPrecio: Number(item.extra_price ?? item.extraPrecio ?? 0),
        }));
      if (pisosApi.length > 0) opcionesPisos.value = pisosApi;

      const tamanosApi = raw
        .filter((item) => ['tamano', 'tamanos', 'tamaño', 'tamaños'].includes(normalizarCategoria(item.category)))
        .map((item) => {
          const rawLabel = item.name ?? item.label ?? 'Mediana';
          const catTamano = inferirCategoriaTamano(rawLabel);
          const labelConPrefijo = /^torta\s+/i.test(rawLabel)
            ? rawLabel
            : `Torta ${rawLabel.charAt(0).toLowerCase()}${rawLabel.slice(1)}`;
          return {
            label: labelConPrefijo,
            categoriaTamano: catTamano,
            porciones: item.porciones ?? '',
            valor: item.valor ?? rawLabel,
            precio: Number(item.extra_price ?? item.precio ?? 0),
          };
        });
      if (tamanosApi.length > 0) opcionesTamano.value = tamanosApi;

      const decoracionesApi = raw
        .filter((item) => ['decoracion', 'decoraciones', 'cobertura', 'coberturas'].includes(normalizarCategoria(item.category)))
        .map((item) => ({
          label: item.name ?? item.label,
          valor: item.name ?? item.valor,
        }));
      if (decoracionesApi.length > 0) {
        const tieneOtro = decoracionesApi.some((d) => normalizarCategoria(d.valor) === 'otro');
        opcionesDecoracion.value = tieneOtro
          ? decoracionesApi
          : [...decoracionesApi, { label: 'Otro', valor: 'Otro' }];
      }

      const rellenosApi = raw
        .filter((item) => ['relleno', 'rellenos'].includes(normalizarCategoria(item.category)))
        .map((item) => ({
          label: item.name ?? item.label,
          valor: item.name ?? item.valor,
        }));
      if (rellenosApi.length > 0) {
        const tieneOtro = rellenosApi.some((r) => normalizarCategoria(r.valor) === 'otro');
        opcionesRelleno.value = tieneOtro
          ? rellenosApi
          : [...rellenosApi, { label: 'Otro', valor: 'Otro' }];
      }
    } else {
      const data = raw ?? {};
      opcionesTematicas.value =
        Array.isArray(data.tematicas) && data.tematicas.length > 0
          ? data.tematicas
          : [...ocasionesPorDefecto];
      if (Array.isArray(data.formas) && data.formas.length > 0) opcionesForma.value = data.formas;
      if (Array.isArray(data.pisos) && data.pisos.length > 0) opcionesPisos.value = data.pisos;
      if (Array.isArray(data.tamanos) && data.tamanos.length > 0) {
        opcionesTamano.value = data.tamanos.map((t) => {
          const rawLabel = t.name ?? t.label ?? t.valor ?? 'Mediana';
          const catTamano = t.categoriaTamano ?? inferirCategoriaTamano(rawLabel);
          const labelConPrefijo = /^torta\s+/i.test(rawLabel)
            ? rawLabel
            : `Torta ${rawLabel.charAt(0).toLowerCase()}${rawLabel.slice(1)}`;
          return {
            ...t,
            label: labelConPrefijo,
            categoriaTamano: catTamano,
            valor: t.valor ?? rawLabel,
            precio: Number(t.extra_price ?? t.precio ?? 0),
          };
        });
      }
      if (Array.isArray(data.decoraciones) && data.decoraciones.length > 0) {
        const tieneOtro = data.decoraciones.some((d) => normalizarCategoria(d.valor) === 'otro');
        opcionesDecoracion.value = tieneOtro
          ? data.decoraciones
          : [...data.decoraciones, { label: 'Otro', valor: 'Otro' }];
      }
      if (Array.isArray(data.rellenos) && data.rellenos.length > 0) {
        const tieneOtro = data.rellenos.some((r) => normalizarCategoria(r.valor) === 'otro');
        opcionesRelleno.value = tieneOtro
          ? data.rellenos
          : [...data.rellenos, { label: 'Otro', valor: 'Otro' }];
      }
      if (Array.isArray(data.sugerencias) && data.sugerencias.length > 0) {
        chipsSugerenciasApi.value = data.sugerencias;
      }
    }

    if (
      opcionesTematicas.value.length > 0 &&
      !opcionesTematicas.value.some((t) => t.id === tematicaSeleccionada.value)
    ) {
      tematicaSeleccionada.value = opcionesTematicas.value[0].id;
    }
    if (opcionesForma.value.length > 0 && !opcionesForma.value.some((f) => f.valor === configuracion.forma)) {
      configuracion.forma = opcionesForma.value[0].valor;
    }
    if (opcionesPisos.value.length > 0 && !opcionesPisos.value.some((p) => p.valor === configuracion.pisos)) {
      configuracion.pisos = opcionesPisos.value[0].valor;
    }
    if (opcionesTamano.value.length > 0 && !opcionesTamano.value.some((t) => t.valor === configuracion.tamano)) {
      configuracion.tamano = opcionesTamano.value[0].valor;
    }
    if (
      opcionesDecoracion.value.length > 0 &&
      !opcionesDecoracion.value.some((d) => d.valor === configuracion.decoracion)
    ) {
      configuracion.decoracion = opcionesDecoracion.value[0].valor;
    }
    if (opcionesRelleno.value.length > 0 && !opcionesRelleno.value.some((r) => r.valor === configuracion.relleno)) {
      configuracion.relleno = opcionesRelleno.value[0].valor;
    }

    await actualizarPrecioDesdeBackend();
  } catch (err) {
    console.error('Error al cargar opciones de personalización:', err);
    precioServidor.value = calcularPrecioEstimadoLocal();
  }
};

// ============================================================================
// SECCIÓN 6: DATOS DE ENTREGA, IA, HISTORIAL DE COMUNIDAD Y CARRITO
// ============================================================================
const edadCliente = ref('');
const saludoPredeterminado = ref('¡Feliz Cumpleaños ');
const nombreHomenajeado = ref('');
const sinDedicatoria = ref(false);
const fechaEntrega = ref('');
const nombreCreador = ref('');
const mostrarTodoResumen = ref(false);

watch(
  tematicaSeleccionada,
  (nuevaTematica) => {
    if (!sinDedicatoria.value && tematicaActualObj.value?.frasePorDefecto !== undefined) {
      saludoPredeterminado.value = tematicaActualObj.value.frasePorDefecto;
    }
    const norm = normalizarCategoria(nuevaTematica);
    if (norm.includes('cumple')) {
      modoMotivo.value = 'foto';
    } else if (!fotoReferenciaFile.value) {
      modoMotivo.value = 'especificar';
      chipsSeleccionados.value = [];
    }
    chipsMotivoSeleccionados.value = [];
    if (pasoActual.value === 2 && vozActivada.value && !mostrarAvisoVoz.value) {
      reproducirVozPaso(biscochitoActual.value);
    }
  },
  { immediate: true }
);

const usarOtraOcasionLibre = () => {
  sinDedicatoria.value = false;
  saludoPredeterminado.value = '';
};
const activarSinDedicatoria = () => {
  sinDedicatoria.value = true;
  saludoPredeterminado.value = '';
  nombreHomenajeado.value = '';
};
const restaurarSaludoOcasion = () => {
  sinDedicatoria.value = false;
  saludoPredeterminado.value = tematicaActualObj.value?.frasePorDefecto || '';
};

const dedicatoriaCompleta = computed(() => {
  if (sinDedicatoria.value) return '';
  const saludo = saludoPredeterminado.value.trim();
  const nombre = nombreHomenajeado.value.trim();
  if (!saludo && !nombre) return '';
  if (!nombre) return saludo;
  return `${saludo} ${nombre}!`.replace(/!+/g, '!');
});

const seleccionarModoMotivo = (nuevoModo) => {
  if (esCumpleanosSeleccionado.value) {
    modoMotivo.value = 'foto';
    return;
  }
  modoMotivo.value = nuevoModo;
  if (nuevoModo === 'especificar') {
    chipsMotivoSeleccionados.value = [];
    if (fotoReferenciaFile.value) {
      quitarFoto();
    }
  }
};

const cargandoIA = ref(false);
const disenoGenerado = ref(false);
const imagenGeneradaUrl = ref('');
const resumenGenerado = ref(null);
const mensajeError = ref('');
const mostrarModalAdvertencia = ref(false);
const mostrarModalHistorial = ref(false);
const historialTortasUsuarios = ref([]);
const cargandoHistorial = ref(false);
const errorHistorial = ref('');

const resolverImagenProducto = (ruta) => {
  if (!ruta) return '/images/torta_fresa.jpg';
  if (ruta.startsWith('http://') || ruta.startsWith('https://') || ruta.startsWith('data:')) {
    return ruta;
  }
  const limpia = ruta.replace(/^\/+/, '');
  return limpia.startsWith('storage/') ? `/${limpia}` : `/storage/${limpia}`;
};

const mapearTortaHistorial = (item, idx = 0) => {
  const pisosNum = normalizarPisos(item.pisos);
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
  };
};

const cargarHistorialUsuarios = async () => {
  cargandoHistorial.value = true;
  errorHistorial.value = '';
  const endpoints = ['/cakes/history', '/cakes/community', '/cakes'];
  for (const ep of endpoints) {
    try {
      const res = await api.get(ep);
      const lista = Array.isArray(res.data) ? res.data : res.data?.data || res.data?.cakes || [];
      if (Array.isArray(lista)) {
        historialTortasUsuarios.value = lista.map((item, idx) => mapearTortaHistorial(item, idx));
        cargandoHistorial.value = false;
        return;
      }
    } catch {
      // Intenta con el siguiente endpoint disponible
    }
  }
  historialTortasUsuarios.value = [];
  errorHistorial.value = 'No se pudo consultar el historial de tortas desde el servidor.';
  cargandoHistorial.value = false;
};

onMounted(async () => {
  await cargarOpcionesPersonalizacion();
  await cargarHistorialUsuarios();
});

const registrarReutilizacionEnServidor = async (tortaItem) => {
  if (!tortaItem?.id || String(tortaItem.id).startsWith('bd-')) return null;
  try {
    const res = await api.post(`/cakes/${tortaItem.id}/reuse`);
    await cargarHistorialUsuarios();
    return res.data || null;
  } catch {
    return null;
  }
};

const seleccionarTortaHistorial = async (tortaItem) => {
  await registrarReutilizacionEnServidor(tortaItem);
  if (opcionesForma.value.some((f) => f.valor === tortaItem.forma)) {
    configuracion.forma = tortaItem.forma;
  }
  const numPisos = normalizarPisos(tortaItem.pisos);
  const etiquetaPisos = `${numPisos} ${numPisos === 1 ? 'piso' : 'pisos'}`;
  if (opcionesPisos.value.some((p) => p.valor === etiquetaPisos)) {
    configuracion.pisos = etiquetaPisos;
  }
  if (opcionesTamano.value.some((t) => t.valor === tortaItem.tamano)) {
    configuracion.tamano = tortaItem.tamano;
  }
  if (opcionesDecoracion.value.some((d) => d.valor === tortaItem.sabor)) {
    configuracion.decoracion = tortaItem.sabor;
  } else if (tortaItem.sabor) {
    configuracion.decoracion = 'Otro';
    decoracionPersonalizada.value = tortaItem.sabor;
  }
  if (opcionesRelleno.value.some((r) => r.valor === tortaItem.relleno)) {
    configuracion.relleno = tortaItem.relleno;
  } else if (tortaItem.relleno) {
    configuracion.relleno = 'Otro';
    rellenoPersonalizada.value = tortaItem.relleno;
  }
  if (tortaItem.guide_prompt) {
    promptExtraido.value = resumirTextoCorto(tortaItem.guide_prompt, 220);
    promptListo.value = true;
  }
  if (tortaItem.especificaciones) {
    chipsSeleccionados.value = tortaItem.especificaciones
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  imagenGeneradaUrl.value = tortaItem.imagen;
  imagenCompuesta3D.value = '';
  disenoGenerado.value = false;
  resumenGenerado.value = null;
  mostrarTodoResumen.value = false;
  mostrarModalHistorial.value = false;
  pasoActual.value = 3;
};

const agregarDirectoDesdeHistorial = async (tortaItem) => {
  await registrarReutilizacionEnServidor(tortaItem);
  const item = {
    id: `torta-hist-${Date.now()}`,
    nombre: `${tortaItem.titulo} ${tortaItem.sabor} / ${tortaItem.relleno} (De: ${tortaItem.usuario})`,
    precio: Number(tortaItem.precio || 0),
    cantidad: 1,
    imagen: tortaItem.imagen,
    esPersonalizada: true,
    tipo: 'personalizada',
  };
  if (cartStore.addToCart) {
    cartStore.addToCart(item);
  } else if (cartStore.items) {
    cartStore.items.push(item);
  }
  mostrarModalHistorial.value = false;
  router.push('/carrito');
};

const mostrarTopper3DEnVista = computed(() => {
  return Boolean(
    imagenGeneradaUrl.value &&
      fotoRecortadaSinFondo.value &&
      modoFoto.value === 'cutout_3d' &&
      (esCumpleanosSeleccionado.value || modoMotivo.value === 'foto')
  );
});

const imagenVistaPrevia = computed(() => {
  if (disenoGenerado.value && mostrarTopper3DEnVista.value && imagenCompuesta3D.value && !arrastrandoTopper) {
    return imagenCompuesta3D.value;
  }
  return imagenGeneradaUrl.value || fotoReferenciaPreview.value || '';
});

const abrirSelectorFoto = () => {
  if (!esCumpleanosSeleccionado.value) {
    modoMotivo.value = 'foto';
  }
  if (inputArchivoRef.value) inputArchivoRef.value.click();
};

const extraerPromptDeFoto = async (file) => {
  extrayendoPrompt.value = true;
  promptListo.value = false;
  editandoPrompt.value = false;
  promptExtraido.value = '';
  mensajeError.value = '';
  chipsSeleccionados.value = [];

  try {
    const formData = new FormData();
    formData.append('foto_guia_tematica', file);
    formData.append('contexto', tematicaActualObj.value.label);
    formData.append('nota_cliente', notaCliente.value.trim());

    const res = await api.post('/cakes/extract-guide-prompt', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    const extraido = resumirTextoCorto(res.data?.guide_prompt || '', 220);
    promptExtraido.value = extraido || `Motivo principal de ${file.name} para ${tematicaActualObj.value.label}`;
    guiaIA.value = {
      tema: res.data?.tema || '',
      paleta: res.data?.paleta || '',
      elementos: Array.isArray(res.data?.elementos) ? res.data.elementos : [],
    };
    chipsEnMapa.value = res.data?.sugerencias_en || {};
    const conteoApi = Number(res.data?.personas_count ?? 0);
    if (conteoApi > 0) {
      cantidadPersonasDetectadas.value = Math.max(cantidadPersonasDetectadas.value, conteoApi);
    }
    sincronizarModoSegunPersonas(true);
    if (Array.isArray(res.data?.sugerencias) && res.data.sugerencias.length > 0) {
      chipsSugerenciasApi.value = res.data.sugerencias;
    }
    promptListo.value = true;
  } catch (error) {
    console.error('Error al extraer prompt:', error);
    promptExtraido.value = `Motivo principal (${file.name}) para ${tematicaActualObj.value.label}`;
    sincronizarModoSegunPersonas(true);
    promptListo.value = true;
  } finally {
    extrayendoPrompt.value = false;
  }
};

const reanalizarConNota = () => {
  if (fotoReferenciaFile.value && !extrayendoPrompt.value) {
    extraerPromptDeFoto(fotoReferenciaFile.value);
  }
};

const procesarArchivo = async (file) => {
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    mensajeError.value = 'Selecciona una imagen válida (JPG, PNG o WEBP).';
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    mensajeError.value = 'La imagen no debe superar los 5 MB.';
    return;
  }

  modoMotivo.value = 'foto';
  mensajeError.value = '';
  cantidadPersonasDetectadas.value = 0;
  modoFoto.value = 'cutout_3d';
  topperPctX.value = 50;
  topperPctY.value = 28;
  topperScale.value = 1.2;
  posicionTopper.value = 'libre';
  imagenCompuesta3D.value = '';

  fotoReferenciaFile.value = file;
  fotoReferenciaNombre.value = file.name;
  imagenGeneradaUrl.value = '';
  disenoGenerado.value = false;
  resumenGenerado.value = null;
  mostrarTodoResumen.value = false;

  const reader = new FileReader();
  reader.onload = (e) => {
    fotoReferenciaPreview.value = e.target?.result || '';
  };
  reader.readAsDataURL(file);

  const rostrosNav = await detectarRostrosEnNavegador(file);
  if (rostrosNav > cantidadPersonasDetectadas.value) {
    cantidadPersonasDetectadas.value = rostrosNav;
  }
  sincronizarModoSegunPersonas(false);

  await Promise.all([quitarFondoDeFoto(file), extraerPromptDeFoto(file)]);
};

const onSeleccionarArchivo = (event) => {
  const file = event.target.files?.[0];
  procesarArchivo(file);
};

const onDropFoto = (event) => {
  arrastrandoEnPaso.value = false;
  arrastrandoSobrePreview.value = false;
  const file = event.dataTransfer?.files?.[0];
  if (file) procesarArchivo(file);
};

const quitarFoto = () => {
  fotoReferenciaFile.value = null;
  fotoReferenciaPreview.value = '';
  fotoRecortadaSinFondo.value = '';
  fotoReferenciaNombre.value = '';
  imagenCompuesta3D.value = '';
  cantidadPersonasDetectadas.value = 0;
  modoFoto.value = 'cutout_3d';
  topperPctX.value = 50;
  topperPctY.value = 28;
  topperScale.value = 1.2;
  posicionTopper.value = 'libre';
  promptExtraido.value = '';
  promptListo.value = false;
  editandoPrompt.value = false;
  extrayendoPrompt.value = false;
  chipsSeleccionados.value = [];
  guiaIA.value = { tema: '', paleta: '', elementos: [] };
  chipsEnMapa.value = {};
  notaCliente.value = '';
  paletaSeleccionada.value = 'auto';
  if (inputArchivoRef.value) inputArchivoRef.value.value = '';
  actualizarPrecioDesdeBackend();
};

const siguientePaso = () => {
  mensajeError.value = '';
  if (extrayendoPrompt.value) {
    mensajeError.value = 'Espera a que termine de extraerse el prompt de tu foto.';
    return;
  }
  if (pasoActual.value < totalPasos) pasoActual.value += 1;
};

const anteriorPaso = () => {
  mensajeError.value = '';
  if (pasoActual.value > 1) pasoActual.value -= 1;
};

const irAPaso = (destino) => {
  mensajeError.value = '';
  if (extrayendoPrompt.value) {
    mensajeError.value = 'Espera a que termine de extraerse el prompt de tu foto.';
    return;
  }
  pasoActual.value = destino;
};

const generarDisenoIA = async () => {
  mensajeError.value = '';
  if (extrayendoPrompt.value) {
    mensajeError.value = 'Espera a que termine de extraerse el prompt de tu foto.';
    return;
  }

  cargandoIA.value = true;
  try {
    const modoMotivoFinal = esCumpleanosSeleccionado.value ? 'foto' : modoMotivo.value;
    const usaFoto = modoMotivoFinal === 'foto' && Boolean(fotoReferenciaFile.value);
    const modoFinalFoto = usaFoto ? (esGrupoTresOMas.value ? 'cutout_3d' : modoFoto.value) : 'none';
    const motivoLimpio = resumirTextoCorto(promptExtraido.value, 220);
    const motivoEspEs = modoMotivoFinal === 'especificar' ? motivoEspecificadoCombinado.value : '';
    const specsEnFinal = mostrarExtrasPaso3.value
      ? chipsSeleccionados.value.map((c) => chipsEnMapa.value[c]).filter(Boolean).join(', ')
      : '';

    const formData = new FormData();
    formData.append('tematica', tematicaActualObj.value.label);
    formData.append('ocasion', tematicaActualObj.value.label);
    formData.append('modo_motivo', modoMotivoFinal);
    if (motivoEspEs) {
      formData.append('motivo_especificado', motivoEspEs);
    }
    formData.append('paleta', paletaFinalEn.value);
    formData.append('estilo_acabado', estiloAcabadoEn.value);
    formData.append('densidad', densidad.value);
    formData.append('tema', guiaIA.value.tema || '');
    formData.append('nota_cliente', notaCliente.value.trim());
    formData.append('elementos', (guiaIA.value.elementos || []).slice(0, 3).join(', '));
    formData.append('especificaciones_en', specsEnFinal);
    formData.append('forma', configuracion.forma);
    formData.append('pisos', configuracion.pisos);
    formData.append('tamano', configuracion.tamano);
    formData.append('sabor', decoracionFinal.value);
    formData.append('relleno', rellenoFinal.value);
    formData.append('edad_fecha', edadCliente.value.trim());
    formData.append('dedicatoria', dedicatoriaCompleta.value);
    formData.append('especificaciones', detalleCombinadoCliente.value);
    if (nombreCreador.value.trim()) {
      formData.append('usuario_nombre', nombreCreador.value.trim());
    }
    if (fechaEntrega.value) {
      formData.append('fecha_entrega', fechaEntrega.value);
    }
    if (motivoLimpio && modoMotivoFinal === 'foto') {
      formData.append('guide_prompt', motivoLimpio);
    }
    if (usaFoto && fotoReferenciaFile.value) {
      formData.append('foto_referencia', fotoReferenciaFile.value);
      formData.append('foto_guia_tematica', fotoReferenciaFile.value);
    }

    const res = await api.post('/cakes/generate', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    const url = res.data?.image_url;
    if (!url) {
      throw new Error('No se recibió una imagen generada.');
    }

    imagenGeneradaUrl.value = url;
    disenoGenerado.value = true;

    if (usaFoto && fotoRecortadaSinFondo.value && modoFinalFoto === 'cutout_3d') {
      await componerImagen3D();
    } else {
      imagenCompuesta3D.value = '';
    }

    const precioFinal = Number(res.data?.cake?.precio ?? precioCalculado.value);
    if (precioFinal > 0) {
      precioServidor.value = precioFinal;
    }

    const motivoResumen =
      modoMotivoFinal === 'foto'
        ? resumirTextoCorto(motivoLimpio, 240)
        : resumirTextoCorto(motivoEspEs, 260);

    resumenGenerado.value = {
      ocasion: tematicaActualObj.value.label,
      forma: configuracion.forma,
      pisos: configuracion.pisos,
      tamano: tamanoActualObj.value.label,
      decoracion: decoracionFinal.value,
      relleno: rellenoFinal.value,
      paleta:
        paletaSeleccionada.value === 'auto'
          ? guiaIA.value.paleta || ''
          : paletas.find((p) => p.id === paletaSeleccionada.value)?.label || '',
      estiloAcabado: estiloAcabadoObj.value?.label || '',
      densidad: densidad.value === 'recargada' ? 'Recargada' : 'Sencilla',
      estiloFoto: usaFoto
        ? modoFinalFoto === 'cutout_3d'
          ? 'Impresa en 3D'
          : 'En la torta'
        : modoMotivoFinal === 'especificar'
        ? 'Especificado por texto'
        : '',
      motivoFoto: motivoResumen,
      adicionales: detalleCombinadoCliente.value,
      edad: edadCliente.value.trim(),
      dedicatoria: dedicatoriaCompleta.value,
      fechaEntrega: fechaEntrega.value,
      creador: nombreCreador.value.trim(),
      precio: precioFinal,
    };

    let tortaGuardada = res.data?.cake ? mapearTortaHistorial(res.data.cake) : null;
    if (!tortaGuardada) {
      const saveRes = await api.post('/cakes', {
        usuario_nombre: nombreCreador.value.trim() || 'Cliente Diogo',
        titulo: `Torta ${tematicaActualObj.value.label} ${configuracion.pisos}`,
        tematica: tematicaActualObj.value.label,
        forma: configuracion.forma,
        pisos: normalizarPisos(configuracion.pisos),
        tamano: configuracion.tamano,
        sabor: decoracionFinal.value,
        relleno: rellenoFinal.value,
        especificaciones: detalleCombinadoCliente.value || null,
        guide_prompt: motivoResumen || null,
        dedicatoria: dedicatoriaCompleta.value || null,
        precio: precioFinal,
        image_url: imagenVistaPrevia.value || url,
        compartida_comunidad: true,
      });
      if (saveRes.data?.data) {
        tortaGuardada = mapearTortaHistorial(saveRes.data.data);
      }
    }

    if (tortaGuardada) {
      historialTortasUsuarios.value = [
        tortaGuardada,
        ...historialTortasUsuarios.value.filter((t) => t.id !== tortaGuardada.id),
      ];
      errorHistorial.value = '';
    }

    pasoActual.value = 6;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (err) {
    mensajeError.value = err.response?.data?.message || err.message || 'No se pudo generar la torta.';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } finally {
    cargandoIA.value = false;
  }
};

const confirmarAgregarCarrito = async () => {
  const creador = nombreCreador.value.trim() || nombreHomenajeado.value.trim() || 'Cliente';
  const titulo = `Torta ${tematicaActualObj.value.label} ${configuracion.forma} ${configuracion.pisos} (${tamanoActualObj.value.label})`;
  const fechaLimpia = fechaEntrega.value?.trim() || '';
  const extraEntrega = fechaLimpia ? ` [Entrega: ${fechaLimpia}]` : '';
  const textoFinal = dedicatoriaCompleta.value
    ? `${titulo} - Tarjeta: "${dedicatoriaCompleta.value}"${extraEntrega}`
    : `${titulo}${extraEntrega}`;

  const item = {
    id: `torta-ia-${Date.now()}`,
    nombre: `${textoFinal} (Para: ${creador})`,
    precio: precioCalculado.value,
    cantidad: 1,
    imagen: imagenVistaPrevia.value,
    esPersonalizada: true,
    tipo: 'personalizada',
    fechaEntrega: fechaLimpia || null,
    fecha_entrega: fechaLimpia || null,
  };

  if (fechaLimpia) {
    cartStore.fechaEntrega = fechaLimpia;
    cartStore.fechaEntregaProgramada = fechaLimpia;
    if (typeof cartStore.setFechaEntrega === 'function') {
      cartStore.setFechaEntrega(fechaLimpia);
    }
  }

  if (cartStore.addToCart) {
    cartStore.addToCart(item);
  } else if (cartStore.items) {
    cartStore.items.push(item);
  }

  mostrarModalAdvertencia.value = false;
  router.push('/carrito');
};

const reiniciarTodo = () => {
  detenerAudioBiscochito();
  pasoActual.value = 1;
  if (opcionesTematicas.value.length > 0) {
    tematicaSeleccionada.value = opcionesTematicas.value[0].id;
  }
  modoMotivo.value = 'foto';
  motivoTextoLibre.value = '';
  chipsMotivoSeleccionados.value = [];
  quitarFoto();
  estiloAcabadoId.value = 'rosetas';
  densidad.value = 'sencilla';
  if (opcionesForma.value.length > 0) configuracion.forma = opcionesForma.value[0].valor;
  if (opcionesPisos.value.length > 0) configuracion.pisos = opcionesPisos.value[0].valor;
  if (opcionesTamano.value.length > 0) configuracion.tamano = opcionesTamano.value[0].valor;
  if (opcionesDecoracion.value.length > 0) configuracion.decoracion = opcionesDecoracion.value[0].valor;
  if (opcionesRelleno.value.length > 0) configuracion.relleno = opcionesRelleno.value[0].valor;
  decoracionPersonalizada.value = '';
  rellenoPersonalizado.value = '';
  edadCliente.value = '';
  sinDedicatoria.value = false;
  saludoPredeterminado.value = tematicaActualObj.value?.frasePorDefecto || '';
  nombreHomenajeado.value = '';
  fechaEntrega.value = '';
  nombreCreador.value = '';
  imagenGeneradaUrl.value = '';
  imagenCompuesta3D.value = '';
  disenoGenerado.value = false;
  resumenGenerado.value = null;
  mostrarTodoResumen.value = false;
  mensajeError.value = '';
  actualizarPrecioDesdeBackend();
};

watch(
  pasoActual,
  () => {
    gifBiscochitoError.value = false;
    animarDialogo.value = false;
    requestAnimationFrame(() => {
      animarDialogo.value = true;
    });
    if (vozActivada.value && !mostrarAvisoVoz.value) {
      reproducirVozPaso(biscochitoActual.value);
    }
  },
  { immediate: true }
);

watch(esCumpleanosSeleccionado, () => {
  if (pasoActual.value === 2 && vozActivada.value && !mostrarAvisoVoz.value) {
    reproducirVozPaso(biscochitoActual.value);
  }
});

<!-- ======================================================================== -->
<!-- SECCIÓN 7: ESTRUCTURA VISUAL (TEMPLATE) -->
<!-- ======================================================================== -->
<template>
  <section class="disena-torta py-4 bg-crema-suave min-vh-100">
    <div class="container" style="max-width: 1080px;">
      <!-- CABECERA GENERAL Y CONTROLES SUPERIORES -->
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
            {{ vozActivada ? 'Voz activa' : 'Voz apagada' }}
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

      <!-- Input oculto para selección de archivo desde disco -->
      <input
        ref="inputArchivoRef"
        type="file"
        accept="image/*"
        class="d-none"
        @change="onSeleccionarArchivo"
      >

      <!-- Alerta de validación o error -->
      <div v-if="mensajeError" class="alert alert-danger rounded-3 shadow-sm border-0 mb-3" role="alert">
        <strong>{{ mensajeError }}</strong>
      </div>

      <div class="row g-4 align-items-start">
        <!-- COLUMNA IZQUIERDA: VISTA PREVIA INTERACTIVA Y BOTÓN NOTORIO PARA GENERAR OTRA VERSIÓN -->
        <div class="col-12 col-lg-5 lg-sticky-preview">
          <div
            class="card border-0 shadow-sm p-3 p-md-4 rounded-4 bg-white drop-zone-card"
            :class="{ 'drop-zone-activa': arrastrandoSobrePreview }"
            @dragover.prevent="arrastrandoSobrePreview = true"
            @dragleave.prevent="arrastrandoSobrePreview = false"
            @drop.prevent="onDropFoto"
          >
            <div class="d-flex justify-content-between align-items-center mb-2 gap-2">
              <span class="badge bg-rosa-suave text-marron px-3 py-1 rounded-pill style-micro fw-bold">
                {{ tematicaActualObj.label }} · {{ configuracion.pisos }} · {{ tamanoActualObj.label }}
              </span>
              <span class="badge bg-crema-suave text-muted border px-2 py-1 rounded-pill style-micro">
                Vista referencial
              </span>
            </div>

            <!-- Marco de vista previa + recorte movible -->
            <div
              ref="marcoPreviewRef"
              class="marco-preview-ia overflow-hidden border position-relative d-flex align-items-center justify-content-center p-2"
              :style="{ borderRadius: formaActualObj.radioPreview }"
            >
              <img
                v-if="imagenVistaPrevia"
                :src="imagenVistaPrevia"
                @error="(e) => { e.target.src = '/images/torta_fresa.jpg'; }"
                alt="Vista previa referencial de torta"
                class="w-100 h-auto"
              >
              <div v-else class="text-center px-3 py-5 text-muted small">
                <div class="fw-bold text-marron mb-1">Tu vista previa referencial aparecerá aquí</div>
                {{
                  esCumpleanosSeleccionado
                    ? 'Sube la foto del motivo principal o genera tu torta.'
                    : 'Especifica lo que deseas en tu torta, sube una foto o genera tu torta.'
                }}
              </div>

              <img
                v-if="mostrarTopper3DEnVista && (!imagenCompuesta3D || arrastrandoTopper) && imagenTopperActiva"
                :src="imagenTopperActiva"
                alt="Motivo sobre torta"
                class="topper-cutout-libre"
                :class="{ arrastrando: arrastrandoTopper }"
                :style="{
                  left: `${topperPctX}%`,
                  top: `${topperPctY}%`,
                  transform: `translate(-50%, -50%) scale(${topperScale})`,
                }"
                @pointerdown="iniciarArrastreTopper"
                @pointermove="moverArrastreTopper"
                @pointerup="finalizarArrastreTopper"
                @pointercancel="finalizarArrastreTopper"
              >

              <div v-if="cargandoIA" class="loading-overlay d-flex flex-column align-items-center justify-content-center">
                <div class="spinner-border text-naranja mb-2" role="status"></div>
                <span class="fw-bold text-marron small">Creando tu torta...</span>
              </div>
            </div>

            <!-- Controles de posición libre y escala del recorte -->
            <div v-if="mostrarTopper3DEnVista && disenoGenerado" class="mt-2 p-2 rounded-3 bg-crema-suave border">
              <div class="style-micro text-marron fw-semibold text-center mb-2">
                Arrastra la imagen a cualquier parte de la torta o usa un atajo:
              </div>
              <div class="d-flex justify-content-center flex-wrap gap-1 mb-2">
                <button
                  type="button"
                  class="btn btn-sm rounded-pill px-2 py-0 style-micro fw-bold"
                  :class="posicionTopper === 'corona' ? 'btn-naranja text-white' : 'btn-outline-secondary'"
                  @click="aplicarPresetPosicion('corona')"
                >
                  Corona superior
                </button>
                <button
                  type="button"
                  class="btn btn-sm rounded-pill px-2 py-0 style-micro fw-bold"
                  :class="posicionTopper === 'frente' ? 'btn-naranja text-white' : 'btn-outline-secondary'"
                  @click="aplicarPresetPosicion('frente')"
                >
                  Frente torta
                </button>
                <button
                  type="button"
                  class="btn btn-sm rounded-pill px-2 py-0 style-micro fw-bold"
                  :class="posicionTopper === 'centro' ? 'btn-naranja text-white' : 'btn-outline-secondary'"
                  @click="aplicarPresetPosicion('centro')"
                >
                  Centro
                </button>
              </div>
              <div class="d-flex justify-content-center align-items-center gap-2">
                <button
                  type="button"
                  class="btn btn-sm btn-outline-secondary py-0 px-2 style-micro"
                  @click="cambiarEscalaTopper(-0.1)"
                >
                  -
                </button>
                <span class="style-micro text-marron fw-bold">Tamaño {{ Math.round(topperScale * 100) }}%</span>
                <button
                  type="button"
                  class="btn btn-sm btn-outline-secondary py-0 px-2 style-micro"
                  @click="cambiarEscalaTopper(0.1)"
                >
                  +
                </button>
                <button
                  type="button"
                  class="btn btn-sm btn-link text-naranja p-0 style-micro fw-bold text-decoration-none"
                  @click="centrarTopper"
                >
                  Centrar
                </button>
              </div>
            </div>

            <!-- Miniatura del motivo fotográfico importado -->
            <div v-if="disenoGenerado && fotoReferenciaPreview" class="d-flex align-items-center gap-2 mt-3 p-2 rounded-3 bg-crema-suave border">
              <img
                :src="fotoReferenciaPreview"
                alt="Motivo de foto importada"
                class="rounded-2 border flex-shrink-0"
                style="width: 44px; height: 44px; object-fit: cover;"
              >
              <div class="min-w-0 flex-grow-1">
                <div class="style-micro fw-bold text-marron">Motivo de tu foto importada</div>
                <div class="style-micro text-muted text-truncate">
                  {{ fotoReferenciaNombre }} · {{ modoFoto === 'cutout_3d' ? 'Impresa en 3D' : 'En la torta' }}
                </div>
              </div>
            </div>

            <!-- Reemplazo del bloque de costo bajo la imagen: botón notorio con color del sistema -->
            <div class="mt-3 pt-3 border-top">
              <button
                v-if="disenoGenerado || imagenVistaPrevia"
                type="button"
                class="btn btn-regenerar-destacado w-100 py-2 px-3 rounded-3 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2"
                :disabled="cargandoIA || extrayendoPrompt"
                @click="generarDisenoIA"
              >
                <span v-if="cargandoIA" class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                <span>{{ cargandoIA ? 'Generando otra versión...' : 'Generar otra versión' }}</span>
              </button>
              <div v-if="disenoGenerado && imagenVistaPrevia && pasoActual !== 6" class="mt-2 text-center">
                <button
                  type="button"
                  class="btn btn-sm btn-link text-naranja fw-bold p-0 style-micro text-decoration-none"
                  @click="irAPaso(6)"
                >
                  Ir al Paso 6 para agregar al carrito →
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- COLUMNA DERECHA: LIBRITO INTERACTIVO DE 6 PASOS CON BISCOCHITO -->
        <div class="col-12 col-lg-7">
          <div class="card border-0 shadow-sm p-3 p-md-4 rounded-4 bg-white libro-hoja">
            <div>
              <!-- Encabezado del paso actual y píldoras de navegación rápida -->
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
                    :class="{ activa: pasoActual === num }"
                    @click="irAPaso(num)"
                  >
                    {{ num }}
                  </button>
                </div>
              </div>

              <!-- Avatar animado y globo de diálogo de Biscochito -->
              <div class="biscochito-inline mb-4 d-flex align-items-start gap-2 gap-sm-3">
                <div class="biscochito-avatar flex-shrink-0 text-center" style="width: 100px;">
                  <img
                    v-if="!gifBiscochitoError"
                    :src="biscochitoActual.gif"
                    :alt="`Biscochito - Paso ${pasoActual}`"
                    class="biscochito-gif-libre"
                    @error="onErrorGifBiscochito"
                  >
                  <div v-else class="py-3 style-micro text-marron fw-bold">Biscochito</div>
                  <div class="style-micro fw-bold text-marron mt-1">Biscochito</div>
                </div>
                <div
                  class="globo-dialogo position-relative flex-grow-1 p-3 rounded-4 border"
                  :class="{ 'globo-animado': animarDialogo }"
                >
                  <span class="globo-cola" aria-hidden="true"></span>
                  <div class="d-flex justify-content-between align-items-start gap-2">
                    <p class="text-marron fw-semibold small m-0">
                      {{ fraseBiscochitoActiva }}
                    </p>
                    <button
                      v-if="vozActivada"
                      type="button"
                      class="btn btn-sm btn-link text-naranja p-0 fw-bold style-micro text-decoration-none flex-shrink-0"
                      title="Escuchar nuevamente este paso"
                      @click="reproducirVozPaso(biscochitoActual)"
                    >
                      {{ reproduciendoAudio ? 'Hablando...' : 'Repetir' }}
                    </button>
                  </div>
                </div>
              </div>

              <!-- PASO 1: OCASIÓN / TEMÁTICA -->
              <div v-show="pasoActual === 1" class="hoja-contenido">
                <label class="fw-bold text-marron small d-block mb-2">¿Qué celebramos hoy? Elige una ocasión:</label>
                <div class="row g-2">
                  <div v-for="tem in opcionesTematicas" :key="tem.id" class="col-6 col-md-4">
                    <div
                      class="card-opcion-paso p-3 rounded-3 border cursor-pointer d-flex flex-column align-items-center text-center gap-2 h-100"
                      :class="{ activa: tematicaSeleccionada === tem.id }"
                      @click="tematicaSeleccionada = tem.id"
                    >
                      <img
                        :src="tem.imagenIcono"
                        :alt="tem.label"
                        style="width: 34px; height: 34px; object-fit: contain;"
                      >
                      <div>
                        <div class="fw-bold text-marron small">{{ tem.label }}</div>
                        <div class="text-muted style-micro">{{ tem.subtitulo }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- PASO 2: MOTIVO O FOTO DE REFERENCIA -->
              <div v-show="pasoActual === 2" class="hoja-contenido">
                <div
                  class="zona-guia-ia p-3 rounded-3 border"
                  :class="{ 'drop-zone-activa': arrastrandoEnPaso }"
                  @dragover.prevent="arrastrandoEnPaso = true"
                  @dragleave.prevent="arrastrandoEnPaso = false"
                  @drop.prevent="onDropFoto"
                >
                  <div class="fw-bold text-marron small mb-1">{{ tituloFotoPaso2 }}</div>
                  <div v-if="!esCumpleanosSeleccionado" class="mb-3">
                    <p class="text-muted style-micro mb-2">
                      Elige cómo quieres definir el motivo principal de tu {{ tematicaActualObj.label.toLowerCase() }}:
                    </p>
                    <div class="row g-2">
                      <div class="col-12 col-sm-6">
                        <div
                          class="card-opcion-paso p-3 rounded-3 border cursor-pointer h-100"
                          :class="{ activa: modoMotivo === 'especificar' }"
                          @click="seleccionarModoMotivo('especificar')"
                        >
                          <div class="fw-bold text-marron small">1. Especificar qué quiero</div>
                          <div class="text-muted style-micro mt-1">
                            Elige detalles rápidos o escribe lo que deseas sin subir foto.
                          </div>
                        </div>
                      </div>
                      <div class="col-12 col-sm-6">
                        <div
                          class="card-opcion-paso p-3 rounded-3 border cursor-pointer h-100"
                          :class="{ activa: modoMotivo === 'foto' }"
                          @click="seleccionarModoMotivo('foto')"
                        >
                          <div class="fw-bold text-marron small">2. Subir foto de referencia</div>
                          <div class="text-muted style-micro mt-1">
                            Sube una imagen guía para que la IA analice el motivo y colores.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div v-if="!esCumpleanosSeleccionado && modoMotivo === 'especificar'" class="bg-white p-3 rounded-3 border">
                    <label class="fw-bold text-marron style-micro d-block mb-2">
                      Detalles sugeridos para {{ tematicaActualObj.label }} (puedes elegir varios):
                    </label>
                    <div class="d-flex flex-wrap gap-2 mb-3">
                      <button
                        v-for="item in chipsMotivoOcasionActual"
                        :key="item"
                        type="button"
                        class="btn btn-sm rounded-pill chip-sugerencia style-micro px-3 py-1 fw-semibold"
                        :class="{ 'chip-activa': chipsMotivoSeleccionados.includes(item) }"
                        @click="toggleChipMotivo(item)"
                      >
                        {{ chipsMotivoSeleccionados.includes(item) ? '✓ ' : '+ ' }}{{ item }}
                      </button>
                    </div>
                    <label class="fw-bold text-marron style-micro d-block mb-1">
                      ¿Algo más específico que quieras que vaya en la torta?
                    </label>
                    <input
                      type="text"
                      v-model="motivoTextoLibre"
                      class="form-control form-control-sm rounded-3"
                      placeholder="Ej. flores de hortensia, iniciales en dorado, estilo clásico..."
                    >
                    <div v-if="motivoEspecificadoCombinado" class="mt-2 p-2 rounded-2 bg-crema-suave border style-micro text-marron">
                      <strong>Motivo elegido:</strong> {{ motivoEspecificadoCombinado }}
                    </div>
                  </div>

                  <div v-else>
                    <p class="text-muted style-micro mb-3">
                      Esta imagen define el motivo principal de tu torta y nos ayuda a sugerirte detalles que combinen con ella. La vista previa es referencial.
                    </p>
                    <div class="mb-3">
                      <label class="fw-bold text-marron style-micro d-block mb-1">
                        ¿Qué es? (opcional, ayuda mucho a que la torta quede como la imaginas)
                      </label>
                      <input
                        type="text"
                        v-model="notaCliente"
                        class="form-control form-control-sm rounded-3"
                        placeholder="Ej. BTS, Minions, Haaland, Frozen..."
                        @change="reanalizarConNota"
                      >
                    </div>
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
                          :src="imagenTopperActiva"
                          alt="Foto de referencia"
                          class="rounded-2 border flex-shrink-0"
                          style="width: 56px; height: 56px; object-fit: contain; background: #fffbf7;"
                        >
                        <div class="min-w-0 flex-grow-1">
                          <div class="fw-bold text-marron small text-truncate">{{ fotoReferenciaNombre }}</div>
                          <div v-if="quitandoFondo || extrayendoPrompt" class="d-flex align-items-center gap-2 mt-1">
                            <div class="spinner-border spinner-border-sm text-naranja" role="status"></div>
                            <span class="style-micro fw-bold text-marron">
                              {{
                                quitandoFondo
                                  ? 'Recortando fondo de la imagen...'
                                  : 'Analizando imagen y preparando recomendaciones...'
                              }}
                            </span>
                          </div>
                          <div v-else-if="promptListo" class="mt-1">
                            <span class="badge bg-success text-white style-micro">Motivo listo para la torta</span>
                          </div>
                        </div>
                      </div>

                      <div class="mt-3 pt-3 border-top">
                        <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                          <span class="style-micro fw-bold text-marron">{{ mensajeReglaFoto }}</span>
                          <button
                            v-if="vozActivada"
                            type="button"
                            class="btn btn-sm btn-link text-naranja p-0 style-micro fw-bold text-decoration-none"
                            @click="sincronizarModoSegunPersonas(true)"
                          >
                            Escuchar
                          </button>
                        </div>
                        <div v-if="esGrupoTresOMas" class="mt-2 p-2 rounded-3 border bg-crema-suave style-micro fw-bold text-marron">
                          Detectamos un grupo de personas: tu imagen irá impresa en 3D sobre la torta.
                        </div>
                        <div v-else class="row g-2 mt-1">
                          <div class="col-6">
                            <button
                              type="button"
                              class="btn w-100 text-start p-2 rounded-3 border"
                              :class="modoFoto === 'integrated' ? 'btn-naranja text-white' : 'btn-light text-marron'"
                              @click="elegirModoFoto('integrated')"
                            >
                              <div class="fw-bold small">En la torta</div>
                              <div class="style-micro">Integrada (1 o 2 personas)</div>
                            </button>
                          </div>
                          <div class="col-6">
                            <button
                              type="button"
                              class="btn w-100 text-start p-2 rounded-3 border"
                              :class="modoFoto === 'cutout_3d' ? 'btn-naranja text-white' : 'btn-light text-marron'"
                              @click="elegirModoFoto('cutout_3d')"
                            >
                              <div class="fw-bold small">Impresa en 3D</div>
                              <div class="style-micro">Recorte 3D sin fondo</div>
                            </button>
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
              </div>

              <!-- PASO 3: COLORES, ESTILO DE ACABADO, DENSIDAD Y DETALLES EXTRA -->
              <div v-show="pasoActual === 3" class="hoja-contenido">
                <div class="mb-3">
                  <label class="fw-bold text-marron small d-block mb-2">Colores de tu torta</label>
                  <div class="d-flex flex-wrap gap-2">
                    <button
                      v-for="p in paletas"
                      :key="p.id"
                      type="button"
                      class="btn btn-sm rounded-pill chip-sugerencia style-micro px-3 py-2 fw-semibold"
                      :class="{ 'chip-activa': paletaSeleccionada === p.id }"
                      @click="paletaSeleccionada = p.id"
                    >
                      {{ p.label }}
                    </button>
                  </div>
                  <div v-if="paletaSeleccionada === 'auto' && guiaIA.paleta" class="style-micro text-muted mt-1">
                    Colores sugeridos según tu foto: {{ guiaIA.paleta }}
                  </div>
                </div>

                <div class="mb-3">
                  <label class="fw-bold text-marron small d-block mb-2">Estilo de acabado</label>
                  <div class="row g-2">
                    <div v-for="est in estilosAcabado" :key="est.id" class="col-6 col-md-4">
                      <div
                        class="card-opcion-paso p-2 text-center rounded-3 border cursor-pointer h-100 d-flex align-items-center justify-content-center"
                        :class="{ activa: estiloAcabadoId === est.id }"
                        @click="estiloAcabadoId = est.id"
                      >
                        <div class="fw-bold text-marron small">{{ est.label }}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="mb-3">
                  <label class="fw-bold text-marron small d-block mb-2">Nivel de decoración</label>
                  <div class="row g-2">
                    <div class="col-6">
                      <div
                        class="card-opcion-paso p-2 text-center rounded-3 border cursor-pointer"
                        :class="{ activa: densidad === 'sencilla' }"
                        @click="densidad = 'sencilla'"
                      >
                        <div class="fw-bold text-marron small">Sencilla</div>
                        <div class="text-muted style-micro">Elegante y limpia</div>
                      </div>
                    </div>
                    <div class="col-6">
                      <div
                        class="card-opcion-paso p-2 text-center rounded-3 border cursor-pointer"
                        :class="{ activa: densidad === 'recargada' }"
                        @click="densidad = 'recargada'"
                      >
                        <div class="fw-bold text-marron small">Recargada</div>
                        <div class="text-muted style-micro">Abundante y con más detalles</div>
                      </div>
                    </div>
                  </div>
                </div>

                <template v-if="mostrarExtrasPaso3">
                  <label class="fw-bold text-marron small d-block mb-1">
                    ¿Qué más te gustaría agregar según tu imagen?
                  </label>
                  <p class="text-muted style-micro mb-3">
                    Toca las opciones que quieras sumar a tu torta (la dedicatoria se entrega en una tarjeta aparte):
                  </p>
                  <div v-if="chipsDinamicos.length > 0" class="bg-crema-suave p-3 rounded-3 border">
                    <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                      <span class="fw-bold text-marron style-micro">
                        Opciones recomendadas ({{ chipsSeleccionados.length }} elegidas):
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
                    <strong>Detalles elegidos:</strong> {{ detalleCombinadoCliente }}
                  </div>
                </template>
              </div>

              <!-- PASO 4: FORMA, PISOS, TAMAÑO, COBERTURA Y RELLENO -->
              <div v-show="pasoActual === 4" class="hoja-contenido">
                <div class="mb-3">
                  <label class="fw-bold text-marron small d-block mb-1">Forma</label>
                  <div class="row g-2">
                    <div v-for="f in opcionesForma" :key="f.valor" class="col-6 col-sm-3">
                      <div
                        class="card-opcion-paso p-2 text-center rounded-3 border cursor-pointer"
                        :class="{ activa: configuracion.forma === f.valor }"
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
                        :class="{ activa: configuracion.pisos === p.valor }"
                        @click="configuracion.pisos = p.valor"
                      >
                        <div class="fw-bold text-marron small">{{ p.label }}</div>
                        <div class="text-naranja style-micro fw-bold">
                          {{ Number(p.extraPrecio || 0) > 0 ? `+ S/ ${Number(p.extraPrecio).toFixed(2)}` : 'Base' }}
                        </div>
                      </div>
                    </div>
                  </div>

                  <label class="fw-bold text-marron small d-block mb-1">
                    Tamaño de torta (pequeña, mediana o grande)
                  </label>
                  <div class="row g-2">
                    <div v-for="t in opcionesTamano" :key="t.valor" class="col-4">
                      <div
                        class="card-opcion-paso p-2 text-center rounded-3 border cursor-pointer h-100"
                        :class="{ activa: configuracion.tamano === t.valor }"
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
                    <label class="fw-bold text-marron small d-block mb-1">Cobertura</label>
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
                        placeholder="Escribe otra cobertura (ej. Chantilly, Ganache, Merengue)..."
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

              <!-- PASO 5: EDAD, DEDICATORIA, FECHA Y NOMBRE -->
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
                    <label class="fw-bold text-marron small m-0">
                      Dedicatoria y nombre (se entrega en tarjeta aparte)
                    </label>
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
                        :class="{ active: sinDedicatoria }"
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
                    Se omitirá la tarjeta de dedicatoria.
                  </div>
                  <div v-if="dedicatoriaCompleta" class="style-micro text-naranja fw-bold mt-1">
                    Tarjeta adicional: {{ dedicatoriaCompleta }}
                  </div>
                </div>

                <div class="row g-2">
                  <div class="col-12 col-sm-6">
                    <label class="fw-bold text-marron small d-block mb-1">Fecha de entrega o recojo (opcional)</label>
                    <input type="date" v-model="fechaEntrega" class="form-control form-control-sm rounded-3">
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

              <!-- PASO 6: RESUMEN DE LA TORTA GENERADA ("VER TODO" AL HACER CLIC) -->
              <div v-show="pasoActual === 6" class="hoja-contenido">
                <div v-if="disenoGenerado && resumenGenerado" class="resumen-generado p-3 p-md-4 rounded-4 border">
                  <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <span class="style-micro fw-bold text-naranja text-uppercase">
                      Resumen de tu torta generada
                    </span>
                    <button
                      type="button"
                      class="btn btn-sm btn-link text-naranja p-0 fw-bold style-micro text-decoration-none"
                      @click="mostrarTodoResumen = !mostrarTodoResumen"
                    >
                      {{ mostrarTodoResumen ? 'Ocultar' : 'Ver todo' }}
                    </button>
                  </div>
                  <div class="fw-bold text-marron small mt-1">
                    {{ resumenGenerado.ocasion }} · {{ resumenGenerado.forma }} · {{ resumenGenerado.pisos }} · {{ resumenGenerado.tamano }}
                  </div>

                  <div v-if="mostrarTodoResumen" class="row g-2 style-micro text-marron mt-2 pt-2 border-top">
                    <div class="col-12 col-sm-6">
                      Cobertura: <strong>{{ resumenGenerado.decoracion }}</strong>
                    </div>
                    <div class="col-12 col-sm-6">
                      Relleno: <strong>{{ resumenGenerado.relleno }}</strong>
                    </div>
                    <div v-if="resumenGenerado.estiloAcabado" class="col-12 col-sm-6 text-muted">
                      Acabado: <strong class="text-marron">{{ resumenGenerado.estiloAcabado }}</strong> · Decoración:
                      <strong class="text-marron">{{ resumenGenerado.densidad }}</strong>
                    </div>
                    <div v-if="resumenGenerado.paleta" class="col-12 col-sm-6 text-muted">
                      Colores: <strong class="text-marron">{{ resumenGenerado.paleta }}</strong>
                    </div>
                    <div v-if="resumenGenerado.estiloFoto" class="col-12 col-sm-6 text-muted">
                      Tipo de motivo: <strong class="text-marron">{{ resumenGenerado.estiloFoto }}</strong>
                    </div>
                    <div v-if="resumenGenerado.edad" class="col-12 col-sm-6 text-muted">
                      Edad: <strong class="text-marron">{{ resumenGenerado.edad }}</strong>
                    </div>
                    <div v-if="resumenGenerado.motivoFoto" class="col-12 text-muted">
                      Motivo principal: <span class="text-marron">{{ resumenGenerado.motivoFoto }}</span>
                    </div>
                    <div v-if="resumenGenerado.adicionales" class="col-12 text-muted">
                      Detalles extra: <span class="text-marron">{{ resumenGenerado.adicionales }}</span>
                    </div>
                    <div v-if="resumenGenerado.dedicatoria" class="col-12 text-muted">
                      Tarjeta adicional: <strong class="text-marron">"{{ resumenGenerado.dedicatoria }}"</strong>
                    </div>
                    <div v-if="resumenGenerado.fechaEntrega" class="col-12 col-sm-6 text-muted">
                      Fecha de entrega/recojo: <strong class="text-marron">{{ resumenGenerado.fechaEntrega }}</strong>
                    </div>
                    <div v-if="resumenGenerado.creador" class="col-12 col-sm-6 text-muted">
                      Pedido por: <strong class="text-marron">{{ resumenGenerado.creador }}</strong>
                    </div>
                  </div>
                </div>
                <div v-else class="p-4 rounded-4 border bg-crema-suave text-center">
                  <div class="fw-bold text-marron mb-1">Aún no has generado tu torta final</div>
                  <p class="text-muted small mb-3">
                    Ve al Paso 5 para revisar tus datos y presionar <strong>Generar mi torta</strong>, o genérala ahora mismo.
                  </p>
                  <div class="d-flex justify-content-center flex-wrap gap-2">
                    <button
                      type="button"
                      class="btn btn-outline-secondary rounded-3 px-3 py-2 fw-bold style-micro"
                      @click="irAPaso(5)"
                    >
                      Ir al Paso 5
                    </button>
                    <button
                      type="button"
                      class="btn btn-verde-ia text-white rounded-3 px-4 py-2 fw-bold style-micro"
                      :disabled="cargandoIA"
                      @click="generarDisenoIA"
                    >
                      {{ cargandoIA ? 'Generando imagen...' : 'Generar mi torta' }}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- BOTONES INFERIORES DE NAVEGACIÓN, GENERACIÓN IA Y CARRITO -->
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
                v-if="pasoActual < 5"
                type="button"
                class="btn btn-naranja text-white rounded-3 px-4 py-2 fw-bold shadow-sm"
                @click="siguientePaso"
              >
                Siguiente →
              </button>
              <button
                v-else-if="pasoActual === 5"
                type="button"
                class="btn btn-verde-ia text-white rounded-3 px-4 py-2 fw-bold shadow-sm"
                :disabled="cargandoIA"
                @click="generarDisenoIA"
              >
                {{ cargandoIA ? 'Generando imagen...' : 'Generar mi torta' }}
              </button>
              <button
                v-else
                type="button"
                class="btn btn-naranja text-white rounded-3 px-4 py-2 fw-bold shadow-sm"
                :disabled="!disenoGenerado || !imagenVistaPrevia"
                @click="mostrarModalAdvertencia = true"
              >
                Agregar al carrito · S/ {{ Number(resumenGenerado?.precio ?? precioCalculado).toFixed(2) }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL INICIAL DE AYUDA DE VOZ DE BISCOCHITO -->
    <div v-if="mostrarAvisoVoz" class="modal-backdrop-custom d-flex align-items-center justify-content-center p-3">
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

    <!-- MODAL DE HISTORIAL DE TORTAS DE USUARIOS -->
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

    <!-- MODAL DE CONFIRMACIÓN ANTES DE AGREGAR AL CARRITO -->
    <div v-if="mostrarModalAdvertencia" class="modal-backdrop-custom d-flex align-items-center justify-content-center p-3">
      <div class="modal-card bg-white p-4 rounded-4 shadow-lg text-center">
        <h5 class="fw-bold text-marron mb-2">Confirmar diseño para el carrito</h5>
        <p class="text-muted small mb-3">
          La imagen es referencial y se elaborará de forma artesanal según tus elecciones.
        </p>
        <div class="d-flex gap-2">
          <button
            type="button"
            class="btn btn-outline-secondary w-50 fw-bold rounded-3 small"
            @click="mostrarModalAdvertencia = false"
          >
            Volver
          </button>
          <button
            type="button"
            class="btn btn-naranja text-white w-50 fw-bold rounded-3 small"
            @click="confirmarAgregarCarrito"
          >
            Agregar al carrito
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<!-- ======================================================================== -->
<!-- SECCIÓN 8: ESTILOS DEL COMPONENTE (SCOPED) -->
<!-- ======================================================================== -->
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
.btn-outline-naranja { color: #E56A00; border: 1px solid #E56A00; background-color: #FFF9F2; }
.btn-outline-naranja:hover { background-color: #E56A00; color: #FFFFFF; }
.btn-verde-ia { background-color: #482d1f; border: none; }
.btn-verde-ia:hover { background-color: #5c2e17; }

.btn-regenerar-destacado {
  background: linear-gradient(135deg, #E56A00 0%, #CB5D00 100%);
  color: #FFFFFF;
  border: 2px solid #F3D5B5;
  font-size: 0.92rem;
  letter-spacing: 0.2px;
  transition: transform 0.16s ease, box-shadow 0.16s ease, filter 0.16s ease;
}
.btn-regenerar-destacado:hover:not(:disabled) {
  filter: brightness(1.06);
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(229, 106, 0, 0.32) !important;
  color: #FFFFFF;
}
.btn-regenerar-destacado:active:not(:disabled) {
  transform: translateY(0);
}
.btn-regenerar-destacado:disabled {
  opacity: 0.7;
}

.biscochito-gif-libre { width: 96px; height: 96px; object-fit: contain; background: transparent !important; border: none !important; box-shadow: none !important; border-radius: 0 !important; }
.globo-dialogo { background-color: #FFF9F2; border-color: #F3D5B5 !important; opacity: 0; transform: translateY(8px) scale(0.98); }
.globo-animado { animation: aparecerGlobo 0.34s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
@keyframes aparecerGlobo {
  0% { opacity: 0; transform: translateY(10px) scale(0.96); }
  70% { opacity: 1; transform: translateY(-2px) scale(1.01); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
.globo-cola { position: absolute; left: -9px; top: 22px; width: 16px; height: 16px; background-color: #FFF9F2; border-left: 1px solid #F3D5B5; border-bottom: 1px solid #F3D5B5; transform: rotate(45deg); }

.drop-zone-card { border: 2px dashed transparent !important; transition: all 0.2s ease; }
.drop-zone-activa { border-color: #E56A00 !important; background-color: #FFF9F3 !important; }
.zona-guia-ia { background-color: #FFF9F2; border-color: #F3D5B5 !important; }
.libro-hoja { min-height: 410px; display: flex; flex-direction: column; justify-content: space-between; }
.pagina-pill { width: 30px; height: 30px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 0.8rem; background-color: #FFFDFB; color: #4B2E20; border: 1px solid #E56A00; }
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
.marco-preview-ia { width: 100%; height: auto; min-height: 180px; max-height: none; display: flex; align-items: center; justify-content: center; background-color: #FFFDFB; box-shadow: inset 0 0 0 6px #FFFDFB, 0 6px 16px rgba(75, 46, 32, 0.08); overflow: hidden; }
.marco-preview-ia img.w-100 { width: 100%; height: auto; max-height: none; max-width: 100%; object-fit: contain !important; display: block; }
.topper-cutout-libre { position: absolute; width: 42%; height: auto; cursor: grab; touch-action: none; filter: none !important; box-shadow: none !important; border: none !important; z-index: 4; }
.topper-cutout-libre.arrastrando { cursor: grabbing; }
.loading-overlay { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(255, 255, 255, 0.88); z-index: 10; }
.modal-backdrop-custom { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background-color: rgba(0, 0, 0, 0.5); z-index: 1050; }
.modal-card { width: 100%; max-width: 480px; border-radius: 16px; }
</style>









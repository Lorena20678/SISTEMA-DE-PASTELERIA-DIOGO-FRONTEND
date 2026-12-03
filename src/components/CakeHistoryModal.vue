<template>
  <div class="modal-historial-backdrop" @click.self="$emit('close')">
    <div class="modal-historial-card">
      <div class="modal-historial-header">
        <div class="header-titulo-wrap">
          <span class="badge-comunidad">Historial Real de Tortas · Pastelería Diogo</span>
          <h3>Historial de tortas hechas por usuarios</h3>
          <p>
            {{ tortasFiltradas.length }} {{ tortasFiltradas.length === 1 ? 'diseño registrado' : 'diseños registrados' }} en base de datos · Meta de comunidad: {{ metaReutilizaciones }} reutilizaciones
          </p>
        </div>
        <div class="d-flex gap-2">
          <button type="button" class="btn-refrescar-modal" :disabled="cargando" @click="$emit('refresh')">
            {{ cargando ? 'Cargando...' : '↻ Actualizar' }}
          </button>
          <button type="button" class="btn-cerrar-modal" @click="$emit('close')">
            ✕ Cerrar
          </button>
        </div>
      </div>

      <!-- PISTA DE CARRERA HACIA LA META ARRIBA DE LOS FILTROS -->
      <div class="carrera-meta-box">
        <div class="carrera-meta-top">
          <div class="carrera-lider-info">
            <span class="carrera-tag-meta">Meta: {{ metaReutilizaciones }} reutilizaciones</span>
            <template v-if="liderCarrera">
              <span class="carrera-ganador-texto">
                Va ganando: <strong>{{ liderCarrera.usuario }}</strong>
                <small>· {{ liderCarrera.titulo }}</small>
              </span>
            </template>
            <template v-else>
              <span class="carrera-ganador-texto">
                Aún no hay reutilizaciones · ¡Elige o personaliza una torta para iniciar la carrera!
              </span>
            </template>
          </div>

          <div class="carrera-progreso-num">
            <strong>{{ reutilizacionesLider }} / {{ metaReutilizaciones }}</strong>
            <span>({{ porcentajeMeta }}%)</span>
          </div>
        </div>

        <div class="carrera-pista-wrap">
          <div class="carrera-linea-base">
            <div class="carrera-linea-relleno" :style="{ width: `${porcentajeMeta}%` }"></div>
          </div>

          <div
            class="carrera-conejito-mover"
            :style="{ left: `calc(${porcentajeMeta}% - ${porcentajeMeta * 0.42}px)` }"
            :title="liderCarrera ? `Va ganando: ${liderCarrera.usuario} (${reutilizacionesLider}/${metaReutilizaciones})` : 'Inicio de la carrera'"
          >
            <img
              src="/personalizar/conejito/metaconejito.gif"
              alt="Conejito avanzando hacia la meta"
              class="carrera-gif-conejito"
            />
            <span v-if="liderCarrera" class="carrera-chip-nombre">{{ liderCarrera.usuario }}</span>
          </div>

          <img
            src="/personalizar/conejito/bandera.png"
            alt="Bandera de meta"
            class="carrera-bandera-meta"
            :title="`Meta: ${metaReutilizaciones} reutilizaciones`"
          />
        </div>

        <p class="carrera-ayuda-tip">
          El premio al creador se activa al llegar a {{ metaReutilizaciones }} reutilizaciones. Si distintos usuarios reutilizan tortas de distintos creadores, el nombre del líder cambia en vivo en la pista.
        </p>
      </div>

      <div class="modal-historial-filtros">
        <div class="buscador-wrap">
          <img
            src="/personalizar/conejito/lupa.png"
            alt="Buscar"
            class="icono-lupa"
          />
          <input
            v-model="busqueda"
            type="text"
            class="input-buscar-historial"
            placeholder="Buscar por cliente, temática, sabor, relleno o premio..."
          />
          <button
            v-if="busqueda"
            type="button"
            class="btn-limpiar-busqueda"
            @click="busqueda = ''"
          >
            Limpiar
          </button>
        </div>

        <div class="chips-filtro-historial">
          <button
            v-for="cat in categoriasHistorial"
            :key="cat"
            type="button"
            class="chip-cat-historial"
            :class="{ activo: filtroCategoria === cat }"
            @click="filtroCategoria = cat"
          >
            {{ cat }}
          </button>
        </div>
      </div>

      <div class="modal-historial-body">
        <div v-if="cargando && items.length === 0" class="historial-vacio">
          <p>Cargando historial desde el servidor...</p>
        </div>

        <div v-else-if="errorCarga && items.length === 0" class="historial-vacio">
          <p>{{ errorCarga }}</p>
        </div>

        <div v-else-if="tortasFiltradas.length === 0" class="historial-vacio">
          <p>No hay tortas registradas que coincidan con tu búsqueda o filtro.</p>
        </div>

        <div v-else class="masonry-historial-grid">
          <article
            v-for="item in tortasFiltradas"
            :key="item.id"
            class="pin-torta-card"
            :class="{ 'pin-premio': Boolean(item.premio_desbloqueado) }"
          >
            <div class="pin-imagen-wrap">
              <img :src="item.imagen" :alt="item.titulo" loading="lazy" />
              <span class="pin-badge-ocasion">{{ item.tematica }}</span>
              <span
                v-if="item.premio_desbloqueado"
                class="pin-badge-premio"
              >
                {{ item.etiqueta_premio || `Meta ${metaReutilizaciones} alcanzada` }}
              </span>
              <span class="pin-badge-pisos">
                {{ item.pisos_texto || `${normalizarPisos(item.pisos)} ${normalizarPisos(item.pisos) === 1 ? 'piso' : 'pisos'}` }} · {{ item.tamano }}
              </span>
            </div>

            <div class="pin-contenido">
              <div class="pin-autor-row">
                <span class="pin-avatar">{{ (item.usuario || 'C').charAt(0).toUpperCase() }}</span>
                <div class="pin-autor-info">
                  <strong>{{ item.usuario }}</strong>
                  <small>{{ item.titulo }}</small>
                </div>
                <span class="pin-contador-uso" title="Veces reutilizada por otros usuarios">
                  {{ item.reutilizaciones ?? 0 }}
                </span>
              </div>

              <div
                v-if="item.premio_desbloqueado"
                class="pin-premio-box"
              >
                Premio desbloqueado para <strong>{{ item.usuario }}</strong><span v-if="item.descripcion_premio">: {{ item.descripcion_premio }}</span>
              </div>

              <p class="pin-detalles-sabor">
                {{ item.sabor }} · Relleno: {{ item.relleno }}
              </p>
              <p v-if="item.especificaciones" class="pin-nota-extra">
                “{{ item.especificaciones }}”
              </p>

              <div class="pin-footer-acciones">
                <span class="pin-precio">{{ item.precio_formateado || `S/ ${Number(item.precio || 0).toFixed(2)}` }}</span>
                <div class="pin-botones">
                  <button
                    type="button"
                    class="btn-pin-elegir"
                    @click="$emit('select', item)"
                  >
                    Personalizar
                  </button>
                  <button
                    type="button"
                    class="btn-pin-agregar"
                    @click="$emit('add-to-cart', item)"
                  >
                    Agregar
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import {
  CATEGORIAS_HISTORIAL,
  filtrarTortasHistorial,
  normalizarPisos
} from '@/data/tortasComunidadData'

const props = defineProps({
  items: {
    type: Array,
    default: () => []
  },
  cargando: {
    type: Boolean,
    default: false
  },
  errorCarga: {
    type: String,
    default: ''
  },
  metaReutilizaciones: {
    type: Number,
    default: 100
  },
  lider: {
    type: Object,
    default: null
  },
  porcentajeMetaApi: {
    type: Number,
    default: null
  }
})

defineEmits(['close', 'select', 'add-to-cart', 'refresh'])

const busqueda = ref('')
const filtroCategoria = ref('Todas')

const categoriasHistorial = computed(() => CATEGORIAS_HISTORIAL)

const tortasFiltradas = computed(() =>
  filtrarTortasHistorial(props.items, {
    busqueda: busqueda.value,
    categoria: filtroCategoria.value
  })
)

const liderCarrera = computed(() => {
  if (props.lider) return props.lider
  if (!Array.isArray(props.items) || props.items.length === 0) return null
  const ordenados = [...props.items].sort(
    (a, b) => Number(b.reutilizaciones || 0) - Number(a.reutilizaciones || 0)
  )
  const top = ordenados[0]
  if (!top || Number(top.reutilizaciones || 0) <= 0) return null
  return top
})

const reutilizacionesLider = computed(() => Number(liderCarrera.value?.reutilizaciones || 0))

const porcentajeMeta = computed(() => {
  if (typeof props.porcentajeMetaApi === 'number') {
    return Math.min(100, Math.max(0, props.porcentajeMetaApi))
  }
  const meta = props.metaReutilizaciones || 100
  return Math.min(100, Math.max(0, Math.round((reutilizacionesLider.value / meta) * 100)))
})
</script>

<style scoped>
.modal-historial-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(34, 19, 11, 0.65);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 9999;
}

.modal-historial-card {
  width: 95vw;
  max-width: 1260px;
  height: 90vh;
  max-height: 900px;
  background: #fffcf8;
  border-radius: 24px;
  border: 1px solid #edd8c4;
  box-shadow: 0 24px 60px rgba(45, 24, 12, 0.28);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-historial-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding: 20px 28px 14px;
  background: linear-gradient(135deg, #fff6ec 0%, #fffcf8 100%);
  border-bottom: 1px solid #f0dfd0;
}

.badge-comunidad {
  display: inline-block;
  font-size: 0.78rem;
  font-weight: 700;
  color: #c85800;
  background: #ffedd8;
  padding: 4px 12px;
  border-radius: 999px;
  margin-bottom: 6px;
}

.header-titulo-wrap h3 {
  margin: 0;
  font-size: 1.55rem;
  font-weight: 800;
  color: #4b2e20;
}

.header-titulo-wrap p {
  margin: 4px 0 0;
  font-size: 0.92rem;
  color: #7c6254;
}

.btn-refrescar-modal,
.btn-cerrar-modal {
  background: #ffffff;
  border: 1.5px solid #dec6b2;
  color: #4b2e20;
  font-weight: 700;
  font-size: 0.9rem;
  padding: 9px 16px;
  border-radius: 999px;
  cursor: pointer;
}

.btn-refrescar-modal:hover:not(:disabled),
.btn-cerrar-modal:hover {
  background: #4b2e20;
  color: #ffffff;
  border-color: #4b2e20;
}

.carrera-meta-box {
  padding: 14px 28px 14px;
  background: linear-gradient(180deg, #fffaf3 0%, #fff4e6 100%);
  border-bottom: 1px solid #edd7c2;
}

.carrera-meta-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.carrera-lider-info {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.carrera-tag-meta {
  background: #4b2e20;
  color: #ffffff;
  font-size: 0.76rem;
  font-weight: 800;
  padding: 3px 10px;
  border-radius: 999px;
}

.carrera-ganador-texto {
  font-size: 0.88rem;
  color: #3d2417;
}

.carrera-ganador-texto small {
  color: #7c6254;
  font-size: 0.8rem;
}

.carrera-progreso-num {
  font-size: 0.88rem;
  color: #c85800;
  font-weight: 700;
}

.carrera-pista-wrap {
  position: relative;
  height: 56px;
  display: flex;
  align-items: center;
  padding-right: 36px;
  padding-left: 4px;
}

.carrera-linea-base {
  position: relative;
  width: 100%;
  height: 10px;
  background: #ebd5c0;
  border-radius: 999px;
  overflow: hidden;
}

.carrera-linea-relleno {
  height: 100%;
  background: linear-gradient(90deg, #ffb067 0%, #e56a00 100%);
  border-radius: 999px;
  transition: width 0.45s ease;
}

.carrera-conejito-mover {
  position: absolute;
  bottom: 6px;
  transform: translateX(-8%);
  transition: left 0.45s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 2;
}

.carrera-gif-conejito {
  width: 44px;
  height: 44px;
  object-fit: contain;
  display: block;
}

.carrera-chip-nombre {
  margin-top: -4px;
  background: #e56a00;
  color: #ffffff;
  font-size: 0.68rem;
  font-weight: 800;
  padding: 1px 7px;
  border-radius: 999px;
  white-space: nowrap;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.14);
}

.carrera-bandera-meta {
  position: absolute;
  right: 2px;
  bottom: 8px;
  width: 34px;
  height: 34px;
  object-fit: contain;
  display: block;
}

.carrera-ayuda-tip {
  margin: 6px 0 0;
  font-size: 0.76rem;
  color: #7c6254;
}

.modal-historial-filtros {
  padding: 14px 28px;
  background: #ffffff;
  border-bottom: 1px solid #f2e4d7;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.buscador-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.icono-lupa {
  position: absolute;
  left: 14px;
  width: 20px;
  height: 20px;
  object-fit: contain;
  border-radius: 4px;
  pointer-events: none;
}

.input-buscar-historial {
  width: 100%;
  padding: 11px 90px 11px 44px;
  border-radius: 999px;
  border: 1.5px solid #e3cdb9;
  background: #fffaf4;
  font-size: 0.95rem;
  color: #3d2518;
  outline: none;
}

.btn-limpiar-busqueda {
  position: absolute;
  right: 12px;
  background: #f5e6d8;
  border: none;
  color: #5c3a28;
  font-size: 0.8rem;
  font-weight: 700;
  padding: 5px 12px;
  border-radius: 999px;
  cursor: pointer;
}

.chips-filtro-historial {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip-cat-historial {
  padding: 6px 15px;
  border-radius: 999px;
  border: 1px solid #e6d1be;
  background: #fff8f0;
  color: #5b3b2a;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.chip-cat-historial.activo {
  background: #e56a00;
  border-color: #e56a00;
  color: #ffffff;
}

.modal-historial-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px 28px 28px;
}

.masonry-historial-grid {
  column-count: 4;
  column-gap: 18px;
}

@media (max-width: 1100px) { .masonry-historial-grid { column-count: 3; } }
@media (max-width: 780px) { .masonry-historial-grid { column-count: 2; } }
@media (max-width: 500px) { .masonry-historial-grid { column-count: 1; } }

.pin-torta-card {
  break-inside: avoid;
  margin-bottom: 18px;
  background: #ffffff;
  border-radius: 18px;
  border: 1px solid #eedbc9;
  overflow: hidden;
  box-shadow: 0 6px 18px rgba(75, 46, 32, 0.06);
}

.pin-premio {
  border: 2px solid #f59e0b;
  box-shadow: 0 10px 24px rgba(245, 158, 11, 0.18);
}

.pin-imagen-wrap {
  position: relative;
  width: 100%;
  background: #f9efe5;
  overflow: hidden;
}

.pin-imagen-wrap img {
  width: 100%;
  height: auto;
  display: block;
  object-fit: cover;
}

.pin-badge-ocasion {
  position: absolute;
  top: 10px;
  left: 10px;
  background: rgba(75, 46, 32, 0.88);
  color: #ffffff;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
}

.pin-badge-premio {
  position: absolute;
  top: 10px;
  right: 10px;
  background: linear-gradient(135deg, #f59e0b, #d97706);
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 999px;
  box-shadow: 0 3px 10px rgba(217, 119, 6, 0.35);
}

.pin-badge-pisos {
  position: absolute;
  bottom: 10px;
  right: 10px;
  background: rgba(255, 252, 248, 0.94);
  color: #4b2e20;
  font-size: 0.74rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
}

.pin-contenido {
  padding: 14px 16px 16px;
}

.pin-autor-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.pin-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #e56a00, #ffb067);
  color: #ffffff;
  font-weight: 800;
  font-size: 0.88rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.pin-autor-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.pin-autor-info strong {
  font-size: 0.92rem;
  color: #3d2417;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pin-autor-info small {
  font-size: 0.8rem;
  color: #84695a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pin-contador-uso {
  background: #fef3c7;
  color: #92400e;
  border: 1px solid #fcd34d;
  font-size: 0.76rem;
  font-weight: 800;
  padding: 3px 9px;
  border-radius: 999px;
  flex-shrink: 0;
}

.pin-premio-box {
  background: #fffbeb;
  border: 1px dashed #f59e0b;
  color: #78350f;
  font-size: 0.76rem;
  padding: 7px 10px;
  border-radius: 10px;
  margin-bottom: 8px;
  line-height: 1.3;
}

.pin-detalles-sabor {
  margin: 6px 0;
  font-size: 0.82rem;
  font-weight: 600;
  color: #5c3f30;
}

.pin-nota-extra {
  margin: 4px 0 10px;
  font-size: 0.8rem;
  font-style: italic;
  color: #7c6457;
  line-height: 1.35;
}

.pin-footer-acciones {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid #f4e6d8;
}

.pin-precio {
  font-size: 1.02rem;
  font-weight: 800;
  color: #e56a00;
}

.pin-botones {
  display: flex;
  gap: 6px;
}

.btn-pin-elegir {
  background: #fff1e4;
  color: #c85800;
  border: 1px solid #f5cba7;
  font-weight: 700;
  font-size: 0.8rem;
  padding: 6px 10px;
  border-radius: 10px;
  cursor: pointer;
}

.btn-pin-elegir:hover {
  background: #4b2e20;
  color: #ffffff;
  border-color: #4b2e20;
}

.btn-pin-agregar {
  background: #e56a00;
  color: #ffffff;
  border: 1px solid #e56a00;
  font-weight: 700;
  font-size: 0.8rem;
  padding: 6px 11px;
  border-radius: 10px;
  cursor: pointer;
}

.btn-pin-agregar:hover {
  background: #c85800;
}

.historial-vacio {
  text-align: center;
  padding: 48px 20px;
  color: #7c6254;
  font-size: 1rem;
}
</style>
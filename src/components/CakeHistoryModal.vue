<template>
  <div class="modal-historial-backdrop" @click.self="$emit('close')">
    <div class="modal-historial-card">
      <!-- COLUMNA IZQUIERDA: INFO, META, CUPÓN 50% Y FILTROS -->
      <aside class="historial-sidebar">
        <div class="sidebar-header">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
            <span class="badge-comunidad">Comunidad · Pastelería Diogo</span>
            <div class="d-flex gap-2">
              <button
                type="button"
                class="btn-refrescar-modal"
                :disabled="cargando"
                @click="$emit('refresh')"
              >
                {{ cargando ? '...' : '↻' }}
              </button>
              <button type="button" class="btn-cerrar-modal" @click="$emit('close')">
                ✕
              </button>
            </div>
          </div>

          <h3>Historial de tortas</h3>
          <p class="sidebar-sub">
            {{ tortasFiltradas.length }}
            {{ tortasFiltradas.length === 1 ? 'diseño' : 'diseños' }} en BD · Meta:
            {{ metaReutilizaciones }} usos
          </p>
        </div>

        <!-- PISTA DE CARRERA HACIA LA META -->
        <div class="carrera-meta-box">
          <div class="carrera-meta-top">
            <span class="carrera-tag-meta">Meta: {{ metaReutilizaciones }}</span>
            <span class="carrera-progreso-num">
              <strong>{{ reutilizacionesLider }}/{{ metaReutilizaciones }}</strong>
              ({{ porcentajeMeta }}%)
            </span>
          </div>

          <div class="carrera-lider-row">
            <template v-if="liderCarrera">
              <span>
                Líder: <strong>{{ liderCarrera.usuario }}</strong>
                <small>· {{ liderCarrera.titulo }}</small>
              </span>
            </template>
            <template v-else>
              <span>Aún no hay reutilizaciones · ¡Sé el primero!</span>
            </template>
          </div>

          <div class="carrera-pista-wrap">
            <div class="carrera-linea-base">
              <div class="carrera-linea-relleno" :style="{ width: `${porcentajeMeta}%` }"></div>
            </div>

            <div
              class="carrera-conejito-mover"
              :style="{ left: `calc(${porcentajeMeta}% - ${porcentajeMeta * 0.35}px)` }"
              :title="
                liderCarrera
                  ? `Líder: ${liderCarrera.usuario} (${reutilizacionesLider}/${metaReutilizaciones})`
                  : 'Inicio de la carrera'
              "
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

          <!-- TARJETA DE PREMIO / CUPÓN 50% -->
          <div class="cupon-meta-card" :class="{ desbloqueado: metaAlcanzada }">
            <div class="cupon-top">
              <span class="cupon-badge">
                {{ metaAlcanzada ? '🎉 ¡CUPÓN DESBLOQUEADO!' : '🎟️ PREMIO DE META' }}
              </span>
              <strong class="cupon-porcentaje">50% OFF</strong>
            </div>
            <p class="cupon-texto">
              <template v-if="metaAlcanzada && liderCarrera">
                <strong>{{ liderCarrera.usuario }}</strong> ganó un cupón del
                <strong>50% de descuento</strong> (código <code>DIOGO50</code>) en su próxima
                torta personalizada.
              </template>
              <template v-else>
                Al llegar a {{ metaReutilizaciones }} reutilizaciones, el creador líder desbloquea
                un <strong>cupón del 50% OFF</strong> en su próximo pedido personalizado.
              </template>
            </p>
          </div>
        </div>

        <!-- BUSCADOR Y CATEGORÍAS -->
        <div class="sidebar-filtros">
          <div class="buscador-wrap">
            <img src="/personalizar/conejito/lupa.png" alt="Buscar" class="icono-lupa" />
            <input
              v-model="busqueda"
              type="text"
              class="input-buscar-historial"
              placeholder="Buscar cliente, sabor, temática..."
            />
            <button
              v-if="busqueda"
              type="button"
              class="btn-limpiar-busqueda"
              @click="busqueda = ''"
            >
              ✕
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
      </aside>

      <!-- COLUMNA DERECHA: GALERÍA CON SCROLL PROPIO -->
      <main class="historial-main">
        <div class="historial-main-topbar">
          <span class="topbar-contador">
            Mostrando <strong>{{ tortasFiltradas.length }}</strong> tortas
          </span>
          <select v-model="ordenSeleccionado" class="select-orden-historial">
            <option value="reutilizaciones">Más reutilizadas</option>
            <option value="recientes">Más recientes</option>
            <option value="precio-asc">Menor precio</option>
            <option value="precio-desc">Mayor precio</option>
          </select>
        </div>

        <div class="modal-historial-body">
          <div v-if="cargando && items.length === 0" class="historial-vacio">
            <p>Cargando historial desde el servidor...</p>
          </div>

          <div v-else-if="errorCarga && items.length === 0" class="historial-vacio">
            <p>{{ errorCarga }}</p>
          </div>

          <div v-else-if="tortasOrdenadas.length === 0" class="historial-vacio">
            <p>No hay tortas registradas que coincidan con tu búsqueda o filtro.</p>
          </div>

          <div v-else class="masonry-historial-grid">
            <article
              v-for="item in tortasOrdenadas"
              :key="item.id"
              class="pin-torta-card"
              :class="{ 'pin-premio': Boolean(item.premio_desbloqueado) }"
            >
              <div class="pin-imagen-wrap">
                <img :src="item.imagen" :alt="item.titulo" loading="lazy" />
                <span class="pin-badge-ocasion">{{ item.tematica }}</span>
                <span v-if="item.premio_desbloqueado" class="pin-badge-premio">
                  {{ item.etiqueta_premio || '50% OFF' }}
                </span>
                <span class="pin-badge-pisos">
                  {{
                    item.pisos_texto ||
                    `${normalizarPisos(item.pisos)} ${normalizarPisos(item.pisos) === 1 ? 'piso' : 'pisos'}`
                  }}
                  · {{ item.tamano }}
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

                <div v-if="item.premio_desbloqueado" class="pin-premio-box">
                  Cupón 50% OFF para <strong>{{ item.usuario }}</strong>
                  <span v-if="item.descripcion_premio">: {{ item.descripcion_premio }}</span>
                </div>

                <p class="pin-detalles-sabor">{{ item.sabor }} · Relleno: {{ item.relleno }}</p>
                <p v-if="item.especificaciones" class="pin-nota-extra">
                  “{{ item.especificaciones }}”
                </p>

                <div class="pin-footer-acciones">
                  <span class="pin-precio">
                    {{ item.precio_formateado || `S/ ${Number(item.precio || 0).toFixed(2)}` }}
                  </span>
                  <div class="pin-botones">
                    <button type="button" class="btn-pin-elegir" @click="$emit('select', item)">
                      Personalizar
                    </button>
                    <button type="button" class="btn-pin-agregar" @click="$emit('add-to-cart', item)">
                      Agregar
                    </button>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </main>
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
  items: { type: Array, default: () => [] },
  cargando: { type: Boolean, default: false },
  errorCarga: { type: String, default: '' },
  metaReutilizaciones: { type: Number, default: 100 },
  lider: { type: Object, default: null },
  porcentajeMetaApi: { type: Number, default: null }
})

defineEmits(['close', 'select', 'add-to-cart', 'refresh'])

const busqueda = ref('')
const filtroCategoria = ref('Todas')
const ordenSeleccionado = ref('reutilizaciones')

const categoriasHistorial = computed(() => CATEGORIAS_HISTORIAL)

const tortasFiltradas = computed(() =>
  filtrarTortasHistorial(props.items, {
    busqueda: busqueda.value,
    categoria: filtroCategoria.value
  })
)

const tortasOrdenadas = computed(() => {
  const lista = [...tortasFiltradas.value]
  if (ordenSeleccionado.value === 'reutilizaciones') {
    return lista.sort((a, b) => Number(b.reutilizaciones || 0) - Number(a.reutilizaciones || 0))
  }
  if (ordenSeleccionado.value === 'precio-asc') {
    return lista.sort((a, b) => Number(a.precio || 0) - Number(b.precio || 0))
  }
  if (ordenSeleccionado.value === 'precio-desc') {
    return lista.sort((a, b) => Number(b.precio || 0) - Number(a.precio || 0))
  }
  return lista
})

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

const metaAlcanzada = computed(
  () =>
    reutilizacionesLider.value >= (props.metaReutilizaciones || 100) ||
    porcentajeMeta.value >= 100
)
</script>

<style scoped>
.modal-historial-backdrop {
  --hist-backdrop: rgba(24, 13, 7, 0.72);
  --hist-surface: #fffcf8;
  --hist-sidebar-bg: linear-gradient(180deg, #fff6ec 0%, #fffaf4 100%);
  --hist-topbar-bg: #fff8f0;
  --hist-card-bg: #ffffff;
  --hist-border: #edd8c4;
  --hist-border-soft: #f0dfd0;
  --hist-text: #3d2417;
  --hist-heading: #4b2e20;
  --hist-muted: #7c6254;
  --hist-accent: #e56a00;
  --hist-accent-hover: #c85800;
  --hist-badge-bg: #ffedd8;
  --hist-btn-bg: #ffffff;
  --hist-btn-border: #dec6b2;
  --hist-track-bg: #ebd5c0;
  --hist-cupon-bg: #fff3e3;
  --hist-cupon-border: #e5a365;
  --hist-cupon-unlocked-bg: #fef3c7;
  --hist-cupon-unlocked-text: #451a03;
  --hist-pill-bg: #ffffff;
  --hist-pill-text: #5b3b2a;
  --hist-img-bg: #f9efe5;
  --hist-tag-pisos-bg: rgba(255, 252, 248, 0.94);
  --hist-counter-bg: #fef3c7;
  --hist-counter-text: #92400e;
  --hist-counter-border: #fcd34d;
  --hist-elegir-bg: #fff1e4;
  --hist-elegir-border: #f5cba7;

  position: fixed;
  inset: 0;
  background: var(--hist-backdrop);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 9999;
}

.modal-historial-card {
  width: 96vw;
  max-width: 1360px;
  height: 90vh;
  max-height: 920px;
  min-height: 0;
  background: var(--hist-surface);
  color: var(--hist-text);
  border-radius: 24px;
  border: 1px solid var(--hist-border);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
  display: grid;
  grid-template-columns: 360px minmax(0, 1fr);
  overflow: hidden;
}

@media (max-width: 960px) {
  .modal-historial-card {
    grid-template-columns: 1fr;
    grid-template-rows: auto minmax(0, 1fr);
    height: 94vh;
  }

  .historial-sidebar {
    max-height: 42vh;
    border-right: none;
    border-bottom: 1px solid var(--hist-border);
  }
}

/* COLUMNA IZQUIERDA */
.historial-sidebar {
  min-height: 0;
  background: var(--hist-sidebar-bg);
  color: var(--hist-text);
  border-right: 1px solid var(--hist-border);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.badge-comunidad {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--hist-accent);
  background: var(--hist-badge-bg);
  padding: 4px 10px;
  border-radius: 999px;
}

.sidebar-header h3 {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 800;
  color: var(--hist-heading);
}

.sidebar-sub {
  margin: 4px 0 0;
  font-size: 0.82rem;
  color: var(--hist-muted);
}

.btn-refrescar-modal,
.btn-cerrar-modal {
  background: var(--hist-btn-bg);
  border: 1.5px solid var(--hist-btn-border);
  color: var(--hist-heading);
  font-weight: 700;
  font-size: 0.82rem;
  padding: 5px 10px;
  border-radius: 999px;
  cursor: pointer;
}

.btn-refrescar-modal:hover:not(:disabled),
.btn-cerrar-modal:hover {
  background: var(--hist-accent);
  color: #ffffff;
  border-color: var(--hist-accent);
}

.carrera-meta-box {
  background: var(--hist-card-bg);
  color: var(--hist-text);
  border: 1px solid var(--hist-border);
  border-radius: 18px;
  padding: 14px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.14);
}

.carrera-meta-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.carrera-tag-meta {
  background: #3d2314;
  color: #fff4e8;
  font-size: 0.72rem;
  font-weight: 800;
  padding: 2px 9px;
  border-radius: 999px;
}

.carrera-progreso-num {
  font-size: 0.82rem;
  color: var(--hist-accent);
}

.carrera-lider-row {
  font-size: 0.82rem;
  color: var(--hist-text);
  margin-bottom: 8px;
}

.carrera-lider-row small {
  color: var(--hist-muted);
}

.carrera-pista-wrap {
  position: relative;
  height: 54px;
  display: flex;
  align-items: center;
  padding-right: 32px;
  padding-left: 4px;
}

.carrera-linea-base {
  width: 100%;
  height: 9px;
  background: var(--hist-track-bg);
  border-radius: 999px;
  overflow: hidden;
}

.carrera-linea-relleno {
  height: 100%;
  background: linear-gradient(90deg, #ffb067 0%, var(--hist-accent) 100%);
  border-radius: 999px;
  transition: width 0.45s ease;
}

.carrera-conejito-mover {
  position: absolute;
  bottom: 4px;
  transition: left 0.45s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 2;
}

.carrera-gif-conejito {
  width: 40px;
  height: 40px;
  object-fit: contain;
}

.carrera-chip-nombre {
  margin-top: -4px;
  background: var(--hist-accent);
  color: #ffffff;
  font-size: 0.65rem;
  font-weight: 800;
  padding: 1px 6px;
  border-radius: 999px;
  white-space: nowrap;
}

.carrera-bandera-meta {
  position: absolute;
  right: 0;
  bottom: 8px;
  width: 30px;
  height: 30px;
  object-fit: contain;
}

.cupon-meta-card {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--hist-cupon-bg);
  border: 1px dashed var(--hist-cupon-border);
  color: var(--hist-text);
}

.cupon-meta-card.desbloqueado {
  background: var(--hist-cupon-unlocked-bg);
  border: 1.5px solid #f59e0b;
  color: var(--hist-cupon-unlocked-text);
}

.cupon-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.cupon-badge {
  font-size: 0.7rem;
  font-weight: 800;
  color: #f59e0b;
}

.cupon-porcentaje {
  font-size: 0.85rem;
  color: var(--hist-accent);
}

.cupon-texto {
  margin: 0;
  font-size: 0.76rem;
  color: var(--hist-text);
  line-height: 1.35;
}

.sidebar-filtros {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.buscador-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.icono-lupa {
  position: absolute;
  left: 12px;
  width: 18px;
  height: 18px;
  object-fit: contain;
  pointer-events: none;
}

.input-buscar-historial {
  width: 100%;
  padding: 9px 36px 9px 38px;
  border-radius: 999px;
  border: 1.5px solid var(--hist-border);
  background: var(--hist-card-bg);
  font-size: 0.86rem;
  color: var(--hist-text);
  outline: none;
}

.input-buscar-historial::placeholder {
  color: var(--hist-muted);
}

.btn-limpiar-busqueda {
  position: absolute;
  right: 8px;
  background: var(--hist-btn-bg);
  border: 1px solid var(--hist-border);
  color: var(--hist-text);
  font-size: 0.75rem;
  font-weight: 700;
  width: 24px;
  height: 24px;
  border-radius: 999px;
  cursor: pointer;
}

.chips-filtro-historial {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.chip-cat-historial {
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid var(--hist-border);
  background: var(--hist-pill-bg);
  color: var(--hist-pill-text);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}

.chip-cat-historial.activo {
  background: var(--hist-accent);
  border-color: var(--hist-accent);
  color: #ffffff;
}

/* COLUMNA DERECHA */
.historial-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow: hidden;
  background: var(--hist-surface);
  color: var(--hist-text);
}

.historial-main-topbar {
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 24px;
  border-bottom: 1px solid var(--hist-border-soft);
  background: var(--hist-topbar-bg);
  color: var(--hist-heading);
}

.topbar-contador {
  font-size: 0.86rem;
  color: var(--hist-heading);
}

.select-orden-historial {
  border: 1.5px solid var(--hist-border);
  border-radius: 999px;
  padding: 5px 12px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--hist-heading);
  background: var(--hist-card-bg);
  outline: none;
}

.modal-historial-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 20px 24px 28px;
}

.masonry-historial-grid {
  column-count: 3;
  column-gap: 18px;
}

@media (max-width: 1200px) {
  .masonry-historial-grid {
    column-count: 2;
  }
}

@media (max-width: 600px) {
  .masonry-historial-grid {
    column-count: 1;
  }
}

.pin-torta-card {
  break-inside: avoid;
  margin-bottom: 18px;
  background: var(--hist-card-bg);
  color: var(--hist-text);
  border-radius: 18px;
  border: 1px solid var(--hist-border);
  overflow: hidden;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.16);
}

.pin-premio {
  border: 2px solid #f59e0b;
  box-shadow: 0 10px 24px rgba(245, 158, 11, 0.22);
}

.pin-imagen-wrap {
  position: relative;
  width: 100%;
  background: var(--hist-img-bg);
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
  background: rgba(34, 19, 11, 0.88);
  color: #fff4e8;
  font-size: 0.74rem;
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
}

.pin-badge-pisos {
  position: absolute;
  bottom: 10px;
  right: 10px;
  background: var(--hist-tag-pisos-bg);
  color: var(--hist-heading);
  font-size: 0.73rem;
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
  background: linear-gradient(135deg, var(--hist-accent), #ffb067);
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
  color: var(--hist-heading);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pin-autor-info small {
  font-size: 0.79rem;
  color: var(--hist-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pin-contador-uso {
  background: var(--hist-counter-bg);
  color: var(--hist-counter-text);
  border: 1px solid var(--hist-counter-border);
  font-size: 0.76rem;
  font-weight: 800;
  padding: 3px 9px;
  border-radius: 999px;
}

.pin-premio-box {
  background: var(--hist-cupon-unlocked-bg);
  border: 1px dashed #f59e0b;
  color: var(--hist-cupon-unlocked-text);
  font-size: 0.75rem;
  padding: 7px 10px;
  border-radius: 10px;
  margin-bottom: 8px;
}

.pin-detalles-sabor {
  margin: 6px 0;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--hist-text);
}

.pin-nota-extra {
  margin: 4px 0 10px;
  font-size: 0.8rem;
  font-style: italic;
  color: var(--hist-muted);
}

.pin-footer-acciones {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid var(--hist-border-soft);
}

.pin-precio {
  font-size: 1rem;
  font-weight: 800;
  color: var(--hist-accent);
}

.pin-botones {
  display: flex;
  gap: 6px;
}

.btn-pin-elegir {
  background: var(--hist-elegir-bg);
  color: var(--hist-accent);
  border: 1px solid var(--hist-elegir-border);
  font-weight: 700;
  font-size: 0.78rem;
  padding: 6px 10px;
  border-radius: 10px;
  cursor: pointer;
}

.btn-pin-elegir:hover {
  background: #3d2314;
  color: #ffffff;
  border-color: #3d2314;
}

.btn-pin-agregar {
  background: var(--hist-accent);
  color: #ffffff;
  border: 1px solid var(--hist-accent);
  font-weight: 700;
  font-size: 0.78rem;
  padding: 6px 11px;
  border-radius: 10px;
  cursor: pointer;
}

.btn-pin-agregar:hover {
  background: var(--hist-accent-hover);
}

.historial-vacio {
  text-align: center;
  padding: 48px 20px;
  color: var(--hist-muted);
}
</style>
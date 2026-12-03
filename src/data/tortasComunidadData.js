export const CATEGORIAS_HISTORIAL_DEFAULT = [
  'Todas',
  'Cumpleaños',
  'Boda',
  'Promoción',
  'Aniversario',
  'Baby Shower',
  'Bautizo',
]

export const CATEGORIAS_HISTORIAL = CATEGORIAS_HISTORIAL_DEFAULT

export function normalizarPisos(pisos) {
  const num = parseInt(String(pisos || '1').replace(/\D+/g, ''), 10)
  return Number.isFinite(num) && num > 0 ? num : 1
}

export function filtrarTortasHistorial(items = [], { busqueda = '', categoria = 'Todas' } = {}) {
  const q = busqueda.trim().toLowerCase()
  return items.filter((item) => {
    const tematicaItem = (item.tematica || '').toLowerCase()
    const coincideCat = categoria === 'Todas' || tematicaItem === categoria.toLowerCase()
    const coincideTexto =
      !q ||
      (item.usuario || '').toLowerCase().includes(q) ||
      (item.titulo || '').toLowerCase().includes(q) ||
      tematicaItem.includes(q) ||
      (item.sabor || '').toLowerCase().includes(q) ||
      (item.relleno || '').toLowerCase().includes(q) ||
      (item.especificaciones || '').toLowerCase().includes(q) ||
      (item.premio_texto || '').toLowerCase().includes(q)
    return coincideCat && coincideTexto
  })
}
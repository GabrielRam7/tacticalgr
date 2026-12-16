export const ACTIVIDADES_PREDETERMINADAS = [
  { id: 'partido_amistoso', label: 'Partido amistoso', grupo: 'partido' },
  { id: 'partido_oficial', label: 'Partido oficial', grupo: 'partido' },
  { id: 'inicio_concentracion', label: 'Inicio de concentración', grupo: 'logistica' },
  { id: 'fin_concentracion', label: 'Fin de concentración', grupo: 'logistica' },
  { id: 'desayuno', label: 'Desayuno', grupo: 'comida' },
  { id: 'almuerzo', label: 'Almuerzo', grupo: 'comida' },
  { id: 'merienda_snack', label: 'Merienda / Snack', grupo: 'comida' },
  { id: 'cena', label: 'Cena', grupo: 'comida' },
  { id: 'mediciones', label: 'Mediciones / Evaluación física', grupo: 'medica' },
  { id: 'gimnasio', label: 'Entrenamiento de gimnasio', grupo: 'gimnasio' },
  { id: 'entrenamiento_campo', label: 'Entrenamiento de campo', grupo: 'campo' },
  { id: 'viaje', label: 'Viaje / Traslado', grupo: 'logistica' },
  { id: 'activacion_neuromuscular', label: 'Actividad neuromuscular preventiva', grupo: 'campo' },
  { id: 'crioterapia', label: 'Sesión de crioterapia', grupo: 'medica' },
  { id: 'fisioterapia', label: 'Sesión de fisioterapia / recuperación', grupo: 'medica' },
  { id: 'rueda_prensa', label: 'Rueda de prensa / Atención a medios', grupo: 'logistica' },
  { id: 'descanso', label: 'Descanso libre', grupo: 'logistica' },
  { id: 'videoanalisis', label: 'Sesión de videoanálisis', grupo: 'video' },
  { id: 'charla_tecnica', label: 'Charla técnica', grupo: 'video' },
  { id: 'otra', label: 'Otra actividad (personalizada)', grupo: 'logistica' },
];

export function toIsoDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMonthGrid(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const cells = [];

  for (let i = startOffset - 1; i >= 0; i--) {
    const d = new Date(year, monthIndex, -i);
    cells.push({ date: d, iso: toIsoDate(d), inMonth: false });
  }
  for (let day = 1; day <= lastDay.getDate(); day++) {
    const d = new Date(year, monthIndex, day);
    cells.push({ date: d, iso: toIsoDate(d), inMonth: true });
  }
  while (cells.length % 7 !== 0) {
    const nextIdx = cells.length - (startOffset + lastDay.getDate()) + 1;
    const d = new Date(year, monthIndex + 1, nextIdx);
    cells.push({ date: d, iso: toIsoDate(d), inMonth: false });
  }
  return cells;
}

export function getWeekDates(anchorIso) {
  const [y, m, d] = anchorIso.split('-').map(Number);
  const base = new Date(y, m - 1, d);
  const mondayOffset = (base.getDay() + 6) % 7;
  const monday = new Date(y, m - 1, d - mondayOffset);
  return Array.from({ length: 7 }, (_, idx) => {
    const cur = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + idx);
    return { date: cur, iso: toIsoDate(cur) };
  });
}

export function getActivityGroup(tipoId) {
  return ACTIVIDADES_PREDETERMINADAS.find((a) => a.id === tipoId)?.grupo || 'logistica';
}

export function getActivityLabel(tipoId) {
  return ACTIVIDADES_PREDETERMINADAS.find((a) => a.id === tipoId)?.label || tipoId;
}

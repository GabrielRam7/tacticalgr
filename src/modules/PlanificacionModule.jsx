import React, { useMemo, useState } from 'react';
import {
ChevronLeft,
ChevronRight,
Plus,
Printer,
CircleDot,
Trophy,
Plane,
Stethoscope,
Video,
Tent,
Utensils,
Calendar as CalendarIcon,
Lock,
Edit3,
Trash2,
ClipboardList,
X,
} from 'lucide-react';

const TIPOS_ACTIVIDAD = [
['entrenamiento', 'Entrenamiento'],
['partido', 'Partido'],
['viaje', 'Viaje'],
['medico', 'Médico'],
['video', 'Video'],
['concentracion', 'Concentración'],
['comida', 'Comida'],
['otro', 'Otro'],
];

const FASES_JUEGO = [
'Ataque organizado',
'Transición ataque',
'Defensa organizada',
'Transición defensiva',
];

const ZONAS_CAMPO_4 = [
'Zona 1 (Iniciación / Arco propio)',
'Zona 2 (Progresión / Campo propio)',
'Zona 3 (Pre-finalización / Campo rival)',
'Zona 4 (Finalización / Área rival)',
];

const PRINCIPIOS_BASE = [
'3er hombre',
'Progresión',
'Presión tras pérdida',
'Densificar zona de balón',
'Amplitud y profundidad',
'Basculación y compactidad',
];

const MESES = [
'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const DIAS_SEMANA_CORTOS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const DIAS_SEMANA_LARGOS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

function pad2(n) {
return String(n).padStart(2, '0');
}

function toIsoDate(d) {
return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function ActividadIcon({ tipo }) {
const props = { size: 13, style: { flexShrink: 0 } };
switch (tipo) {
case 'entrenamiento':
  return <CircleDot {...props} />;
case 'partido':
  return <Trophy {...props} />;
case 'viaje':
  return <Plane {...props} />;
case 'medico':
  return <Stethoscope {...props} />;
case 'video':
  return <Video {...props} />;
case 'concentracion':
  return <Tent {...props} />;
case 'comida':
  return <Utensils {...props} />;
default:
  return <CalendarIcon {...props} />;
}
}

function getMondayOfWeek(dateObj) {
const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
const day = d.getDay();
const diff = day === 0 ? -6 : 1 - day;
d.setDate(d.getDate() + diff);
return d;
}

export default function PlanificacionModule({
equipos = [],
actividades = [],
sesiones = [],
onSaveActividad,
onDeleteActividad,
onSaveSesion,
}) {
const today = useMemo(() => new Date(), []);
const todayIso = toIsoDate(today);

const [viewMode, setViewMode] = useState('mensual');
const [cursorDate, setCursorDate] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
const [selectedDayIso, setSelectedDayIso] = useState(todayIso);
const [filtroEquipo, setFiltroEquipo] = useState('todos');
const [filtroTipo, setFiltroTipo] = useState('todos');

const [modalOpen, setModalOpen] = useState(false);
const [editingId, setEditingId] = useState(null);
const [formState, setFormState] = useState({
fecha: todayIso,
hora_inicio: '09:00',
hora_fin: '11:00',
tipo_actividad: 'entrenamiento',
equipo_id: '',
titulo: '',
ubicacion_nota: '',
});

const [sesionModalOpen, setSesionModalOpen] = useState(false);
const [principiosDisponibles, setPrincipiosDisponibles] = useState(PRINCIPIOS_BASE);
const [nuevoPrincipioTxt, setNuevoPrincipioTxt] = useState('');
const [sesionForm, setSesionForm] = useState({
titulo: '',
fecha: todayIso,
hora: '09:00',
equipo_id: '',
microciclo: '',
objetivo_general: '',
fases: ['Ataque organizado'],
zonas: ['Zona 2 (Progresión / Campo propio)'],
principios: ['3er hombre', 'Progresión'],
activacion: '',
parte_principal: '',
juego_condicionado: '',
vuelta_calma: '',
observaciones: '',
});

const [pdfModalOpen, setPdfModalOpen] = useState(false);
const [pdfModo, setPdfModo] = useState('rango');
const [pdfDesde, setPdfDesde] = useState(`${today.getFullYear()}-${pad2(today.getMonth() + 1)}-01`);
const [pdfHasta, setPdfHasta] = useState(todayIso);
const [pdfSesionId, setPdfSesionId] = useState('');
const [pdfConfirmado, setPdfConfirmado] = useState(null);

const year = cursorDate.getFullYear();
const month = cursorDate.getMonth();

const actividadesFiltradas = useMemo(() => {
return actividades.filter((act) => {
  if (filtroEquipo !== 'todos' && act.equipo_id !== filtroEquipo) return false;
  if (filtroTipo !== 'todos' && act.tipo_actividad !== filtroTipo) return false;
  return true;
});
}, [actividades, filtroEquipo, filtroTipo]);

const monthCells = useMemo(() => {
const firstOfMonth = new Date(year, month, 1);
const startOffset = (firstOfMonth.getDay() + 6) % 7;
const gridStart = new Date(year, month, 1 - startOffset);

const cells = [];
for (let i = 0; i < 42; i++) {
  const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
  const iso = toIsoDate(d);
  const inCurrentMonth = d.getMonth() === month && d.getFullYear() === year;
  cells.push({
    date: d,
    iso,
    dayNum: d.getDate(),
    inCurrentMonth,
    isToday: iso === todayIso,
    items: actividadesFiltradas.filter((a) => a.fecha === iso),
  });
}
return cells;
}, [year, month, todayIso, actividadesFiltradas]);

const weekDays = useMemo(() => {
const base = viewMode === 'semanal' ? cursorDate : new Date(selectedDayIso + 'T12:00:00');
const monday = getMondayOfWeek(base);
return Array.from({ length: 7 }, (_, idx) => {
  const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + idx);
  const iso = toIsoDate(d);
  return {
    date: d,
    iso,
    dayName: DIAS_SEMANA_LARGOS[idx],
    shortName: DIAS_SEMANA_CORTOS[idx],
    isToday: iso === todayIso,
    items: actividadesFiltradas.filter((a) => a.fecha === iso),
  };
});
}, [viewMode, cursorDate, selectedDayIso, todayIso, actividadesFiltradas]);

const annualSummary = useMemo(() => {
return MESES.map((nombreMes, idxMes) => {
  const prefix = `${year}-${pad2(idxMes + 1)}-`;
  const items = actividadesFiltradas.filter((a) => String(a.fecha || '').startsWith(prefix));
  return {
    monthIndex: idxMes,
    nombreMes,
    total: items.length,
    entrenamientos: items.filter((i) => i.tipo_actividad === 'entrenamiento').length,
    partidos: items.filter((i) => i.tipo_actividad === 'partido').length,
    viajes: items.filter((i) => i.tipo_actividad === 'viaje').length,
  };
});
}, [year, actividadesFiltradas]);

const currentDayActivities = useMemo(() => {
return actividadesFiltradas.filter((a) => a.fecha === selectedDayIso);
}, [actividadesFiltradas, selectedDayIso]);

const headerTitle = useMemo(() => {
if (viewMode === 'anual') return `Año ${year}`;
if (viewMode === 'semanal') {
  const start = weekDays[0]?.date;
  const end = weekDays[6]?.date;
  if (start && end) {
    return `Semana ${start.getDate()} ${MESES[start.getMonth()].slice(0, 3)} – ${end.getDate()} ${MESES[end.getMonth()].slice(0, 3)} ${end.getFullYear()}`;
  }
}
if (viewMode === 'diaria') {
  const d = new Date(selectedDayIso + 'T12:00:00');
  const diaIdx = (d.getDay() + 6) % 7;
  return `${DIAS_SEMANA_LARGOS[diaIdx]} ${d.getDate()} de ${MESES[d.getMonth()]} ${d.getFullYear()}`;
}
return `${MESES[month]} ${year}`;
}, [viewMode, year, month, weekDays, selectedDayIso]);

function canEditDate(isoDate) {
if (!isoDate) return false;
const parts = isoDate.split('-');
if (parts.length !== 3) return false;
return Number(parts[0]) === year && Number(parts[1]) - 1 === month;
}

function handlePrev() {
if (viewMode === 'anual') setCursorDate(new Date(year - 1, month, 1));
else if (viewMode === 'semanal') {
  const next = new Date(cursorDate);
  next.setDate(next.getDate() - 7);
  setCursorDate(next);
} else if (viewMode === 'diaria') {
  const next = new Date(selectedDayIso + 'T12:00:00');
  next.setDate(next.getDate() - 1);
  setSelectedDayIso(toIsoDate(next));
  setCursorDate(new Date(next.getFullYear(), next.getMonth(), 1));
} else setCursorDate(new Date(year, month - 1, 1));
}

function handleNext() {
if (viewMode === 'anual') setCursorDate(new Date(year + 1, month, 1));
else if (viewMode === 'semanal') {
  const next = new Date(cursorDate);
  next.setDate(next.getDate() + 7);
  setCursorDate(next);
} else if (viewMode === 'diaria') {
  const next = new Date(selectedDayIso + 'T12:00:00');
  next.setDate(next.getDate() + 1);
  setSelectedDayIso(toIsoDate(next));
  setCursorDate(new Date(next.getFullYear(), next.getMonth(), 1));
} else setCursorDate(new Date(year, month + 1, 1));
}

function openCreateForDay(isoDate, inCurrentMonth = true) {
if (!inCurrentMonth || !canEditDate(isoDate)) return;
setEditingId(null);
setFormState({
  fecha: isoDate,
  hora_inicio: '09:00',
  hora_fin: '11:00',
  tipo_actividad: 'entrenamiento',
  equipo_id: filtroEquipo !== 'todos' ? filtroEquipo : '',
  titulo: '',
  ubicacion_nota: '',
});
setModalOpen(true);
}

function openEditActividad(act) {
if (!canEditDate(act.fecha)) return;
setEditingId(act.id);
setFormState({
  fecha: act.fecha || selectedDayIso,
  hora_inicio: (act.hora_inicio || '09:00').slice(0, 5),
  hora_fin: (act.hora_fin || '11:00').slice(0, 5),
  tipo_actividad: act.tipo_actividad || 'entrenamiento',
  equipo_id: act.equipo_id || '',
  titulo: act.titulo || '',
  ubicacion_nota: act.ubicacion_nota || '',
});
setModalOpen(true);
}

async function handleSubmitActividad(e) {
e.preventDefault();
if (!canEditDate(formState.fecha)) return;
await onSaveActividad?.({
  id: editingId || undefined,
  fecha: formState.fecha,
  hora_inicio: formState.hora_inicio || null,
  hora_fin: formState.hora_fin || null,
  tipo_actividad: formState.tipo_actividad,
  equipo_id: formState.equipo_id || null,
  titulo: formState.titulo.trim() || 'Actividad sin título',
  ubicacion_nota: formState.ubicacion_nota.trim() || null,
});
setModalOpen(false);
}

function abrirHojaSesion() {
setSesionForm({
  titulo: `Hoja de Sesión · ${selectedDayIso}`,
  fecha: selectedDayIso,
  hora: '09:00',
  equipo_id: filtroEquipo !== 'todos' ? filtroEquipo : '',
  microciclo: '',
  objetivo_general: '',
  fases: ['Ataque organizado'],
  zonas: ['Zona 2 (Progresión / Campo propio)'],
  principios: ['3er hombre', 'Progresión'],
  activacion: '',
  parte_principal: '',
  juego_condicionado: '',
  vuelta_calma: '',
  observaciones: '',
});
setSesionModalOpen(true);
}

function toggleSesionListItem(field, value) {
setSesionForm((prev) => {
  const arr = prev[field] || [];
  const exists = arr.includes(value);
  return { ...prev, [field]: exists ? arr.filter((x) => x !== value) : [...arr, value] };
});
}

function agregarPrincipioManual() {
const clean = nuevoPrincipioTxt.trim();
if (!clean) return;
if (!principiosDisponibles.includes(clean)) {
  setPrincipiosDisponibles((prev) => [...prev, clean]);
}
setSesionForm((prev) => ({
  ...prev,
  principios: prev.principios.includes(clean) ? prev.principios : [...prev.principios, clean],
}));
setNuevoPrincipioTxt('');
}

async function guardarHojaSesion(e) {
e.preventDefault();
await onSaveSesion?.({
  ...sesionForm,
  titulo: sesionForm.titulo.trim() || `Sesión ${sesionForm.fecha}`,
});
setSesionModalOpen(false);
}

function abrirModalExportarPdf() {
const firstDayMonth = `${year}-${pad2(month + 1)}-01`;
const lastDayMonth = `${year}-${pad2(month + 1)}-${pad2(new Date(year, month + 1, 0).getDate())}`;
setPdfDesde(firstDayMonth);
setPdfHasta(lastDayMonth);
setPdfSesionId(sesiones[0]?.id || '');
setPdfModalOpen(true);
}

function ejecutarImpresionPdf(e) {
e.preventDefault();
if (pdfModo === 'sesion') {
  const ses = sesiones.find((s) => String(s.id) === String(pdfSesionId)) || sesiones[0] || null;
  setPdfConfirmado({ modo: 'sesion', sesion: ses, actividades: [] });
} else {
  const enRango = actividadesFiltradas.filter((a) => {
    if (!a.fecha) return false;
    if (pdfDesde && a.fecha < pdfDesde) return false;
    if (pdfHasta && a.fecha > pdfHasta) return false;
    return true;
  });
  setPdfConfirmado({ modo: 'rango', desde: pdfDesde, hasta: pdfHasta, actividades: enRango, sesion: null });
}
setPdfModalOpen(false);
setTimeout(() => window.print(), 120);
}

const pdfItems = pdfConfirmado?.actividades || actividadesFiltradas;

return (
<div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
  <div className="tgr-card no-print" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
    <div>
      <h1 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>Planificación</h1>
      <p style={{ margin: 0, fontSize: 12.5, color: '#436159' }}>
        Solo días dentro del mes activo son editables · Hoy: {todayIso}
      </p>
    </div>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {[['anual', 'Anual'], ['mensual', 'Mensual'], ['semanal', 'Semanal'], ['diaria', 'Diaria']].map(([id, lbl]) => (
        <button key={id} type="button" className={`tgr-btn ${viewMode === id ? 'tgr-btn-primary' : ''}`} onClick={() => setViewMode(id)}>
          {lbl}
        </button>
      ))}
    </div>
  </div>

  <div className="tgr-card no-print" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <button type="button" className="tgr-btn" onClick={handlePrev} aria-label="Anterior"><ChevronLeft size={16} /></button>
      <strong style={{ minWidth: 175, textAlign: 'center', fontSize: 15 }}>{headerTitle}</strong>
      <button type="button" className="tgr-btn" onClick={handleNext} aria-label="Siguiente"><ChevronRight size={16} /></button>
      <button
        type="button"
        className="tgr-btn tgr-btn-soft"
        onClick={() => {
          const now = new Date();
          setCursorDate(new Date(now.getFullYear(), now.getMonth(), 1));
          setSelectedDayIso(toIsoDate(now));
        }}
      >
        Hoy
      </button>
    </div>

    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
      <select value={filtroEquipo} onChange={(e) => setFiltroEquipo(e.target.value)} style={{ padding: '7px 10px', borderRadius: 9 }}>
        <option value="todos">Todos los equipos</option>
        {equipos.map((eq) => <option key={eq.id} value={eq.id}>{eq.nombre || 'Equipo sin nombre'}</option>)}
      </select>

      <select value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)} style={{ padding: '7px 10px', borderRadius: 9 }}>
        <option value="todos">Todos los tipos</option>
        {TIPOS_ACTIVIDAD.map(([val, lbl]) => <option key={val} value={val}>{lbl}</option>)}
      </select>

      <button type="button" className="tgr-btn tgr-btn-primary" disabled={!canEditDate(selectedDayIso)} onClick={() => openCreateForDay(selectedDayIso, canEditDate(selectedDayIso))}>
        <Plus size={15} /> Nueva actividad
      </button>

      <button type="button" className="tgr-btn tgr-btn-soft" onClick={abrirHojaSesion}>
        <ClipboardList size={15} /> Crear sesión
      </button>

      <button type="button" className="tgr-btn" onClick={abrirModalExportarPdf}>
        <Printer size={15} /> Exportar PDF
      </button>
    </div>
  </div>

  {viewMode === 'anual' && (
    <div className="tgr-card no-print" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(215px, 1fr))', gap: 10 }}>
      {annualSummary.map((m) => (
        <div
          key={m.monthIndex}
          onClick={() => { setCursorDate(new Date(year, m.monthIndex, 1)); setViewMode('mensual'); }}
          style={{ padding: 13, borderRadius: 11, border: '1px solid #8CA69E', background: '#F6F9F8', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 4 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>{m.nombreMes}</strong>
            <span style={{ fontWeight: 800, color: '#235347' }}>{m.total} act.</span>
          </div>
          <div style={{ fontSize: 12, color: '#436159' }}>Entrenos: {m.entrenamientos} · Partidos: {m.partidos} · Viajes: {m.viajes}</div>
        </div>
      ))}
    </div>
  )}

  {viewMode === 'mensual' && (
    <div className="tgr-card no-print" style={{ overflowX: 'auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(118px, 1fr))', gap: 6, marginBottom: 6 }}>
        {DIAS_SEMANA_CORTOS.map((d) => (
          <div key={d} style={{ textAlign: 'center', fontWeight: 700, fontSize: 12, padding: '6px 4px', background: '#E4ECE9', borderRadius: 7 }}>{d}</div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(118px, 1fr))', gap: 6 }}>
        {monthCells.map((cell) => {
          const editable = cell.inCurrentMonth;
          const isSelected = cell.iso === selectedDayIso;
          return (
            <div
              key={cell.iso}
              onClick={() => { if (editable) setSelectedDayIso(cell.iso); }}
              onDoubleClick={() => { if (editable) openCreateForDay(cell.iso, true); }}
              title={editable ? `${cell.iso} (${cell.items.length} actividad(es)) — Doble clic para agregar` : `${cell.iso} — Día fuera del mes activo (no editable)`}
              style={{
                height: 112,
                minHeight: 112,
                maxHeight: 112,
                overflow: 'hidden',
                borderRadius: 9,
                padding: 6,
                border: cell.isToday ? '2px solid #235347' : isSelected ? '2px solid #4E8274' : '1px solid #C4D4CE',
                background: !editable ? 'repeating-linear-gradient(45deg, #EBF0EE, #EBF0EE 6px, #DCE5E1 6px, #DCE5E1 12px)' : cell.isToday ? '#E3F1EC' : '#FFFFFF',
                opacity: editable ? 1 : 0.65,
                cursor: editable ? 'pointer' : 'not-allowed',
                display: 'flex',
                flexDirection: 'column',
                gap: 3,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                <span>{cell.dayNum}</span>
                {!editable && <Lock size={11} />}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden' }}>
                {cell.items.map((act) => {
                  const fullText = `${act.hora_inicio ? act.hora_inicio.slice(0, 5) + ' ' : ''}${act.titulo || 'Actividad'}${act.ubicacion_nota ? ' · ' + act.ubicacion_nota : ''}`;
                  return (
                    <div
                      key={act.id}
                      title={fullText}
                      onClick={(e) => { e.stopPropagation(); if (editable) { setSelectedDayIso(cell.iso); openEditActividad(act); } }}
                      style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '2px 5px', borderRadius: 5, background: '#CBE5DD', border: '1px solid #235347', fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                    >
                      <ActividadIcon tipo={act.tipo_actividad} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{fullText}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  )}

  {viewMode === 'semanal' && (
    <div className="tgr-card no-print" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))', gap: 10 }}>
      {weekDays.map((wd) => {
        const editable = canEditDate(wd.iso);
        return (
          <div key={wd.iso} style={{ borderRadius: 11, padding: 10, border: wd.isToday ? '2px solid #235347' : '1px solid #C4D4CE', background: editable ? '#F6F9F8' : '#EBF0EE', minHeight: 160, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #C4D4CE', paddingBottom: 5 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{wd.dayName}</div>
                <div style={{ fontSize: 11, color: '#436159' }}>{wd.iso}</div>
              </div>
              {editable ? <button type="button" className="tgr-btn" style={{ padding: '3px 7px', fontSize: 11 }} onClick={() => openCreateForDay(wd.iso, true)}>+</button> : <Lock size={13} />}
            </div>
            {wd.items.length === 0 ? (
              <div style={{ fontSize: 11.5, color: '#436159' }}>Sin actividades</div>
            ) : (
              wd.items.map((act) => {
                const fullText = `${act.hora_inicio ? act.hora_inicio.slice(0, 5) + ' ' : ''}${act.titulo || 'Actividad'}`;
                return (
                  <div key={act.id} title={fullText} onClick={() => editable && openEditActividad(act)} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 7px', borderRadius: 7, background: '#FFFFFF', border: '1px solid #8CA69E', fontSize: 12, cursor: editable ? 'pointer' : 'default', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    <ActividadIcon tipo={act.tipo_actividad} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{fullText}</span>
                  </div>
                );
              })
            )}
          </div>
        );
      })}
    </div>
  )}

  {viewMode === 'diaria' && (
    <div className="tgr-card no-print" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0, fontSize: 16 }}>Actividades del {selectedDayIso}</h2>
        {canEditDate(selectedDayIso) && <button type="button" className="tgr-btn tgr-btn-primary" onClick={() => openCreateForDay(selectedDayIso, true)}><Plus size={14} /> Agregar</button>}
      </div>
      {currentDayActivities.length === 0 ? (
        <p style={{ margin: 0, fontSize: 13, color: '#436159' }}>No hay actividades registradas en esta fecha.</p>
      ) : (
        currentDayActivities.map((act) => {
          const editable = canEditDate(act.fecha);
          return (
            <div key={act.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: 10, borderRadius: 9, background: '#F6F9F8', border: '1px solid #C4D4CE' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ActividadIcon tipo={act.tipo_actividad} />
                <div>
                  <strong>{act.hora_inicio ? act.hora_inicio.slice(0, 5) : '--:--'}{act.hora_fin ? ` - ${act.hora_fin.slice(0, 5)}` : ''} · {act.titulo}</strong>
                  {act.ubicacion_nota && <div style={{ fontSize: 12, color: '#436159' }}>{act.ubicacion_nota}</div>}
                </div>
              </div>
              {editable && (
                <div style={{ display: 'flex', gap: 6 }}>
                  <button type="button" className="tgr-btn" onClick={() => openEditActividad(act)}><Edit3 size={14} /></button>
                  <button type="button" className="tgr-btn tgr-btn-danger" onClick={() => onDeleteActividad?.(act.id)}><Trash2 size={14} /></button>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  )}

  {sesiones.length > 0 && (
    <div className="tgr-card no-print" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <h3 style={{ margin: 0, fontSize: 15 }}>Hojas de Sesión Registradas ({sesiones.length})</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 8 }}>
        {sesiones.map((s) => (
          <div key={s.id} style={{ padding: 10, borderRadius: 10, background: '#F6F9F8', border: '1px solid #C4D4CE', fontSize: 12 }}>
            <strong>{s.titulo}</strong> · <span style={{ color: '#235347' }}>{s.fecha}</span>
            {(s.fases || []).length > 0 && <div style={{ marginTop: 3 }}><strong>Fases:</strong> {(s.fases || []).join(', ')}</div>}
            {(s.zonas || []).length > 0 && <div style={{ marginTop: 2 }}><strong>Zonas:</strong> {(s.zonas || []).join(' · ')}</div>}
            {(s.principios || []).length > 0 && <div style={{ marginTop: 2 }}><strong>Principios:</strong> {(s.principios || []).join(', ')}</div>}
          </div>
        ))}
      </div>
    </div>
  )}

  {modalOpen && (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(17, 34, 30, 0.5)', display: 'grid', placeItems: 'center', padding: 16, zIndex: 75 }}>
      <form onSubmit={handleSubmitActividad} style={{ width: '100%', maxWidth: 460, background: '#FFFFFF', borderRadius: 14, padding: 20, border: '1px solid #235347', boxShadow: 'var(--tgr-shadow-lg)', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>{editingId ? 'Editar actividad' : 'Nueva actividad'}</h3>
          <button type="button" className="tgr-btn" style={{ padding: '4px 8px' }} onClick={() => setModalOpen(false)}><X size={14} /></button>
        </div>
        <label style={{ fontSize: 12, fontWeight: 700 }}>
          Fecha (dentro del mes activo)
          <input type="date" value={formState.fecha} onChange={(e) => { if (canEditDate(e.target.value)) setFormState({ ...formState, fecha: e.target.value }); }} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }} />
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <label style={{ fontSize: 12, fontWeight: 700 }}>Hora inicio<input type="time" value={formState.hora_inicio} onChange={(e) => setFormState({ ...formState, hora_inicio: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }} /></label>
          <label style={{ fontSize: 12, fontWeight: 700 }}>Hora fin<input type="time" value={formState.hora_fin} onChange={(e) => setFormState({ ...formState, hora_fin: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }} /></label>
        </div>
        <label style={{ fontSize: 12, fontWeight: 700 }}>
          Tipo de actividad
          <select value={formState.tipo_actividad} onChange={(e) => setFormState({ ...formState, tipo_actividad: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}>
            {TIPOS_ACTIVIDAD.map(([val, lbl]) => <option key={val} value={val}>{lbl}</option>)}
          </select>
        </label>
        <label style={{ fontSize: 12, fontWeight: 700 }}>
          Equipo (opcional)
          <select value={formState.equipo_id} onChange={(e) => setFormState({ ...formState, equipo_id: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}>
            <option value="">Sin equipo</option>
            {equipos.map((eq) => <option key={eq.id} value={eq.id}>{eq.nombre || 'Equipo sin nombre'}</option>)}
          </select>
        </label>
        <label style={{ fontSize: 12, fontWeight: 700 }}>
          Título
          <input type="text" placeholder="Ej. Microciclo / Entrenamiento" value={formState.titulo} onChange={(e) => setFormState({ ...formState, titulo: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }} />
        </label>
        <label style={{ fontSize: 12, fontWeight: 700 }}>
          Ubicación o nota (opcional)
          <input type="text" placeholder="Ej. Cancha / Observación" value={formState.ubicacion_nota} onChange={(e) => setFormState({ ...formState, ubicacion_nota: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }} />
        </label>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
          <button type="button" className="tgr-btn" onClick={() => setModalOpen(false)}>Cancelar</button>
          <button type="submit" className="tgr-btn tgr-btn-primary">Guardar</button>
        </div>
      </form>
    </div>
  )}

  {sesionModalOpen && (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(17, 34, 30, 0.55)', display: 'grid', placeItems: 'center', padding: 16, zIndex: 80, overflowY: 'auto' }}>
      <form onSubmit={guardarHojaSesion} style={{ width: '100%', maxWidth: 640, background: '#FFFFFF', borderRadius: 14, padding: 20, border: '2px solid #235347', boxShadow: 'var(--tgr-shadow-lg)', display: 'flex', flexDirection: 'column', gap: 11, maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>Hoja de Sesión — Club Profesional</h3>
          <button type="button" className="tgr-btn" style={{ padding: '4px 8px' }} onClick={() => setSesionModalOpen(false)}><X size={14} /></button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 8 }}>
          <label style={{ fontSize: 12, fontWeight: 700 }}>Título<input type="text" value={sesionForm.titulo} onChange={(e) => setSesionForm({ ...sesionForm, titulo: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }} /></label>
          <label style={{ fontSize: 12, fontWeight: 700 }}>Fecha<input type="date" value={sesionForm.fecha} onChange={(e) => setSesionForm({ ...sesionForm, fecha: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }} /></label>
          <label style={{ fontSize: 12, fontWeight: 700 }}>Hora<input type="time" value={sesionForm.hora} onChange={(e) => setSesionForm({ ...sesionForm, hora: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }} /></label>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <label style={{ fontSize: 12, fontWeight: 700 }}>
            Equipo
            <select value={sesionForm.equipo_id} onChange={(e) => setSesionForm({ ...sesionForm, equipo_id: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}>
              <option value="">Seleccionar equipo...</option>
              {equipos.map((eq) => <option key={eq.id} value={eq.id}>{eq.nombre || 'Equipo sin nombre'}</option>)}
            </select>
          </label>
          <label style={{ fontSize: 12, fontWeight: 700 }}>Microciclo / MD<input type="text" placeholder="Ej. Microciclo 2 · MD-3" value={sesionForm.microciclo} onChange={(e) => setSesionForm({ ...sesionForm, microciclo: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }} /></label>
        </div>
        <label style={{ fontSize: 12, fontWeight: 700 }}>
          Objetivo general
          <input type="text" placeholder="Ej. Progresión con 3er hombre y presión tras pérdida" value={sesionForm.objetivo_general} onChange={(e) => setSesionForm({ ...sesionForm, objetivo_general: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }} />
        </label>
        <div style={{ fontSize: 12, fontWeight: 700 }}>
          Fases del juego (1 o más)
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 5 }}>
            {FASES_JUEGO.map((f) => {
              const active = sesionForm.fases.includes(f);
              return <button key={f} type="button" className={`tgr-btn ${active ? 'tgr-btn-primary' : ''}`} style={{ padding: '5px 10px', fontSize: 11.5 }} onClick={() => toggleSesionListItem('fases', f)}>{f}</button>;
            })}
          </div>
        </div>
        <div style={{ fontSize: 12, fontWeight: 700 }}>
          Zonas del campo (1 o más de las 4 zonas)
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 5 }}>
            {ZONAS_CAMPO_4.map((z) => {
              const active = sesionForm.zonas.includes(z);
              return <button key={z} type="button" className={`tgr-btn ${active ? 'tgr-btn-primary' : ''}`} style={{ justifyContent: 'flex-start', padding: '6px 10px', fontSize: 11.5 }} onClick={() => toggleSesionListItem('zonas', z)}>{z}</button>;
            })}
          </div>
        </div>
        <div style={{ fontSize: 12, fontWeight: 700 }}>
          Principios de juego (selecciona o añade nuevos)
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 5 }}>
            {principiosDisponibles.map((pr) => {
              const active = sesionForm.principios.includes(pr);
              return <button key={pr} type="button" className={`tgr-btn ${active ? 'tgr-btn-soft' : ''}`} style={{ padding: '5px 10px', fontSize: 11.5 }} onClick={() => toggleSesionListItem('principios', pr)}>{active ? '✓ ' : ''}{pr}</button>;
            })}
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 7 }}>
            <input type="text" placeholder="Añadir principio (ej. 3er hombre, Densificar zona de balón)..." value={nuevoPrincipioTxt} onChange={(e) => setNuevoPrincipioTxt(e.target.value)} style={{ flex: 1, padding: '7px 9px', borderRadius: 8, fontSize: 12 }} />
            <button type="button" className="tgr-btn tgr-btn-primary" onClick={agregarPrincipioManual}>+ Añadir</button>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <label style={{ fontSize: 12, fontWeight: 700 }}>Activación<textarea rows={2} value={sesionForm.activacion} onChange={(e) => setSesionForm({ ...sesionForm, activacion: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 7, borderRadius: 8, fontSize: 12 }} /></label>
          <label style={{ fontSize: 12, fontWeight: 700 }}>Parte principal<textarea rows={2} value={sesionForm.parte_principal} onChange={(e) => setSesionForm({ ...sesionForm, parte_principal: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 7, borderRadius: 8, fontSize: 12 }} /></label>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <label style={{ fontSize: 12, fontWeight: 700 }}>Juego condicionado<textarea rows={2} value={sesionForm.juego_condicionado} onChange={(e) => setSesionForm({ ...sesionForm, juego_condicionado: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 7, borderRadius: 8, fontSize: 12 }} /></label>
          <label style={{ fontSize: 12, fontWeight: 700 }}>Vuelta a la calma<textarea rows={2} value={sesionForm.vuelta_calma} onChange={(e) => setSesionForm({ ...sesionForm, vuelta_calma: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 7, borderRadius: 8, fontSize: 12 }} /></label>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
          <button type="button" className="tgr-btn" onClick={() => setSesionModalOpen(false)}>Cancelar</button>
          <button type="submit" className="tgr-btn tgr-btn-primary">Guardar hoja de sesión</button>
        </div>
      </form>
    </div>
  )}

  {pdfModalOpen && (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(17, 34, 30, 0.55)', display: 'grid', placeItems: 'center', padding: 16, zIndex: 80 }}>
      <form onSubmit={ejecutarImpresionPdf} style={{ width: '100%', maxWidth: 460, background: '#FFFFFF', borderRadius: 14, padding: 20, border: '2px solid #235347', boxShadow: 'var(--tgr-shadow-lg)', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>Exportar PDF Tamaño Carta</h3>
          <button type="button" className="tgr-btn" style={{ padding: '4px 8px' }} onClick={() => setPdfModalOpen(false)}><X size={14} /></button>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className={`tgr-btn ${pdfModo === 'rango' ? 'tgr-btn-primary' : ''}`} style={{ flex: 1 }} onClick={() => setPdfModo('rango')}>Rango de fechas</button>
          <button type="button" className={`tgr-btn ${pdfModo === 'sesion' ? 'tgr-btn-primary' : ''}`} style={{ flex: 1 }} onClick={() => setPdfModo('sesion')}>Solo una sesión</button>
        </div>
        {pdfModo === 'rango' ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <label style={{ fontSize: 12, fontWeight: 700 }}>Desde<input type="date" value={pdfDesde} onChange={(e) => setPdfDesde(e.target.value)} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }} /></label>
            <label style={{ fontSize: 12, fontWeight: 700 }}>Hasta<input type="date" value={pdfHasta} onChange={(e) => setPdfHasta(e.target.value)} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }} /></label>
          </div>
        ) : (
          <label style={{ fontSize: 12, fontWeight: 700 }}>
            Selecciona la sesión
            <select value={pdfSesionId} onChange={(e) => setPdfSesionId(e.target.value)} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}>
              {sesiones.length === 0 ? <option value="">No hay sesiones guardadas</option> : sesiones.map((s) => <option key={s.id} value={s.id}>{s.fecha} — {s.titulo}</option>)}
            </select>
          </label>
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
          <button type="button" className="tgr-btn" onClick={() => setPdfModalOpen(false)}>Cancelar</button>
          <button type="submit" className="tgr-btn tgr-btn-primary">Generar PDF Carta</button>
        </div>
      </form>
    </div>
  )}

  <div className="pdf-report-sheet">
    {pdfConfirmado?.modo === 'sesion' && pdfConfirmado.sesion ? (
      <div>
        <div style={{ borderBottom: '2px solid #11221E', paddingBottom: 8, marginBottom: 12 }}>
          <h2 style={{ margin: 0, fontSize: 16 }}>Hoja de Sesión — {pdfConfirmado.sesion.titulo}</h2>
          <div style={{ fontSize: 11 }}>Fecha: {pdfConfirmado.sesion.fecha} · Hora: {pdfConfirmado.sesion.hora || '--:--'}</div>
        </div>
        {pdfConfirmado.sesion.objetivo_general && <div className="pdf-activity-row"><strong>Objetivo:</strong> {pdfConfirmado.sesion.objetivo_general}</div>}
        <div className="pdf-activity-row"><strong>Fases:</strong> {(pdfConfirmado.sesion.fases || []).join(', ') || '—'}</div>
        <div className="pdf-activity-row"><strong>Zonas:</strong> {(pdfConfirmado.sesion.zonas || []).join(' · ') || '—'}</div>
        <div className="pdf-activity-row"><strong>Principios:</strong> {(pdfConfirmado.sesion.principios || []).join(', ') || '—'}</div>
        {pdfConfirmado.sesion.activacion && <div className="pdf-activity-row"><strong>Activación:</strong> {pdfConfirmado.sesion.activacion}</div>}
        {pdfConfirmado.sesion.parte_principal && <div className="pdf-activity-row"><strong>Parte principal:</strong> {pdfConfirmado.sesion.parte_principal}</div>}
        {pdfConfirmado.sesion.juego_condicionado && <div className="pdf-activity-row"><strong>Juego condicionado:</strong> {pdfConfirmado.sesion.juego_condicionado}</div>}
        {pdfConfirmado.sesion.vuelta_calma && <div className="pdf-activity-row"><strong>Vuelta a la calma:</strong> {pdfConfirmado.sesion.vuelta_calma}</div>}
      </div>
    ) : (
      <div>
        <div style={{ borderBottom: '2px solid #11221E', paddingBottom: 8, marginBottom: 12 }}>
          <h2 style={{ margin: 0, fontSize: 16 }}>
            TacticalGR — Planificación {pdfConfirmado?.modo === 'rango' ? `(${pdfConfirmado.desde || 'Inicio'} a ${pdfConfirmado.hasta || 'Fin'})` : `(${headerTitle})`}
          </h2>
          <div style={{ fontSize: 11 }}>Total actividades: {pdfItems.length}</div>
        </div>
        {pdfItems.length === 0 ? (
          <div className="pdf-activity-row">No hay actividades en el rango seleccionado.</div>
        ) : (
          pdfItems.map((act) => (
            <div key={act.id} className="pdf-activity-row">
              <strong>{act.fecha} · {act.hora_inicio ? act.hora_inicio.slice(0, 5) : '--:--'}{act.hora_fin ? `-${act.hora_fin.slice(0, 5)}` : ''} · [{act.tipo_actividad}] {act.titulo}</strong>
              {act.ubicacion_nota && <div style={{ fontSize: 10 }}>{act.ubicacion_nota}</div>}
            </div>
          ))
        )}
      </div>
    )}
  </div>
</div>
);
}

import React, { useMemo, useRef, useState } from 'react';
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
  ImagePlus,
  Zap,
  HeartPulse,
  Mic,
  Moon,
  Dumbbell,
  MapPin,
  Users,
} from 'lucide-react';

const TIPOS_ACTIVIDAD = [
  ['entrenamiento', 'Entrenamiento', '#1F5143'],
  ['activacion', 'Activación MD-1', '#0F766E'],
  ['partido', 'Partido Oficial / Amistoso', '#B91C1C'],
  ['video', 'Videoanálisis / Charla Táctica', '#1D4ED8'],
  ['medico', 'Control Médico & Wellness', '#7E22CE'],
  ['fisioterapia', 'Fisioterapia / Rehabilitación', '#9333EA'],
  ['regenerativo', 'Regenerativo / Crioterapia', '#0284C7'],
  ['compensatorio', 'Compensatorio Suplentes', '#0369A1'],
  ['viaje', 'Viaje / Traslado', '#475569'],
  ['concentracion', 'Concentración', '#4D7C0F'],
  ['comida', 'Almuerzo / Comida de Plantilla', '#C2410C'],
  ['descanso', 'Descanso Programado / Libre', '#64748B'],
  ['prensa', 'Rueda de Prensa / Medios', '#334155'],
  ['otro', 'Otro', '#1F5143'],
];

const LUGARES_INSTALACIONES = [
  'Campo Principal',
  'Cancha 2 (Auxiliar)',
  'Gimnasio del Club',
  'Sala de Video',
  'Gabinete Médico / Clínica',
  'Hidromasaje / Crioterapia',
  'Comedor del Club',
  'Hotel Concentración',
  'Estadio Oficial',
  'Aeropuerto / Bus Oficial',
];

const RESPONSABLES_AREA = [
  'Cuerpo Técnico',
  'Entrenador Principal',
  'Preparador Físico',
  'Entrenador de Arqueros',
  'Videoanalista',
  'Cuerpo Médico / Fisio',
  'Nutricionista',
  'Jefe de Prensa / Logística',
];

const COLORES_ETIQUETA = [
  { id: '#1F5143', bg: '#E6F2EE', border: '#9EC2B5', label: 'Verde Club' },
  { id: '#C2410C', bg: '#FFF3E8', border: '#E8B88A', label: 'Naranja' },
  { id: '#B91C1C', bg: '#FDECEC', border: '#E4A1A1', label: 'Rojo Partido' },
  { id: '#0284C7', bg: '#EBF6FC', border: '#9BCBE6', label: 'Azul' },
  { id: '#1D4ED8', bg: '#EBF0FD', border: '#A3B8EE', label: 'Azul Táctico' },
  { id: '#7E22CE', bg: '#F4ECFC', border: '#C6A3E8', label: 'Violeta Médico' },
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

function getColorMeta(colorHex, tipo) {
  const found = COLORES_ETIQUETA.find((c) => c.id === colorHex);
  if (found) return found;
  const byTipo = TIPOS_ACTIVIDAD.find(([val]) => val === tipo);
  if (byTipo) {
    const match = COLORES_ETIQUETA.find((c) => c.id === byTipo[2]);
    if (match) return match;
  }
  return COLORES_ETIQUETA[0];
}

function ActividadIcon({ tipo }) {
  const props = { size: 12, style: { flexShrink: 0 } };
  switch (tipo) {
    case 'entrenamiento':
      return <CircleDot {...props} />;
    case 'activacion':
      return <Zap {...props} />;
    case 'partido':
      return <Trophy {...props} />;
    case 'video':
      return <Video {...props} />;
    case 'medico':
      return <Stethoscope {...props} />;
    case 'fisioterapia':
      return <HeartPulse {...props} />;
    case 'regenerativo':
      return <Dumbbell {...props} />;
    case 'compensatorio':
      return <Dumbbell {...props} />;
    case 'viaje':
      return <Plane {...props} />;
    case 'concentracion':
      return <Tent {...props} />;
    case 'comida':
      return <Utensils {...props} />;
    case 'descanso':
      return <Moon {...props} />;
    case 'prensa':
      return <Mic {...props} />;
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

function createEmptyBloque(tituloDefecto) {
  return {
    titulo: tituloDefecto,
    objetivos: '',
    tiempo: '',
    series: '',
    espacio: '',
    reglas_provocacion: '',
    imagen_url: '',
  };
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
  const calendarPrintRef = useRef(null);

  const [viewMode, setViewMode] = useState('mensual');
  const [cursorDate, setCursorDate] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDayIso, setSelectedDayIso] = useState(todayIso);
  const [filtroEquipo, setFiltroEquipo] = useState('todos');
  const [filtroTipo, setFiltroTipo] = useState('todos');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState({
    fecha: todayIso,
    hora_inicio: '10:00',
    hora_fin: '11:30',
    todo_el_dia: false,
    repetir: false,
    tipo_actividad: 'entrenamiento',
    equipo_id: '',
    lugar: 'Campo Principal',
    responsable: 'Cuerpo Técnico',
    color: '#1F5143',
    titulo: '',
    ubicacion_nota: '',
    notificar: false,
  });

  const [sesionModalOpen, setSesionModalOpen] = useState(false);
  const [sesionForm, setSesionForm] = useState(() => ({
    titulo: `Hoja de Sesión · ${todayIso}`,
    fecha: todayIso,
    hora: '09:00',
    equipo_id: '',
    microciclo: '',
    objetivo_general: '',
    activacion: createEmptyBloque('Activación / Entrada en calor'),
    principales: [
      createEmptyBloque('Parte Principal — Tarea 1'),
      createEmptyBloque('Parte Principal — Tarea 2'),
    ],
  }));

  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [pdfModo, setPdfModo] = useState('rango');
  const [pdfFormato, setPdfFormato] = useState('listado');
  const [pdfDesde, setPdfDesde] = useState(`${today.getFullYear()}-${pad2(today.getMonth() + 1)}-01`);
  const [pdfHasta, setPdfHasta] = useState(todayIso);
  const [pdfSesionId, setPdfSesionId] = useState('');
  const [pdfConfirmado, setPdfConfirmado] = useState(null);
  const [calendarioImagenPdf, setCalendarioImagenPdf] = useState('');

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
      hora_inicio: '10:00',
      hora_fin: '11:30',
      todo_el_dia: false,
      repetir: false,
      tipo_actividad: 'entrenamiento',
      equipo_id: filtroEquipo !== 'todos' ? filtroEquipo : '',
      lugar: 'Campo Principal',
      responsable: 'Cuerpo Técnico',
      color: '#1F5143',
      titulo: '',
      ubicacion_nota: '',
      notificar: false,
    });
    setModalOpen(true);
  }

  function openEditActividad(act) {
    if (!canEditDate(act.fecha)) return;
    setEditingId(act.id);
    setFormState({
      fecha: act.fecha || selectedDayIso,
      hora_inicio: (act.hora_inicio || '10:00').slice(0, 5),
      hora_fin: (act.hora_fin || '11:30').slice(0, 5),
      todo_el_dia: Boolean(act.todo_el_dia),
      repetir: Boolean(act.repetir),
      tipo_actividad: act.tipo_actividad || 'entrenamiento',
      equipo_id: act.equipo_id || '',
      lugar: act.lugar || 'Campo Principal',
      responsable: act.responsable || 'Cuerpo Técnico',
      color: act.color || getColorMeta(null, act.tipo_actividad).id,
      titulo: act.titulo || '',
      ubicacion_nota: act.ubicacion_nota || '',
      notificar: Boolean(act.notificar),
    });
    setModalOpen(true);
  }

  async function handleSubmitActividad(e) {
    e.preventDefault();
    if (!canEditDate(formState.fecha)) return;
    const sublinea = formState.ubicacion_nota.trim() || formState.lugar || '';

    await onSaveActividad?.({
      id: editingId || undefined,
      fecha: formState.fecha,
      hora_inicio: formState.todo_el_dia ? null : formState.hora_inicio || null,
      hora_fin: formState.todo_el_dia ? null : formState.hora_fin || null,
      tipo_actividad: formState.tipo_actividad,
      equipo_id: formState.equipo_id || null,
      titulo: formState.titulo.trim() || 'Actividad sin título',
      ubicacion_nota: sublinea || null,
      color: formState.color,
      lugar: formState.lugar,
      responsable: formState.responsable,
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
      activacion: createEmptyBloque('Activación / Entrada en calor'),
      principales: [
        createEmptyBloque('Parte Principal — Tarea 1'),
        createEmptyBloque('Parte Principal — Tarea 2'),
      ],
    });
    setSesionModalOpen(true);
  }

  function updateActivacionField(field, value) {
    setSesionForm((prev) => ({
      ...prev,
      activacion: { ...prev.activacion, [field]: value },
    }));
  }

  function updatePrincipalField(index, field, value) {
    setSesionForm((prev) => ({
      ...prev,
      principales: prev.principales.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      ),
    }));
  }

  function handleImagenBloque(file, onLoaded) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onLoaded(String(reader.result || ''));
    reader.readAsDataURL(file);
  }

  function agregarTareaPrincipal() {
    setSesionForm((prev) => ({
      ...prev,
      principales: [
        ...prev.principales,
        createEmptyBloque(`Parte Principal — Tarea ${prev.principales.length + 1}`),
      ],
    }));
  }

  function eliminarTareaPrincipal(index) {
    setSesionForm((prev) => {
      if (prev.principales.length <= 1) return prev;
      return {
        ...prev,
        principales: prev.principales.filter((_, idx) => idx !== index),
      };
    });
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

  function capturarCalendarioComoImagen() {
    const target = calendarPrintRef.current;
    if (!target) {
      setCalendarioImagenPdf('');
      return;
    }
    const rect = target.getBoundingClientRect();
    const w = Math.max(600, Math.round(rect.width));
    const h = Math.max(420, Math.round(rect.height));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#11221E';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`TacticalGR — Calendario ${headerTitle}`, 16, 28);

    const colW = (w - 32) / 7;
    const headerY = 44;
    DIAS_SEMANA_CORTOS.forEach((dia, idx) => {
      const x = 16 + idx * colW;
      ctx.fillStyle = '#E5F1EC';
      ctx.fillRect(x + 2, headerY, colW - 4, 24);
      ctx.fillStyle = '#11221E';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(dia, x + 10, headerY + 16);
    });

    const gridTop = headerY + 30;
    const rowH = Math.max(66, (h - gridTop - 16) / 6);
    monthCells.forEach((cell, i) => {
      const col = i % 7;
      const row = Math.floor(i / 7);
      const x = 16 + col * colW + 2;
      const y = gridTop + row * rowH + 2;
      const cw = colW - 4;
      const ch = rowH - 4;

      ctx.fillStyle = cell.inCurrentMonth ? '#FFFFFF' : '#F0F4F2';
      ctx.fillRect(x, y, cw, ch);
      ctx.strokeStyle = cell.isToday ? '#1F5143' : '#C4D6D0';
      ctx.lineWidth = cell.isToday ? 2 : 1;
      ctx.strokeRect(x, y, cw, ch);

      ctx.fillStyle = cell.inCurrentMonth ? '#11221E' : '#7A918B';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(String(cell.dayNum), x + 6, y + 14);

      cell.items.slice(0, 2).forEach((act, idxAct) => {
        const ay = y + 20 + idxAct * 16;
        const meta = getColorMeta(act.color, act.tipo_actividad);
        ctx.fillStyle = meta.bg;
        ctx.fillRect(x + 4, ay, cw - 8, 14);
        ctx.fillStyle = '#11221E';
        ctx.font = '10px sans-serif';
        const txt = `${act.hora_inicio ? act.hora_inicio.slice(0, 5) + ' ' : ''}${act.titulo || 'Actividad'}`.slice(0, 24);
        ctx.fillText(txt, x + 7, ay + 10);
      });
    });

    setCalendarioImagenPdf(canvas.toDataURL('image/png'));
  }

  function ejecutarImpresionPdf(e) {
    e.preventDefault();
    if (pdfFormato === 'calendario') {
      if (viewMode !== 'mensual') setViewMode('mensual');
      setTimeout(() => {
        capturarCalendarioComoImagen();
        setPdfConfirmado({ modo: 'calendario', formato: 'calendario', actividades: actividadesFiltradas, sesion: null });
        setPdfModalOpen(false);
        setTimeout(() => window.print(), 140);
      }, 60);
      return;
    }

    if (pdfModo === 'sesion') {
      const ses = sesiones.find((s) => String(s.id) === String(pdfSesionId)) || sesiones[0] || null;
      setPdfConfirmado({ modo: 'sesion', formato: 'listado', sesion: ses, actividades: [] });
    } else {
      const enRango = actividadesFiltradas.filter((a) => {
        if (!a.fecha) return false;
        if (pdfDesde && a.fecha < pdfDesde) return false;
        if (pdfHasta && a.fecha > pdfHasta) return false;
        return true;
      });
      setPdfConfirmado({ modo: 'rango', formato: 'listado', desde: pdfDesde, hasta: pdfHasta, actividades: enRango, sesion: null });
    }
    setCalendarioImagenPdf('');
    setPdfModalOpen(false);
    setTimeout(() => window.print(), 120);
  }

  function renderBloqueEditor(bloque, badgeText, onChangeField, onUploadImage, onRemoveBlock = null) {
    return (
      <div style={{ border: '1px solid #C4D6D0', borderRadius: 12, padding: 12, background: '#F8FBFA', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: '#1F5143', background: '#E5F1EC', padding: '4px 10px', borderRadius: 999 }}>
            {badgeText}
          </span>
          {onRemoveBlock && (
            <button type="button" className="tgr-btn tgr-btn-danger" style={{ padding: '4px 8px', fontSize: 11 }} onClick={onRemoveBlock}>
              Quitar
            </button>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 240px) 1fr', gap: 12, alignItems: 'start' }}>
          <div style={{ border: '1px dashed #8CB0A4', borderRadius: 10, padding: 8, background: '#FFFFFF', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            {bloque.imagen_url ? (
              <img
                src={bloque.imagen_url}
                alt={badgeText}
                style={{ width: '100%', height: 132, objectFit: 'contain', borderRadius: 8, background: '#F3F8F6' }}
              />
            ) : (
              <div style={{ width: '100%', height: 132, borderRadius: 8, background: '#EBF3F0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#46635B', fontSize: 11.5, gap: 4 }}>
                <ImagePlus size={20} />
                <span>Imagen de la tarea</span>
              </div>
            )}
            <label className="tgr-btn tgr-btn-soft" style={{ width: '100%', fontSize: 11.5, padding: '6px 8px' }}>
              Subir imagen
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => handleImagenBloque(e.target.files?.[0], (dataUrl) => onUploadImage('imagen_url', dataUrl))}
              />
            </label>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={{ fontSize: 11.5, fontWeight: 700 }}>
              Nombre de la tarea
              <input type="text" value={bloque.titulo} onChange={(e) => onChangeField('titulo', e.target.value)} style={{ width: '100%', marginTop: 3, padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }} />
            </label>
            <label style={{ fontSize: 11.5, fontWeight: 700 }}>
              Objetivos
              <input type="text" placeholder="Ej. Progresión interior, 3er hombre, basculación" value={bloque.objetivos} onChange={(e) => onChangeField('objetivos', e.target.value)} style={{ width: '100%', marginTop: 3, padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }} />
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              <label style={{ fontSize: 11.5, fontWeight: 700 }}>Tiempo<input type="text" placeholder="Ej. 15 min" value={bloque.tiempo} onChange={(e) => onChangeField('tiempo', e.target.value)} style={{ width: '100%', marginTop: 3, padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }} /></label>
              <label style={{ fontSize: 11.5, fontWeight: 700 }}>Series<input type="text" placeholder="Ej. 3 x 5 min" value={bloque.series} onChange={(e) => onChangeField('series', e.target.value)} style={{ width: '100%', marginTop: 3, padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }} /></label>
              <label style={{ fontSize: 11.5, fontWeight: 700 }}>Espacio<input type="text" placeholder="Ej. 35m x 30m" value={bloque.espacio} onChange={(e) => onChangeField('espacio', e.target.value)} style={{ width: '100%', marginTop: 3, padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }} /></label>
            </div>
            <label style={{ fontSize: 11.5, fontWeight: 700 }}>
              Reglas de provocación
              <input type="text" placeholder="Ej. Máx. 2 toques, gol tras cambio de orientación vale doble" value={bloque.reglas_provocacion} onChange={(e) => onChangeField('reglas_provocacion', e.target.value)} style={{ width: '100%', marginTop: 3, padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }} />
            </label>
          </div>
        </div>
      </div>
    );
  }

  const pdfItems = pdfConfirmado?.actividades || actividadesFiltradas;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%' }}>
      <div className="tgr-card no-print" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 21, fontWeight: 800, color: '#11221E' }}>Planificación</h1>
          <p style={{ margin: 0, fontSize: 12.5, color: '#46635B' }}>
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
          <strong style={{ minWidth: 185, textAlign: 'center', fontSize: 15, color: '#11221E' }}>{headerTitle}</strong>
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
          <select value={filtroEquipo} onChange={(e) => setFiltroEquipo(e.target.value)} style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #C4D6D0' }}>
            <option value="todos">Todos los equipos</option>
            {equipos.map((eq) => <option key={eq.id} value={eq.id}>{eq.nombre || 'Equipo sin nombre'}</option>)}
          </select>

          <select value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)} style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #C4D6D0' }}>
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
        <div className="tgr-card no-print" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
          {annualSummary.map((m) => (
            <div
              key={m.monthIndex}
              onClick={() => { setCursorDate(new Date(year, m.monthIndex, 1)); setViewMode('mensual'); }}
              style={{ padding: 13, borderRadius: 11, border: '1px solid #A7C2B8', background: '#F8FBFA', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 4 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{m.nombreMes}</strong>
                <span style={{ fontWeight: 800, color: '#1F5143' }}>{m.total} act.</span>
              </div>
              <div style={{ fontSize: 12, color: '#46635B' }}>Entrenos: {m.entrenamientos} · Partidos: {m.partidos} · Viajes: {m.viajes}</div>
            </div>
          ))}
        </div>
      )}

      {viewMode === 'mensual' && (
        <div ref={calendarPrintRef} className="tgr-card no-print" style={{ overflowX: 'auto', width: '100%' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(126px, 1fr))', gap: 6, marginBottom: 6 }}>
            {DIAS_SEMANA_CORTOS.map((d) => (
              <div key={d} style={{ textAlign: 'center', fontWeight: 700, fontSize: 12, padding: '7px 4px', background: '#E5F1EC', borderRadius: 8, color: '#11221E' }}>{d}</div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(126px, 1fr))', gap: 6 }}>
            {monthCells.map((cell) => {
              const editable = cell.inCurrentMonth;
              const isSelected = cell.iso === selectedDayIso;
              return (
                <div
                  key={cell.iso}
                  onClick={() => { if (editable) setSelectedDayIso(cell.iso); }}
                  onDoubleClick={() => { if (editable) openCreateForDay(cell.iso, true); }}
                  style={{
                    minHeight: 118,
                    height: 'auto',
                    borderRadius: 10,
                    padding: 6,
                    border: cell.isToday ? '2px solid #1F5143' : isSelected ? '2px solid #2E7D67' : '1px solid #C4D6D0',
                    background: !editable ? 'repeating-linear-gradient(45deg, #EEF3F1, #EEF3F1 6px, #E0E9E5 6px, #E0E9E5 12px)' : cell.isToday ? '#E5F1EC' : '#FFFFFF',
                    opacity: editable ? 1 : 0.72,
                    cursor: editable ? 'pointer' : 'not-allowed',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, color: '#11221E' }}>
                    <span>{cell.dayNum}</span>
                    {!editable && <Lock size={11} />}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {cell.items.map((act) => {
                      const meta = getColorMeta(act.color, act.tipo_actividad);
                      const lineaPrincipal = `${act.hora_inicio ? act.hora_inicio.slice(0, 5) + ' ' : ''}${act.titulo || 'Actividad'}`;
                      return (
                        <div
                          key={act.id}
                          onClick={(e) => { e.stopPropagation(); if (editable) { setSelectedDayIso(cell.iso); openEditActividad(act); } }}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 5,
                            padding: '4px 6px',
                            borderRadius: 6,
                            background: meta.bg,
                            borderLeft: `3px solid ${meta.border}`,
                            fontSize: 10.5,
                            whiteSpace: 'normal',
                            wordBreak: 'break-word',
                            overflowWrap: 'anywhere',
                            lineHeight: 1.25,
                            color: '#11221E',
                          }}
                        >
                          <span style={{ marginTop: 1.5, flexShrink: 0, color: meta.border }}><ActividadIcon tipo={act.tipo_actividad} /></span>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                            <span style={{ fontWeight: 700 }}>{lineaPrincipal}</span>
                            {act.ubicacion_nota && (
                              <span style={{ fontSize: 9.5, fontWeight: 500, color: '#46635B' }}>
                                {act.ubicacion_nota}
                              </span>
                            )}
                          </div>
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
              <div key={wd.iso} style={{ borderRadius: 11, padding: 10, border: wd.isToday ? '2px solid #1F5143' : '1px solid #C4D6D0', background: editable ? '#F8FBFA' : '#EEF3F1', minHeight: 160, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #C4D6D0', paddingBottom: 5 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{wd.dayName}</div>
                    <div style={{ fontSize: 11, color: '#46635B' }}>{wd.iso}</div>
                  </div>
                  {editable ? <button type="button" className="tgr-btn" style={{ padding: '3px 7px', fontSize: 11 }} onClick={() => openCreateForDay(wd.iso, true)}>+</button> : <Lock size={13} />}
                </div>
                {wd.items.length === 0 ? (
                  <div style={{ fontSize: 11.5, color: '#46635B' }}>Sin actividades</div>
                ) : (
                  wd.items.map((act) => {
                    const meta = getColorMeta(act.color, act.tipo_actividad);
                    return (
                      <div key={act.id} onClick={() => editable && openEditActividad(act)} style={{ display: 'flex', alignItems: 'flex-start', gap: 5, padding: '5px 7px', borderRadius: 7, background: meta.bg, borderLeft: `3px solid ${meta.border}`, fontSize: 11.5, cursor: editable ? 'pointer' : 'default' }}>
                        <span style={{ marginTop: 1, flexShrink: 0, color: meta.border }}><ActividadIcon tipo={act.tipo_actividad} /></span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                          <span style={{ fontWeight: 700, whiteSpace: 'normal', wordBreak: 'break-word' }}>{act.hora_inicio ? act.hora_inicio.slice(0, 5) + ' ' : ''}{act.titulo || 'Actividad'}</span>
                          {act.ubicacion_nota && <span style={{ fontSize: 10, color: '#46635B' }}>{act.ubicacion_nota}</span>}
                        </div>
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
            <p style={{ margin: 0, fontSize: 13, color: '#46635B' }}>No hay actividades registradas en esta fecha.</p>
          ) : (
            currentDayActivities.map((act) => {
              const editable = canEditDate(act.fecha);
              const meta = getColorMeta(act.color, act.tipo_actividad);
              return (
                <div key={act.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: 10, borderRadius: 9, background: meta.bg, borderLeft: `4px solid ${meta.border}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ color: meta.border }}><ActividadIcon tipo={act.tipo_actividad} /></span>
                    <div>
                      <strong>{act.hora_inicio ? act.hora_inicio.slice(0, 5) : '--:--'}{act.hora_fin ? ` - ${act.hora_fin.slice(0, 5)}` : ''} · {act.titulo}</strong>
                      {act.ubicacion_nota && <div style={{ fontSize: 12, color: '#334155' }}>{act.ubicacion_nota}</div>}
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 8 }}>
            {sesiones.map((s) => (
              <div key={s.id} style={{ padding: 10, borderRadius: 10, background: '#F8FBFA', border: '1px solid #C4D6D0', fontSize: 12 }}>
                <strong>{s.titulo}</strong> · <span style={{ color: '#1F5143' }}>{s.fecha}</span>
                {s.objetivo_general && <div style={{ marginTop: 3 }}><strong>Objetivo:</strong> {s.objetivo_general}</div>}
                <div style={{ marginTop: 2 }}><strong>Partes principales:</strong> {(s.principales || []).length}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(17, 34, 30, 0.5)', display: 'grid', placeItems: 'center', padding: 16, zIndex: 75, overflowY: 'auto' }}>
          <form onSubmit={handleSubmitActividad} style={{ width: '100%', maxWidth: 520, background: '#FFFFFF', borderRadius: 16, padding: 22, border: '1px solid #C4D6D0', boxShadow: 'var(--tgr-shadow-lg)', display: 'flex', flexDirection: 'column', gap: 11 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E5F1EC', paddingBottom: 8 }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{editingId ? 'Editar actividad' : 'Nueva actividad'}</h3>
              <button type="button" className="tgr-btn" style={{ padding: '4px 8px' }} onClick={() => setModalOpen(false)}><X size={15} /></button>
            </div>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Tipo de actividad
              <select
                value={formState.tipo_actividad}
                onChange={(e) => {
                  const nextTipo = e.target.value;
                  const meta = TIPOS_ACTIVIDAD.find(([v]) => v === nextTipo);
                  setFormState({ ...formState, tipo_actividad: nextTipo, color: meta ? meta[2] : formState.color });
                }}
                style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 9, border: '1px solid #C4D6D0', fontSize: 13 }}
              >
                {TIPOS_ACTIVIDAD.map(([val, lbl]) => <option key={val} value={val}>{lbl}</option>)}
              </select>
            </label>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Título de la actividad
              <input
                type="text"
                placeholder="Ej. Entrenamiento MD-2: ABP Ofensivas y Defensivas"
                value={formState.titulo}
                onChange={(e) => setFormState({ ...formState, titulo: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 9, border: '1px solid #C4D6D0', fontSize: 13 }}
              />
            </label>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Fecha y hora
              <input
                type="date"
                value={formState.fecha}
                onChange={(e) => { if (canEditDate(e.target.value)) setFormState({ ...formState, fecha: e.target.value }); }}
                style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 9, border: '1px solid #C4D6D0', fontSize: 13 }}
              />
            </label>

            {!formState.todo_el_dia && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <label style={{ fontSize: 12, fontWeight: 700 }}>
                  Hora de inicio
                  <input type="time" value={formState.hora_inicio} onChange={(e) => setFormState({ ...formState, hora_inicio: e.target.value })} style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 9, border: '1px solid #C4D6D0' }} />
                </label>
                <label style={{ fontSize: 12, fontWeight: 700 }}>
                  Hora de fin
                  <input type="time" value={formState.hora_fin} onChange={(e) => setFormState({ ...formState, hora_fin: e.target.value })} style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 9, border: '1px solid #C4D6D0' }} />
                </label>
              </div>
            )}

            <div style={{ display: 'flex', gap: 16, fontSize: 12.5, fontWeight: 600 }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <input type="checkbox" checked={formState.todo_el_dia} onChange={(e) => setFormState({ ...formState, todo_el_dia: e.target.checked })} />
                Todo el día
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <input type="checkbox" checked={formState.repetir} onChange={(e) => setFormState({ ...formState, repetir: e.target.checked })} />
                Repetir actividad
              </label>
            </div>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><MapPin size={12} /> Lugar / Instalación</span>
              <select value={formState.lugar} onChange={(e) => setFormState({ ...formState, lugar: e.target.value })} style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 9, border: '1px solid #C4D6D0', fontSize: 13 }}>
                {LUGARES_INSTALACIONES.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <label style={{ fontSize: 12, fontWeight: 700 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Users size={12} /> Equipo / Grupo</span>
                <select value={formState.equipo_id} onChange={(e) => setFormState({ ...formState, equipo_id: e.target.value })} style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 9, border: '1px solid #C4D6D0', fontSize: 12.5 }}>
                  <option value="">Primer Equipo / General</option>
                  {equipos.map((eq) => <option key={eq.id} value={eq.id}>{eq.nombre || 'Equipo sin nombre'}</option>)}
                </select>
              </label>

              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Responsable
                <select value={formState.responsable} onChange={(e) => setFormState({ ...formState, responsable: e.target.value })} style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 9, border: '1px solid #C4D6D0', fontSize: 12.5 }}>
                  {RESPONSABLES_AREA.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </label>
            </div>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Descripción / Notas (segundo renglón en calendario)
              <input
                type="text"
                placeholder="Ej. Recuperación física y masajes · Campo Principal"
                value={formState.ubicacion_nota}
                onChange={(e) => setFormState({ ...formState, ubicacion_nota: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 9, border: '1px solid #C4D6D0', fontSize: 13 }}
              />
            </label>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}>
              <input type="checkbox" checked={formState.notificar} onChange={(e) => setFormState({ ...formState, notificar: e.target.checked })} />
              Notificar al equipo
            </label>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
              {editingId && (
                <button type="button" className="tgr-btn tgr-btn-danger" onClick={async () => { await onDeleteActividad?.(editingId); setModalOpen(false); }}>
                  Eliminar
                </button>
              )}
              <button type="button" className="tgr-btn" onClick={() => setModalOpen(false)}>Cancelar</button>
              <button type="submit" className="tgr-btn tgr-btn-primary">{editingId ? 'Guardar cambios' : 'Crear actividad'}</button>
            </div>
          </form>
        </div>
      )}

      {sesionModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(17, 34, 30, 0.55)', display: 'grid', placeItems: 'center', padding: 16, zIndex: 80, overflowY: 'auto' }}>
          <form onSubmit={guardarHojaSesion} style={{ width: '100%', maxWidth: 820, maxHeight: '90vh', overflowY: 'auto', background: '#FFFFFF', borderRadius: 16, padding: 22, border: '1px solid #C4D6D0', boxShadow: 'var(--tgr-shadow-lg)', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E5F1EC', paddingBottom: 10 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Hoja de Sesión de Entrenamiento</h3>
                <p style={{ margin: 0, fontSize: 12, color: '#46635B' }}>1 bloque de activación y partes principales (puedes añadir más tareas)</p>
              </div>
              <button type="button" className="tgr-btn" onClick={() => setSesionModalOpen(false)}><X size={16} /></button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Título de la sesión<input type="text" value={sesionForm.titulo} onChange={(e) => setSesionForm({ ...sesionForm, titulo: e.target.value })} style={{ width: '100%', marginTop: 4, padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0' }} /></label>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Fecha<input type="date" value={sesionForm.fecha} onChange={(e) => setSesionForm({ ...sesionForm, fecha: e.target.value })} style={{ width: '100%', marginTop: 4, padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0' }} /></label>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Hora<input type="time" value={sesionForm.hora} onChange={(e) => setSesionForm({ ...sesionForm, hora: e.target.value })} style={{ width: '100%', marginTop: 4, padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0' }} /></label>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Equipo<select value={sesionForm.equipo_id} onChange={(e) => setSesionForm({ ...sesionForm, equipo_id: e.target.value })} style={{ width: '100%', marginTop: 4, padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0' }}><option value="">General</option>{equipos.map((eq) => <option key={eq.id} value={eq.id}>{eq.nombre}</option>)}</select></label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Microciclo / Etapa<input type="text" placeholder="Ej. Microciclo Competitivo 3" value={sesionForm.microciclo} onChange={(e) => setSesionForm({ ...sesionForm, microciclo: e.target.value })} style={{ width: '100%', marginTop: 4, padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0' }} /></label>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Objetivo general de la sesión<input type="text" placeholder="Ej. Transición defensa-ataque y amplitud" value={sesionForm.objetivo_general} onChange={(e) => setSesionForm({ ...sesionForm, objetivo_general: e.target.value })} style={{ width: '100%', marginTop: 4, padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0' }} /></label>
            </div>

            {renderBloqueEditor(sesionForm.activacion, '1. Activación', updateActivacionField, updateActivacionField)}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 13.5, color: '#11221E' }}>2. Parte Principal ({sesionForm.principales.length} {sesionForm.principales.length === 1 ? 'bloque' : 'bloques'})</strong>
              <button type="button" className="tgr-btn tgr-btn-soft" onClick={agregarTareaPrincipal}><Plus size={14} /> Añadir parte principal</button>
            </div>

            {sesionForm.principales.map((bloque, idx) => (
              <React.Fragment key={idx}>
                {renderBloqueEditor(
                  bloque,
                  `Parte Principal ${idx + 1}`,
                  (field, val) => updatePrincipalField(idx, field, val),
                  (field, val) => updatePrincipalField(idx, field, val),
                  sesionForm.principales.length > 1 ? () => eliminarTareaPrincipal(idx) : null
                )}
              </React.Fragment>
            ))}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
              <button type="button" className="tgr-btn" onClick={() => setSesionModalOpen(false)}>Cancelar</button>
              <button type="submit" className="tgr-btn tgr-btn-primary">Guardar hoja de sesión</button>
            </div>
          </form>
        </div>
      )}

      {pdfModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(17, 34, 30, 0.5)', display: 'grid', placeItems: 'center', padding: 16, zIndex: 82 }}>
          <form onSubmit={ejecutarImpresionPdf} style={{ width: '100%', maxWidth: 460, background: '#FFFFFF', borderRadius: 16, padding: 20, border: '1px solid #C4D6D0', boxShadow: 'var(--tgr-shadow-lg)', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>Exportar a PDF</h3>
              <button type="button" className="tgr-btn" style={{ padding: '4px 8px' }} onClick={() => setPdfModalOpen(false)}><X size={15} /></button>
            </div>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Formato de exportación
              <select value={pdfFormato} onChange={(e) => setPdfFormato(e.target.value)} style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 9, border: '1px solid #C4D6D0' }}>
                <option value="listado">Listado de actividades / sesión</option>
                <option value="calendario">Imagen de calendario</option>
              </select>
            </label>

            {pdfFormato === 'listado' && (
              <>
                <label style={{ fontSize: 12, fontWeight: 700 }}>
                  Qué deseas exportar
                  <select value={pdfModo} onChange={(e) => setPdfModo(e.target.value)} style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 9, border: '1px solid #C4D6D0' }}>
                    <option value="rango">Rango de fechas (actividades y cronograma)</option>
                    <option value="sesion">Una hoja de sesión específica</option>
                  </select>
                </label>

                {pdfModo === 'rango' ? (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <label style={{ fontSize: 12, fontWeight: 700 }}>Desde<input type="date" value={pdfDesde} onChange={(e) => setPdfDesde(e.target.value)} style={{ width: '100%', marginTop: 4, padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0' }} /></label>
                    <label style={{ fontSize: 12, fontWeight: 700 }}>Hasta<input type="date" value={pdfHasta} onChange={(e) => setPdfHasta(e.target.value)} style={{ width: '100%', marginTop: 4, padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0' }} /></label>
                  </div>
                ) : (
                  <label style={{ fontSize: 12, fontWeight: 700 }}>
                    Hoja de sesión
                    <select value={pdfSesionId} onChange={(e) => setPdfSesionId(e.target.value)} style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 9, border: '1px solid #C4D6D0' }}>
                      {sesiones.length === 0 ? <option value="">No hay hojas de sesión guardadas</option> : sesiones.map((s) => <option key={s.id} value={s.id}>{s.titulo} ({s.fecha})</option>)}
                    </select>
                  </label>
                )}
              </>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
              <button type="button" className="tgr-btn" onClick={() => setPdfModalOpen(false)}>Cancelar</button>
              <button type="submit" className="tgr-btn tgr-btn-primary">Generar e imprimir PDF</button>
            </div>
          </form>
        </div>
      )}

      {pdfConfirmado && (
        <div className="only-print" style={{ padding: 16 }}>
          <h2 style={{ marginTop: 0 }}>TacticalGR — Reporte de Planificación ({headerTitle})</h2>
          {pdfConfirmado.formato === 'calendario' && calendarioImagenPdf ? (
            <img src={calendarioImagenPdf} alt="Calendario exportado" style={{ width: '100%', maxHeight: '82vh', objectFit: 'contain', border: '1px solid #C4D6D0', borderRadius: 8 }} />
          ) : pdfConfirmado.modo === 'sesion' && pdfConfirmado.sesion ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div><strong>Sesión:</strong> {pdfConfirmado.sesion.titulo} · <strong>Fecha:</strong> {pdfConfirmado.sesion.fecha}</div>
              {pdfConfirmado.sesion.objetivo_general && <div><strong>Objetivo general:</strong> {pdfConfirmado.sesion.objetivo_general}</div>}
              <div><strong>Activación:</strong> {pdfConfirmado.sesion.activacion?.titulo} — {pdfConfirmado.sesion.activacion?.objetivos}</div>
              {(pdfConfirmado.sesion.principales || []).map((p, i) => (
                <div key={i}><strong>Parte principal {i + 1}:</strong> {p.titulo} ({p.tiempo || 's/t'}) — {p.objetivos}</div>
              ))}
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr>
                  <th style={{ border: '1px solid #999', padding: 6, textAlign: 'left' }}>Fecha</th>
                  <th style={{ border: '1px solid #999', padding: 6, textAlign: 'left' }}>Hora</th>
                  <th style={{ border: '1px solid #999', padding: 6, textAlign: 'left' }}>Tipo</th>
                  <th style={{ border: '1px solid #999', padding: 6, textAlign: 'left' }}>Actividad</th>
                  <th style={{ border: '1px solid #999', padding: 6, textAlign: 'left' }}>Lugar / Nota</th>
                </tr>
              </thead>
              <tbody>
                {pdfItems.map((a) => (
                  <tr key={a.id}>
                    <td style={{ border: '1px solid #999', padding: 6 }}>{a.fecha}</td>
                    <td style={{ border: '1px solid #999', padding: 6 }}>{a.hora_inicio ? a.hora_inicio.slice(0, 5) : '--:--'}</td>
                    <td style={{ border: '1px solid #999', padding: 6 }}>{a.tipo_actividad}</td>
                    <td style={{ border: '1px solid #999', padding: 6 }}>{a.titulo}</td>
                    <td style={{ border: '1px solid #999', padding: 6 }}>{a.ubicacion_nota || ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

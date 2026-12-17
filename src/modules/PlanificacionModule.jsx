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

  const [viewMode, setViewMode] = useState('mensual'); // anual | mensual | semanal | diaria
  const [cursorDate, setCursorDate] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDayIso, setSelectedDayIso] = useState(todayIso);
  const [filtroEquipo, setFiltroEquipo] = useState('todos');
  const [filtroTipo, setFiltroTipo] = useState('todos');

  // Modal de actividad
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

  // Modal de Hoja de Sesión profesional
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

  // Modal previo a Exportar PDF (rango de fechas o una sola sesión)
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [pdfModo, setPdfModo] = useState('rango'); // rango | sesion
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

  function canEditDate(isoDate) {
    if (!isoDate) return false;
    const parts = isoDate.split('-');
    if (parts.length !== 3) return false;
    return Number(parts[0]) === year && Number(parts[1]) - 1 === month;
  }

  function handlePrev() {
    if (viewMode === 'anual') {
      setCursorDate(new Date(year - 1, month, 1));
    } else if (viewMode === 'semanal') {
      const next = new Date(cursorDate);
      next.setDate(next.getDate() - 7);
      setCursorDate(next);
    } else if (viewMode === 'diaria') {
      const next = new Date(selectedDayIso + 'T12:00:00');
      next.setDate(next.getDate() - 1);
      const iso = toIsoDate(next);
      setSelectedDayIso(iso);
      setCursorDate(new Date(next.getFullYear(), next.getMonth(), 1));
    } else {
      setCursorDate(new Date(year, month - 1, 1));
    }
  }

  function handleNext() {
    if (viewMode === 'anual') {
      setCursorDate(new Date(year + 1, month, 1));
    } else if (viewMode === 'semanal') {
      const next = new Date(cursorDate);
      next.setDate(next.getDate() + 7);
      setCursorDate(next);
    } else if (viewMode === 'diaria') {
      const next = new Date(selectedDayIso + 'T12:00:00');
      next.setDate(next.getDate() + 1);
      const iso = toIsoDate(next);
      setSelectedDayIso(iso);
      setCursorDate(new Date(next.getFullYear(), next.getMonth(), 1));
    } else {
      setCursorDate(new Date(year, month + 1, 1));
    }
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
      return {
        ...prev,
        [field]: exists ? arr.filter((x) => x !== value) : [...arr, value],
      };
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
    const payload = {
      ...sesionForm,
      titulo: sesionForm.titulo.trim() || `Sesión ${sesionForm.fecha}`,
    };
    await onSaveSesion?.(payload);
    setSesionModalOpen(false);
  }

  function abrirModalExportarPdf() {
    const firstDayMonth = `${year}-${pad2(month + 1)}-01`;
    const lastDayMonth = `${year}-${pad2(month + 1)}-${pad2(new Date(year, month + 1, 0).getDate())}`;
    setPdfDesde(firstDayMonth);
    setPdfHasta(lastDayMonth);
    setPdfSesionId(sesiones[0]?.id || '');
    setPdfModo(sesiones.length > 0 && pdfModo === 'sesion' ? 'sesion' : 'rango');
    setPdfModalOpen(true);
  }

  function ejecutarImpresionPdf(e) {
    e.preventDefault();
    if (pdfModo === 'sesion') {
      const ses = sesiones.find((s) => String(s.id) === String(pdfSesionId)) || sesiones[0] || null;
      setPdfConfirmado({
        modo: 'sesion',
        sesion: ses,
        actividades: [],
      });
    } else {
      const enRango = actividadesFiltradas.filter((a) => {
        if (!a.fecha) return false;
        if (pdfDesde && a.fecha < pdfDesde) return false;
        if (pdfHasta && a.fecha > pdfHasta) return false;
        return true;
      });
      setPdfConfirmado({
        modo: 'rango',
        desde: pdfDesde,
        hasta: pdfHasta,
        actividades: enRango,
        sesion: null,
      });
    }
    setPdfModalOpen(false);
    setTimeout(() => {
      window.print();
    }, 120);
  }
}

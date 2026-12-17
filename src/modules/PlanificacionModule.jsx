import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Printer,
  Dumbbell,
  Trophy,
  Plane,
  Stethoscope,
  Video,
  Flame,
  Utensils,
  Calendar as CalendarIcon,
  Lock,
  Edit3,
  Trash2,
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
      return <Dumbbell {...props} />;
    case 'partido':
      return <Trophy {...props} />;
    case 'viaje':
      return <Plane {...props} />;
    case 'medico':
      return <Stethoscope {...props} />;
    case 'video':
      return <Video {...props} />;
    case 'concentracion':
      return <Flame {...props} />;
    case 'comida':
      return <Utensils {...props} />;
    default:
      return <CalendarIcon {...props} />;
  }
}

function getMondayOfWeek(dateObj) {
  const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  const day = d.getDay(); // 0 dom .. 6 sab
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

export default function PlanificacionModule({
  equipos = [],
  actividades = [],
  onSaveActividad,
  onDeleteActividad,
  onOpenSesionEditor,
}) {
  const today = useMemo(() => new Date(), []);
  const todayIso = toIsoDate(today);

  const [viewMode, setViewMode] = useState('mensual'); // anual | mensual | semanal | diaria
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
    const startOffset = (firstOfMonth.getDay() + 6) % 7; // 0 = Lun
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
    const y = Number(parts[0]);
    const m = Number(parts[1]) - 1;
    return y === year && m === month;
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

  async function handleSubmit(e) {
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Barra superior de Planificación */}
      <div
        className="tgr-card no-print"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 18 }}>Planificación</h1>
          <p style={{ margin: 0, fontSize: 12, color: '#38574F' }}>
            Solo días dentro del mes activo son editables · Hoy: {todayIso}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {[
            ['anual', 'Anual'],
            ['mensual', 'Mensual'],
            ['semanal', 'Semanal'],
            ['diaria', 'Diaria'],
          ].map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              className={`tgr-btn ${viewMode === id ? 'tgr-btn-primary' : ''}`}
              onClick={() => setViewMode(id)}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Navegación de periodo, filtros y acciones */}
      <div
        className="tgr-card no-print"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button type="button" className="tgr-btn" onClick={handlePrev} aria-label="Anterior">
            <ChevronLeft size={16} />
          </button>
          <strong style={{ minWidth: 170, textAlign: 'center', fontSize: 15 }}>{headerTitle}</strong>
          <button type="button" className="tgr-btn" onClick={handleNext} aria-label="Siguiente">
            <ChevronRight size={16} />
          </button>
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
          <select
            value={filtroEquipo}
            onChange={(e) => setFiltroEquipo(e.target.value)}
            style={{ padding: '7px 10px', borderRadius: 8 }}
          >
            <option value="todos">Todos los equipos</option>
            {equipos.map((eq) => (
              <option key={eq.id} value={eq.id}>
                {eq.nombre || 'Equipo sin nombre'}
              </option>
            ))}
          </select>

          <select
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
            style={{ padding: '7px 10px', borderRadius: 8 }}
          >
            <option value="todos">Todos los tipos</option>
            {TIPOS_ACTIVIDAD.map(([val, lbl]) => (
              <option key={val} value={val}>
                {lbl}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="tgr-btn tgr-btn-primary"
            disabled={!canEditDate(selectedDayIso)}
            onClick={() => openCreateForDay(selectedDayIso, canEditDate(selectedDayIso))}
          >
            <Plus size={15} /> Nueva actividad
          </button>

          <button
            type="button"
            className="tgr-btn tgr-btn-soft"
            onClick={() =>
              onOpenSesionEditor?.({
                fecha: selectedDayIso,
                equipo_id: filtroEquipo !== 'todos' ? filtroEquipo : '',
                titulo: `Sesión ${selectedDayIso}`,
              })
            }
          >
            Crear sesión
          </button>

          <button type="button" className="tgr-btn" onClick={() => window.print()}>
            <Printer size={15} /> Exportar PDF
          </button>
        </div>
      </div>

      {/* VISTA ANUAL */}
      {viewMode === 'anual' && (
        <div
          className="tgr-card no-print"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
            gap: 10,
          }}
        >
          {annualSummary.map((m) => (
            <div
              key={m.monthIndex}
              onClick={() => {
                setCursorDate(new Date(year, m.monthIndex, 1));
                setViewMode('mensual');
              }}
              style={{
                padding: 12,
                borderRadius: 10,
                border: '1px solid #8FA8A0',
                background: '#F5F7F6',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{m.nombreMes}</strong>
                <span style={{ fontWeight: 700, color: '#2C5E53' }}>{m.total} act.</span>
              </div>
              <div style={{ fontSize: 12, color: '#38574F' }}>
                Entrenos: {m.entrenamientos} · Partidos: {m.partidos} · Viajes: {m.viajes}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VISTA MENSUAL (cuadros fijos del mismo tamaño, texto cortado con hover completo, solo días del mes editables) */}
      {viewMode === 'mensual' && (
        <div className="tgr-card no-print" style={{ overflowX: 'auto' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, minmax(115px, 1fr))',
              gap: 6,
              marginBottom: 6,
            }}
          >
            {DIAS_SEMANA_CORTOS.map((d) => (
              <div
                key={d}
                style={{
                  textAlign: 'center',
                  fontWeight: 700,
                  fontSize: 12,
                  padding: '6px 4px',
                  background: '#DCE4E0',
                  borderRadius: 6,
                }}
              >
                {d}
              </div>
            ))}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, minmax(115px, 1fr))',
              gap: 6,
            }}
          >
            {monthCells.map((cell) => {
              const editable = cell.inCurrentMonth;
              const isSelected = cell.iso === selectedDayIso;
              return (
                <div
                  key={cell.iso}
                  onClick={() => {
                    if (!editable) return;
                    setSelectedDayIso(cell.iso);
                  }}
                  onDoubleClick={() => {
                    if (!editable) return;
                    openCreateForDay(cell.iso, true);
                  }}
                  title={
                    editable
                      ? `${cell.iso} (${cell.items.length} actividad(es)) — Doble clic para agregar`
                      : `${cell.iso} — Día fuera del mes activo (no editable)`
                  }
                  style={{
                    height: 112,
                    minHeight: 112,
                    maxHeight: 112,
                    overflow: 'hidden',
                    borderRadius: 8,
                    padding: 6,
                    border: cell.isToday
                      ? '2px solid #2C5E53'
                      : isSelected
                      ? '2px solid #5D8E82'
                      : '1px solid #8FA8A0',
                    background: !editable
                      ? 'repeating-linear-gradient(45deg, #E9EEEC, #E9EEEC 6px, #DCE4E0 6px, #DCE4E0 12px)'
                      : cell.isToday
                      ? '#E5F2EE'
                      : '#FFFFFF',
                    opacity: editable ? 1 : 0.68,
                    cursor: editable ? 'pointer' : 'not-allowed',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 3,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: 12,
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    <span>{cell.dayNum}</span>
                    {!editable && <Lock size={11} />}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden' }}>
                    {cell.items.map((act) => {
                      const fullText = `${act.hora_inicio ? act.hora_inicio.slice(0, 5) + ' ' : ''}${act.titulo || 'Actividad'}${
                        act.ubicacion_nota ? ' · ' + act.ubicacion_nota : ''
                      }`;
                      return (
                        <div
                          key={act.id}
                          title={fullText}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!editable) return;
                            setSelectedDayIso(cell.iso);
                            openEditActividad(act);
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '2px 5px',
                            borderRadius: 5,
                            background: '#D8ECE6',
                            border: '1px solid #2C5E53',
                            fontSize: 11,
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          <ActividadIcon tipo={act.tipo_actividad} />
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {fullText}
                          </span>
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

      {/* VISTA SEMANAL (muestra claramente el nombre del día de la semana y la fecha) */}
      {viewMode === 'semanal' && (
        <div
          className="tgr-card no-print"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))',
            gap: 10,
          }}
        >
          {weekDays.map((wd) => {
            const editable = canEditDate(wd.iso);
            return (
              <div
                key={wd.iso}
                style={{
                  borderRadius: 10,
                  padding: 10,
                  border: wd.isToday ? '2px solid #2C5E53' : '1px solid #8FA8A0',
                  background: editable ? '#F5F7F6' : '#E9EEEC',
                  minHeight: 160,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #8FA8A0', paddingBottom: 4 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{wd.dayName}</div>
                    <div style={{ fontSize: 11, color: '#38574F' }}>{wd.iso}</div>
                  </div>
                  {editable ? (
                    <button
                      type="button"
                      className="tgr-btn"
                      style={{ padding: '3px 7px', fontSize: 11 }}
                      onClick={() => openCreateForDay(wd.iso, true)}
                    >
                      +
                    </button>
                  ) : (
                    <Lock size={13} />
                  )}
                </div>

                {wd.items.length === 0 ? (
                  <div style={{ fontSize: 11, color: '#38574F' }}>Sin actividades</div>
                ) : (
                  wd.items.map((act) => {
                    const fullText = `${act.hora_inicio ? act.hora_inicio.slice(0, 5) + ' ' : ''}${act.titulo || 'Actividad'}`;
                    return (
                      <div
                        key={act.id}
                        title={fullText}
                        onClick={() => editable && openEditActividad(act)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 5,
                          padding: '5px 7px',
                          borderRadius: 6,
                          background: '#FFFFFF',
                          border: '1px solid #8FA8A0',
                          fontSize: 12,
                          cursor: editable ? 'pointer' : 'default',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        <ActividadIcon tipo={act.tipo_actividad} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {fullText}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* VISTA DIARIA */}
      {viewMode === 'diaria' && (
        <div className="tgr-card no-print" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: 16 }}>Actividades del {selectedDayIso}</h2>
            {canEditDate(selectedDayIso) && (
              <button type="button" className="tgr-btn tgr-btn-primary" onClick={() => openCreateForDay(selectedDayIso, true)}>
                <Plus size={14} /> Agregar
              </button>
            )}
          </div>

          {currentDayActivities.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13, color: '#38574F' }}>No hay actividades registradas en esta fecha.</p>
          ) : (
            currentDayActivities.map((act) => {
              const editable = canEditDate(act.fecha);
              return (
                <div
                  key={act.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    padding: 10,
                    borderRadius: 8,
                    background: '#F5F7F6',
                    border: '1px solid #8FA8A0',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <ActividadIcon tipo={act.tipo_actividad} />
                    <div>
                      <strong>
                        {act.hora_inicio ? act.hora_inicio.slice(0, 5) : '--:--'}
                        {act.hora_fin ? ` - ${act.hora_fin.slice(0, 5)}` : ''} · {act.titulo}
                      </strong>
                      {act.ubicacion_nota && <div style={{ fontSize: 12, color: '#38574F' }}>{act.ubicacion_nota}</div>}
                    </div>
                  </div>
                  {editable && (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="tgr-btn" onClick={() => openEditActividad(act)}>
                        <Edit3 size={14} />
                      </button>
                      <button type="button" className="tgr-btn tgr-btn-danger" onClick={() => onDeleteActividad?.(act.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* MODAL CREAR / EDITAR ACTIVIDAD */}
      {modalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(19, 34, 31, 0.5)',
            display: 'grid',
            placeItems: 'center',
            padding: 16,
            zIndex: 70,
          }}
        >
          <form
            onSubmit={handleSubmit}
            style={{
              width: '100%',
              maxWidth: 460,
              background: '#FFFFFF',
              borderRadius: 12,
              padding: 18,
              border: '1px solid #2C5E53',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <h3 style={{ margin: 0 }}>{editingId ? 'Editar actividad' : 'Nueva actividad'}</h3>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Fecha (dentro del mes activo)
              <input
                type="date"
                value={formState.fecha}
                onChange={(e) => {
                  if (canEditDate(e.target.value)) {
                    setFormState({ ...formState, fecha: e.target.value });
                  }
                }}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
              />
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Hora inicio
                <input
                  type="time"
                  value={formState.hora_inicio}
                  onChange={(e) => setFormState({ ...formState, hora_inicio: e.target.value })}
                  style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
                />
              </label>
              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Hora fin
                <input
                  type="time"
                  value={formState.hora_fin}
                  onChange={(e) => setFormState({ ...formState, hora_fin: e.target.value })}
                  style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
                />
              </label>
            </div>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Tipo de actividad
              <select
                value={formState.tipo_actividad}
                onChange={(e) => setFormState({ ...formState, tipo_actividad: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
              >
                {TIPOS_ACTIVIDAD.map(([val, lbl]) => (
                  <option key={val} value={val}>
                    {lbl}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Equipo (opcional)
              <select
                value={formState.equipo_id}
                onChange={(e) => setFormState({ ...formState, equipo_id: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
              >
                <option value="">Sin equipo</option>
                {equipos.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.nombre || 'Equipo sin nombre'}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Título
              <input
                type="text"
                placeholder="Ej. Microciclo Sub-20 / Entrenamiento táctico"
                value={formState.titulo}
                onChange={(e) => setFormState({ ...formState, titulo: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
              />
            </label>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Ubicación o nota (opcional)
              <input
                type="text"
                placeholder="Ej. Cancha / Nota"
                value={formState.ubicacion_nota}
                onChange={(e) => setFormState({ ...formState, ubicacion_nota: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
              />
            </label>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 6 }}>
              {editingId ? (
                <button
                  type="button"
                  className="tgr-btn tgr-btn-danger"
                  onClick={async () => {
                    await onDeleteActividad?.(editingId);
                    setModalOpen(false);
                  }}
                >
                  Eliminar
                </button>
              ) : (
                <span />
              )}
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="tgr-btn" onClick={() => setModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className="tgr-btn tgr-btn-primary">
                  Guardar
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* HOJA PARA EXPORTAR / IMPRIMIR EN TAMAÑO CARTA */}
      <div className="pdf-report-sheet">
        <div style={{ borderBottom: '2px solid #13221F', paddingBottom: 8, marginBottom: 12 }}>
          <h2 style={{ margin: 0, fontSize: 16 }}>TacticalGR — Planificación ({headerTitle})</h2>
          <div style={{ fontSize: 11 }}>
            Total actividades filtradas: {actividadesFiltradas.length}
          </div>
        </div>

        {actividadesFiltradas.length === 0 ? (
          <div className="pdf-activity-row">No hay actividades registradas en este filtro.</div>
        ) : (
          actividadesFiltradas.map((act) => (
            <div key={act.id} className="pdf-activity-row">
              <strong>
                {act.fecha} · {act.hora_inicio ? act.hora_inicio.slice(0, 5) : '--:--'}
                {act.hora_fin ? `-${act.hora_fin.slice(0, 5)}` : ''} · [{act.tipo_actividad}] {act.titulo}
              </strong>
              {act.ubicacion_nota && <div style={{ fontSize: 10 }}>{act.ubicacion_nota}</div>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

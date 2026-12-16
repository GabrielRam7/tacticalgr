import React, { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, Plus, Clock, Printer, Edit3, Trash2, ChevronLeft, ChevronRight, ClipboardList } from 'lucide-react';
import { ACTIVIDADES_PREDETERMINADAS, getActivityGroup, getActivityLabel, getMonthGrid, getWeekDates, toIsoDate } from '../lib/planningData';

const MESES_ES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DIAS_SEMANA = ['LUN','MAR','MIÉ','JUE','VIE','SÁB','DOM'];

export default function PlanificacionModule({ equipos = [], actividades = [], sesiones = [], onSaveActividad, onDeleteActividad, onOpenSesionEditor }) {
  const today = new Date();
  const todayIso = toIsoDate(today);
  const [viewMode, setViewMode] = useState('mensual');
  const [cursorDate, setCursorDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedIso, setSelectedIso] = useState(todayIso);
  const [filtroEquipo, setFiltroEquipo] = useState('todos');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ fecha: todayIso, hora_inicio: '09:00', hora_fin: '10:30', tipo_actividad: 'entrenamiento_campo', equipo_id: '', titulo: '', ubicacion_nota: '' });
  const [pdfDesde, setPdfDesde] = useState(todayIso);
  const [pdfHasta, setPdfHasta] = useState(todayIso);

  const year = cursorDate.getFullYear();
  const monthIndex = cursorDate.getMonth();

  const filteredActividades = useMemo(() => actividades.filter((a) => filtroEquipo === 'todos' || a.equipo_id === filtroEquipo), [actividades, filtroEquipo]);
  const filteredSesiones = useMemo(() => sesiones.filter((s) => filtroEquipo === 'todos' || s.equipo_id === filtroEquipo), [sesiones, filtroEquipo]);
  const gridCells = useMemo(() => getMonthGrid(year, monthIndex), [year, monthIndex]);
  const weekDays = useMemo(() => getWeekDates(selectedIso), [selectedIso]);
  const actividadesDelDia = useMemo(() => filteredActividades.filter((a) => a.fecha === selectedIso), [filteredActividades, selectedIso]);
  const sesionesDelDia = useMemo(() => filteredSesiones.filter((s) => s.fecha === selectedIso), [filteredSesiones, selectedIso]);

  const resumenPorMes = useMemo(() => MESES_ES.map((nombreMes, idx) => {
    const prefix = `${year}-${String(idx + 1).padStart(2, '0')}`;
    const actsMes = filteredActividades.filter((a) => a.fecha?.startsWith(prefix));
    const sesMes = filteredSesiones.filter((s) => s.fecha?.startsWith(prefix));
    const partidos = actsMes.filter((a) => getActivityGroup(a.tipo_actividad) === 'partido').length;
    const campo = actsMes.filter((a) => getActivityGroup(a.tipo_actividad) === 'campo').length + sesMes.length;
    const gimnasio = actsMes.filter((a) => getActivityGroup(a.tipo_actividad) === 'gimnasio').length;
    const video = actsMes.filter((a) => getActivityGroup(a.tipo_actividad) === 'video').length;
    return { mesIndex: idx, nombreMes, partidos, campo, gimnasio, video, totalEventos: actsMes.length + sesMes.length };
  }), [year, filteredActividades, filteredSesiones]);

  const actividadesPdf = useMemo(() => filteredActividades
    .filter((a) => a.fecha >= pdfDesde && a.fecha <= pdfHasta)
    .sort((a, b) => `${a.fecha} ${a.hora_inicio || ''}`.localeCompare(`${b.fecha} ${b.hora_inicio || ''}`)), [filteredActividades, pdfDesde, pdfHasta]);

  function openNewActividad(fechaIso) {
    setEditingId(null);
    setForm({ fecha: fechaIso || selectedIso, hora_inicio: '09:00', hora_fin: '10:30', tipo_actividad: 'entrenamiento_campo', equipo_id: filtroEquipo !== 'todos' ? filtroEquipo : '', titulo: '', ubicacion_nota: '' });
    setModalOpen(true);
  }

  function openEditActividad(act) {
    setEditingId(act.id);
    setForm({ fecha: act.fecha || selectedIso, hora_inicio: act.hora_inicio || '', hora_fin: act.hora_fin || '', tipo_actividad: act.tipo_actividad || 'otra', equipo_id: act.equipo_id || '', titulo: act.titulo || '', ubicacion_nota: act.ubicacion_nota || '' });
    setModalOpen(true);
  }

  async function handleSubmitActividad(e) {
    e.preventDefault();
    await onSaveActividad?.({
      id: editingId || undefined,
      fecha: form.fecha,
      hora_inicio: form.hora_inicio || null,
      hora_fin: form.hora_fin || null,
      tipo_actividad: form.tipo_actividad,
      equipo_id: form.equipo_id || null,
      titulo: form.titulo.trim() || getActivityLabel(form.tipo_actividad),
      ubicacion_nota: form.ubicacion_nota.trim() || null,
    });
    setModalOpen(false);
  }

  const findEquipo = (id) => equipos.find((eq) => eq.id === id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="tgr-card no-print" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <CalendarIcon size={20} color="#2C5E53" />
          <div>
            <h1 style={{ margin: 0, fontSize: 18 }}>Planificación — {MESES_ES[monthIndex]} {year}</h1>
            <p style={{ margin: 0, fontSize: 12, color: '#5D8E82' }}>Mensual, Resumen por Mes, Semanal, Diario y PDF Carta</p>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {[['mensual','Mensual'],['resumen_meses','Resumen Mes a Mes'],['semanal','Semanal'],['diario','Diario']].map(([mode, lbl]) => (
            <button key={mode} type="button" className={`tgr-btn ${viewMode === mode ? 'tgr-btn-primary' : ''}`} onClick={() => setViewMode(mode)}>{lbl}</button>
          ))}
        </div>
      </div>

      <div className="tgr-card no-print" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <button type="button" className="tgr-btn" onClick={() => setCursorDate(new Date(year, monthIndex - 1, 1))}><ChevronLeft size={16} /></button>
          <button type="button" className="tgr-btn tgr-btn-soft" onClick={() => { const n = new Date(); setCursorDate(new Date(n.getFullYear(), n.getMonth(), 1)); setSelectedIso(toIsoDate(n)); }}>Hoy ({todayIso})</button>
          <button type="button" className="tgr-btn" onClick={() => setCursorDate(new Date(year, monthIndex + 1, 1))}><ChevronRight size={16} /></button>
          <select value={filtroEquipo} onChange={(e) => setFiltroEquipo(e.target.value)} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #DCE4E0', background: '#FFFFFF' }}>
            <option value="todos">Todos los equipos</option>
            {equipos.map((eq) => <option key={eq.id} value={eq.id}>{eq.nombre || 'Equipo sin nombre'}</option>)}
          </select>
          <button type="button" className="tgr-btn tgr-btn-primary" onClick={() => openNewActividad(selectedIso)}><Clock size={15} /> Nueva actividad</button>
          <button type="button" className="tgr-btn tgr-btn-soft" onClick={() => onOpenSesionEditor?.({ fecha: selectedIso, equipo_id: filtroEquipo !== 'todos' ? filtroEquipo : null })}><Plus size={15} /> Nueva sesión</button>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 12, fontWeight: 600 }}>PDF Carta:</span>
          <input type="date" value={pdfDesde} onChange={(e) => setPdfDesde(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #DCE4E0' }} />
          <input type="date" value={pdfHasta} onChange={(e) => setPdfHasta(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #DCE4E0' }} />
          <button type="button" className="tgr-btn" onClick={() => window.print()}><Printer size={15} /> Exportar PDF</button>
        </div>
      </div>

      {viewMode === 'mensual' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="tgr-card no-print">
            <div className="cal-weekdays">{DIAS_SEMANA.map((d) => <div key={d}>{d}</div>)}</div>
            <div className="cal-grid">
              {gridCells.map((cell) => {
                const isToday = cell.iso === todayIso;
                const dayActs = filteredActividades.filter((a) => a.fecha === cell.iso);
                const daySes = filteredSesiones.filter((s) => s.fecha === cell.iso);
                return (
                  <div key={cell.iso} onClick={() => setSelectedIso(cell.iso)} className={`cal-cell ${!cell.inMonth ? 'is-outside' : ''} ${isToday ? 'is-today' : ''}`}>
                    <div className="cal-cell-top">
                      <span className="cal-day-num">{cell.date.getDate()}</span>
                      <div className="cal-actions" onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="cal-icon-btn" title="Cronograma" onClick={() => openNewActividad(cell.iso)}><Clock size={12} /></button>
                        <button type="button" className="cal-icon-btn is-plus" title="Sesión" onClick={() => onOpenSesionEditor?.({ fecha: cell.iso, equipo_id: filtroEquipo !== 'todos' ? filtroEquipo : null })}><Plus size={12} /></button>
                      </div>
                    </div>
                    {daySes.map((ses) => <div key={ses.id} className="cal-mini-item is-sesion" onClick={(e) => { e.stopPropagation(); onOpenSesionEditor?.(ses); }}>Sesión: {ses.titulo || 'Entrenamiento'}</div>)}
                    {dayActs.slice(0, 3).map((act) => <div key={act.id} className="cal-mini-item" onClick={(e) => { e.stopPropagation(); openEditActividad(act); }}>{act.hora_inicio ? `${act.hora_inicio.slice(0, 5)} ` : ''}{act.titulo || getActivityLabel(act.tipo_actividad)}</div>)}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="tgr-card no-print">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 12 }}>
              <h2 style={{ margin: 0, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}><ClipboardList size={18} color="#2C5E53" /> Cronograma del día: {selectedIso}</h2>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="tgr-btn tgr-btn-primary" onClick={() => openNewActividad(selectedIso)}>+ Añadir actividad</button>
                <button type="button" className="tgr-btn tgr-btn-soft" onClick={() => onOpenSesionEditor?.({ fecha: selectedIso, equipo_id: filtroEquipo !== 'todos' ? filtroEquipo : null })}>+ Crear sesión de entrenamiento</button>
              </div>
            </div>
            {sesionesDelDia.map((ses) => (
              <div key={ses.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 10, background: '#A5CEC2', marginBottom: 8 }}>
                <div><strong>SESIÓN:</strong> {ses.titulo || 'Entrenamiento'}</div>
                <button type="button" className="tgr-btn" onClick={() => onOpenSesionEditor?.(ses)}><Edit3 size={14} /> Abrir hoja</button>
              </div>
            ))}
            {actividadesDelDia.length === 0 && sesionesDelDia.length === 0 ? (
              <p style={{ margin: 0, color: '#5D8E82', fontSize: 13 }}>Sin actividades en el cronograma para {selectedIso}.</p>
            ) : actividadesDelDia.map((act) => {
              const eq = findEquipo(act.equipo_id);
              return (
                <div key={act.id} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, background: '#F5F7F6', border: '1px solid #DCE4E0', marginBottom: 8 }}>
                  <div>
                    <strong style={{ color: '#2C5E53', marginRight: 8 }}>{act.hora_inicio ? act.hora_inicio.slice(0, 5) : '--:--'}{act.hora_fin ? ` - ${act.hora_fin.slice(0, 5)}` : ''}</strong>
                    <strong style={{ marginRight: 8 }}>{act.titulo || getActivityLabel(act.tipo_actividad)}</strong>
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 999, background: '#DCE4E0' }}>{getActivityLabel(act.tipo_actividad)}</span>
                    {eq && <span style={{ fontSize: 12, marginLeft: 8, color: '#2C5E53', fontWeight: 600 }}>[{eq.nombre || 'Equipo'}]</span>}
                    {act.ubicacion_nota && <div style={{ fontSize: 12, marginTop: 4 }}>{act.ubicacion_nota}</div>}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="tgr-btn" onClick={() => openEditActividad(act)}><Edit3 size={14} /> Editar</button>
                    <button type="button" className="tgr-btn tgr-btn-danger" onClick={() => onDeleteActividad?.(act.id)}><Trash2 size={14} /> Eliminar</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {viewMode === 'resumen_meses' && (
        <div className="tgr-card no-print">
          <h2 style={{ marginTop: 0, fontSize: 16 }}>Resumen Planificado Mes a Mes — {year}</h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #DCE4E0', textAlign: 'left' }}>
                  <th style={{ padding: 10 }}>Mes</th><th style={{ padding: 10 }}>Partidos</th><th style={{ padding: 10 }}>Campo</th><th style={{ padding: 10 }}>Gimnasio</th><th style={{ padding: 10 }}>Video</th><th style={{ padding: 10 }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {resumenPorMes.map((m) => (
                  <tr key={m.nombreMes} style={{ borderBottom: '1px solid #DCE4E0', cursor: 'pointer' }} onClick={() => { setCursorDate(new Date(year, m.mesIndex, 1)); setViewMode('mensual'); }}>
                    <td style={{ padding: 10, fontWeight: 700 }}>{m.nombreMes}</td><td style={{ padding: 10 }}>{m.partidos}</td><td style={{ padding: 10 }}>{m.campo}</td><td style={{ padding: 10 }}>{m.gimnasio}</td><td style={{ padding: 10 }}>{m.video}</td><td style={{ padding: 10, fontWeight: 700, color: '#2C5E53' }}>{m.totalEventos}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {viewMode === 'semanal' && (
        <div className="tgr-card no-print">
          <h2 style={{ marginTop: 0, fontSize: 16 }}>Semana ({weekDays[0]?.iso} a {weekDays[6]?.iso})</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
            {weekDays.map((wd) => (
              <div key={wd.iso} style={{ border: wd.iso === todayIso ? '2px solid #2C5E53' : '1px solid #DCE4E0', borderRadius: 10, padding: 10, background: '#F5F7F6' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <strong style={{ fontSize: 13 }}>{wd.iso}</strong>
                  <button type="button" className="cal-icon-btn" onClick={() => openNewActividad(wd.iso)}>+</button>
                </div>
                {filteredSesiones.filter((s) => s.fecha === wd.iso).map((s) => <div key={s.id} className="cal-mini-item is-sesion" style={{ display: 'block', marginBottom: 6 }} onClick={() => onOpenSesionEditor?.(s)}>Sesión: {s.titulo || 'Entrenamiento'}</div>)}
                {filteredActividades.filter((a) => a.fecha === wd.iso).map((act) => <div key={act.id} className="cal-mini-item" style={{ display: 'block', background: '#FFFFFF', marginBottom: 6 }} onClick={() => openEditActividad(act)}>{act.hora_inicio ? `${act.hora_inicio.slice(0, 5)} ` : ''}{act.titulo || getActivityLabel(act.tipo_actividad)}</div>)}
              </div>
            ))}
          </div>
        </div>
      )}

      {viewMode === 'diario' && (
        <div className="tgr-card no-print">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h2 style={{ margin: 0, fontSize: 16 }}>Agenda Diaria</h2>
              <input type="date" value={selectedIso} onChange={(e) => setSelectedIso(e.target.value)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #DCE4E0' }} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="tgr-btn tgr-btn-primary" onClick={() => openNewActividad(selectedIso)}>+ Nueva actividad</button>
              <button type="button" className="tgr-btn tgr-btn-soft" onClick={() => onOpenSesionEditor?.({ fecha: selectedIso, equipo_id: filtroEquipo !== 'todos' ? filtroEquipo : null })}>+ Crear sesión</button>
            </div>
          </div>
          {actividadesDelDia.length === 0 && sesionesDelDia.length === 0 ? <p style={{ color: '#5D8E82' }}>Sin eventos para este día.</p> : actividadesDelDia.map((act) => (
            <div key={act.id} style={{ padding: 10, borderRadius: 10, background: '#F5F7F6', border: '1px solid #DCE4E0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div><strong>{act.hora_inicio ? act.hora_inicio.slice(0, 5) : '--:--'}</strong> — {act.titulo || getActivityLabel(act.tipo_actividad)}</div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="tgr-btn" onClick={() => openEditActividad(act)}>Editar</button>
                <button type="button" className="tgr-btn tgr-btn-danger" onClick={() => onDeleteActividad?.(act.id)}>Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(24,38,35,0.45)', display: 'grid', placeItems: 'center', padding: 16, zIndex: 60 }}>
          <form onSubmit={handleSubmitActividad} style={{ width: '100%', maxWidth: 460, background: '#FFFFFF', borderRadius: 14, padding: 20, border: '1px solid #DCE4E0', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ margin: 0 }}>{editingId ? 'Editar actividad' : 'Nueva actividad'}</h3>
            <label style={{ fontSize: 12, fontWeight: 600 }}>Fecha <input type="date" required value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0' }} /></label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <label style={{ fontSize: 12, fontWeight: 600 }}>Hora inicio <input type="time" value={form.hora_inicio} onChange={(e) => setForm({ ...form, hora_inicio: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0' }} /></label>
              <label style={{ fontSize: 12, fontWeight: 600 }}>Hora fin <input type="time" value={form.hora_fin} onChange={(e) => setForm({ ...form, hora_fin: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0' }} /></label>
            </div>
            <label style={{ fontSize: 12, fontWeight: 600 }}>Tipo de actividad
              <select value={form.tipo_actividad} onChange={(e) => setForm({ ...form, tipo_actividad: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0', background: '#FFFFFF' }}>
                {ACTIVIDADES_PREDETERMINADAS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
              </select>
            </label>
            <label style={{ fontSize: 12, fontWeight: 600 }}>Equipo
              <select value={form.equipo_id} onChange={(e) => setForm({ ...form, equipo_id: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0', background: '#FFFFFF' }}>
                <option value="">General / Sin equipo</option>
                {equipos.map((eq) => <option key={eq.id} value={eq.id}>{eq.nombre || 'Equipo sin nombre'}</option>)}
              </select>
            </label>
            <label style={{ fontSize: 12, fontWeight: 600 }}>Título <input type="text" value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0' }} /></label>
            <label style={{ fontSize: 12, fontWeight: 600 }}>Lugar o nota <textarea rows={2} value={form.ubicacion_nota} onChange={(e) => setForm({ ...form, ubicacion_nota: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0' }} /></label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
              <button type="button" className="tgr-btn" onClick={() => setModalOpen(false)}>Cancelar</button>
              <button type="submit" className="tgr-btn tgr-btn-primary">Guardar</button>
            </div>
          </form>
        </div>
      )}

      <div className="pdf-report-sheet">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #182623', paddingBottom: 8, marginBottom: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 16 }}>TacticalGR — Cronograma ({pdfDesde} al {pdfHasta})</h2>
            <div style={{ fontSize: 11 }}>{filtroEquipo === 'todos' ? 'Todos los equipos' : findEquipo(filtroEquipo)?.nombre || 'Equipo'}</div>
          </div>
          <div style={{ fontSize: 11 }}>Emitido: {todayIso}</div>
        </div>
        {actividadesPdf.map((act) => (
          <div key={act.id} className="pdf-activity-row">
            <div style={{ fontWeight: 700 }}>{act.fecha} | {act.hora_inicio ? act.hora_inicio.slice(0, 5) : '--:--'}{act.hora_fin ? ` - ${act.hora_fin.slice(0, 5)}` : ''} | {act.titulo || getActivityLabel(act.tipo_actividad)}</div>
            <div style={{ fontSize: 10 }}>Tipo: {getActivityLabel(act.tipo_actividad)}{act.ubicacion_nota ? ` · ${act.ubicacion_nota}` : ''}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

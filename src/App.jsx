import React, { useEffect, useState } from 'react';
import { Calendar, LayoutGrid, Shield, CheckSquare, Video, FileText } from 'lucide-react';
import { supabase } from './lib/supabase';
import PlanificacionModule from './modules/PlanificacionModule';
import './styles/tokens.css';
import './styles/tacticalgr.css';

const CACHE_KEY = 'tacticalgr_cache_v1';

const MODULOS = [
  { id: 'planificacion', label: 'Planificación', icon: Calendar },
  { id: 'pizarra', label: 'Pizarra', icon: LayoutGrid },
  { id: 'equipos', label: 'Equipos', icon: Shield },
  { id: 'tareas', label: 'Tareas', icon: CheckSquare },
  { id: 'videoanalisis', label: 'Videoanálisis IA', icon: Video },
  { id: 'reportes', label: 'Reportes', icon: FileText },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('planificacion');
  const [equipos, setEquipos] = useState([]);
  const [actividades, setActividades] = useState([]);
  const [sesiones, setSesiones] = useState([]);
  const [sesionDraft, setSesionDraft] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    let loadedEquipos = [];
    let loadedActs = [];
    let loadedSes = [];

    try {
      const saved = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (saved) {
        if (Array.isArray(saved.equipos)) { loadedEquipos = saved.equipos; setEquipos(saved.equipos); }
        if (Array.isArray(saved.actividades)) { loadedActs = saved.actividades; setActividades(saved.actividades); }
        if (Array.isArray(saved.sesiones)) { loadedSes = saved.sesiones; setSesiones(saved.sesiones); }
      }
    } catch {
      // Ignorar caché corrupta
    }

    if (!supabase) return;

    async function loadCloud() {
      const [eqRes, actRes, sesRes] = await Promise.all([
        supabase.from('equipos').select('*').order('creado_en', { ascending: false }),
        supabase.from('cronograma').select('*').order('fecha', { ascending: true }),
        supabase.from('sesiones').select('*').order('fecha', { ascending: true }),
      ]);

      const nextEquipos = !eqRes.error && eqRes.data ? eqRes.data : loadedEquipos;
      const nextActs = !actRes.error && actRes.data ? actRes.data : loadedActs;
      const nextSes = !sesRes.error && sesRes.data ? sesRes.data : loadedSes;

      setEquipos(nextEquipos);
      setActividades(nextActs);
      setSesiones(nextSes);

      localStorage.setItem(CACHE_KEY, JSON.stringify({ equipos: nextEquipos, actividades: nextActs, sesiones: nextSes }));
    }

    loadCloud();
  }, []);

  async function handleSaveActividad(payload) {
    const tempId = payload.id || `local-${Date.now()}`;
    const updatedLocal = payload.id
      ? actividades.map((a) => (a.id === payload.id ? { ...a, ...payload } : a))
      : [...actividades, { ...payload, id: tempId }];

    setActividades(updatedLocal);
    setStatusMsg('Guardado en caché local');

    if (!supabase) return;

    if (payload.id && !String(payload.id).startsWith('local-')) {
      const { error } = await supabase
        .from('cronograma')
        .update({
          fecha: payload.fecha,
          hora_inicio: payload.hora_inicio,
          hora_fin: payload.hora_fin,
          tipo_actividad: payload.tipo_actividad,
          equipo_id: payload.equipo_id,
          titulo: payload.titulo,
          ubicacion_nota: payload.ubicacion_nota,
          actualizado_en: new Date().toISOString(),
        })
        .eq('id', payload.id);
      setStatusMsg(error ? 'Guardado local (revisar conexión)' : 'Sincronizado en Supabase');
    } else {
      const insertData = { ...payload };
      delete insertData.id;
      const { data, error } = await supabase.from('cronograma').insert(insertData).select().single();
      if (!error && data) {
        setActividades((prev) => prev.map((a) => (a.id === tempId ? data : a)));
        setStatusMsg('Sincronizado en Supabase');
      } else {
        setStatusMsg('Guardado local (revisar conexión)');
      }
    }
  }

  async function handleDeleteActividad(id) {
    setActividades((prev) => prev.filter((a) => a.id !== id));
    if (!supabase || String(id).startsWith('local-')) return;
    await supabase.from('cronograma').delete().eq('id', id);
  }

  return (
    <div className="tgr-shell">
      <aside className="tgr-sidebar no-print">
        <div className="tgr-brand">
          <div className="tgr-brand-badge">GR</div>
          <span>TacticalGR</span>
        </div>

        {MODULOS.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.id}
              type="button"
              className={`tgr-nav-btn ${activeTab === m.id ? 'is-active' : ''}`}
              onClick={() => setActiveTab(m.id)}
            >
              <Icon size={17} />
              <span>{m.label}</span>
            </button>
          );
        })}

        {statusMsg && (
          <div style={{ marginTop: 'auto', padding: 10, borderRadius: 8, background: '#F5F7F6', border: '1px solid #DCE4E0', fontSize: 11, color: '#2C5E53' }}>
            {statusMsg}
          </div>
        )}
      </aside>

      <main className="tgr-main">
        {activeTab === 'planificacion' && (
          <PlanificacionModule
            equipos={equipos}
            actividades={actividades}
            sesiones={sesiones}
            onSaveActividad={handleSaveActividad}
            onDeleteActividad={handleDeleteActividad}
            onOpenSesionEditor={(draft) => setSesionDraft(draft || {})}
          />
        )}

        {activeTab !== 'planificacion' && (
          <div className="tgr-card no-print">
            <h2 style={{ marginTop: 0 }}>Módulo {MODULOS.find((m) => m.id === activeTab)?.label}</h2>
            <p style={{ color: '#5D8E82', fontSize: 14 }}>Listo para desarrollar sobre la base de TacticalGR.</p>
            <button type="button" className="tgr-btn tgr-btn-primary" onClick={() => setActiveTab('planificacion')}>
              Volver a Planificación
            </button>
          </div>
        )}

        {sesionDraft && (
          <div className="tgr-card no-print" style={{ marginTop: 14, background: '#A5CEC2', borderColor: '#2C5E53', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div style={{ fontSize: 13 }}>
              <strong>Hoja de Sesión</strong> — Fecha: <strong>{sesionDraft.fecha || 'Sin fecha'}</strong>
              {sesionDraft.titulo ? ` · ${sesionDraft.titulo}` : ''}
            </div>
            <button type="button" className="tgr-btn" onClick={() => setSesionDraft(null)}>Cerrar</button>
          </div>
        )}
      </main>

      <nav className="tgr-bottom-nav no-print" aria-label="Navegación móvil">
        {[MODULOS[0], MODULOS[1], MODULOS[2], MODULOS[3]].map((m) => {
          const Icon = m.icon;
          return (
            <button key={m.id} type="button" className={`tgr-bottom-btn ${activeTab === m.id ? 'is-active' : ''}`} onClick={() => setActiveTab(m.id)}>
              <Icon size={18} />
              <span>{m.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

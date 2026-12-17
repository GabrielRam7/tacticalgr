import React, { useEffect, useState } from 'react';
import { Calendar, LayoutGrid, Shield, CheckSquare, Video, FileText } from 'lucide-react';
import { supabase } from './lib/supabase';
import PlanificacionModule from './modules/PlanificacionModule';
import EquiposModule from './modules/EquiposModule';
import PizarraTareasModule from './modules/PizarraTareasModule';
import VideoReportesModule from './modules/VideoReportesModule';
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
  const [jugadores, setJugadores] = useState([]);
  const [pizarras, setPizarras] = useState([]);
  const [tareas, setTareas] = useState([]);
  const [principios, setPrincipios] = useState([]);
  const [actividades, setActividades] = useState([]);
  const [sesiones, setSesiones] = useState([]);
  const [videoAnalisis, setVideoAnalisis] = useState([]);
  const [sesionDraft, setSesionDraft] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    let loaded = {
      equipos: [],
      jugadores: [],
      pizarras: [],
      tareas: [],
      principios: [],
      actividades: [],
      sesiones: [],
      videoAnalisis: [],
    };
    try {
      const saved = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (saved) {
        loaded = { ...loaded, ...saved };
        setEquipos(loaded.equipos || []);
        setJugadores(loaded.jugadores || []);
        setPizarras(loaded.pizarras || []);
        setTareas(loaded.tareas || []);
        setPrincipios(loaded.principios || []);
        setActividades(loaded.actividades || []);
        setSesiones(loaded.sesiones || []);
        setVideoAnalisis(loaded.videoAnalisis || []);
      }
    } catch {
      // Ignorar caché corrupta
    }

    if (!supabase) return;

    async function loadCloud() {
      const [eqRes, jugRes, pizRes, tarRes, priRes, actRes, sesRes, vidRes] = await Promise.all([
        supabase.from('equipos').select('*').order('creado_en', { ascending: false }),
        supabase.from('jugadores').select('*').order('creado_en', { ascending: false }),
        supabase.from('pizarras').select('*').order('actualizado_en', { ascending: false }),
        supabase.from('tareas').select('*').order('creado_en', { ascending: false }),
        supabase.from('principios_tacticos').select('*').order('nombre', { ascending: true }),
        supabase.from('cronograma').select('*').order('fecha', { ascending: true }),
        supabase.from('sesiones').select('*').order('fecha', { ascending: true }),
        supabase.from('videoanalisis_ia').select('*').order('creado_en', { ascending: false }),
      ]);

      const next = {
        equipos: !eqRes.error && eqRes.data ? eqRes.data : loaded.equipos,
        jugadores: !jugRes.error && jugRes.data ? jugRes.data : loaded.jugadores,
        pizarras: !pizRes.error && pizRes.data ? pizRes.data : loaded.pizarras,
        tareas: !tarRes.error && tarRes.data ? tarRes.data : loaded.tareas,
        principios: !priRes.error && priRes.data ? priRes.data : loaded.principios,
        actividades: !actRes.error && actRes.data ? actRes.data : loaded.actividades,
        sesiones: !sesRes.error && sesRes.data ? sesRes.data : loaded.sesiones,
        videoAnalisis: !vidRes.error && vidRes.data ? vidRes.data : loaded.videoAnalisis,
      };

      setEquipos(next.equipos);
      setJugadores(next.jugadores);
      setPizarras(next.pizarras);
      setTareas(next.tareas);
      setPrincipios(next.principios);
      setActividades(next.actividades);
      setSesiones(next.sesiones);
      setVideoAnalisis(next.videoAnalisis);
      localStorage.setItem(CACHE_KEY, JSON.stringify(next));
    }

    loadCloud();
  }, []);

  async function handleSaveEquipo(payload) {
    const tempId = payload.id || `local-eq-${Date.now()}`;
    const updatedLocal = payload.id
      ? equipos.map((e) => (e.id === payload.id ? { ...e, ...payload } : e))
      : [{ ...payload, id: tempId }, ...equipos];
    setEquipos(updatedLocal);
    setStatusMsg('Equipo guardado en caché local');
    if (!supabase) return;
    if (payload.id && !String(payload.id).startsWith('local-')) {
      const { error } = await supabase
        .from('equipos')
        .update({
          escudo_url: payload.escudo_url,
          nombre: payload.nombre,
          categoria: payload.categoria,
          competicion: payload.competicion,
          color_equipo: payload.color_equipo,
          actualizado_en: new Date().toISOString(),
        })
        .eq('id', payload.id);
      setStatusMsg(error ? 'Guardado local' : 'Equipo sincronizado en Supabase');
    } else {
      const insertData = { ...payload };
      delete insertData.id;
      const { data, error } = await supabase.from('equipos').insert(insertData).select().single();
      if (!error && data) {
        setEquipos((p) => p.map((e) => (e.id === tempId ? data : e)));
        setStatusMsg('Equipo sincronizado en Supabase');
      }
    }
  }

  async function handleDeleteEquipo(id) {
    setEquipos((p) => p.filter((e) => e.id !== id));
    setJugadores((p) => p.map((j) => (j.equipo_id === id ? { ...j, equipo_id: null } : j)));
    if (!supabase || String(id).startsWith('local-')) return;
    await supabase.from('equipos').delete().eq('id', id);
  }

  async function handleSaveJugador(payload) {
    const normalized = { ...payload, nombre: (payload.nombre || '').toUpperCase().trim() };
    const tempId = normalized.id || `local-jug-${Date.now()}`;
    const updatedLocal = normalized.id
      ? jugadores.map((j) => (j.id === normalized.id ? { ...j, ...normalized } : j))
      : [{ ...normalized, id: tempId }, ...jugadores];
    setJugadores(updatedLocal);
    setStatusMsg('Jugador guardado en caché local');
    if (!supabase) return;
    if (normalized.id && !String(normalized.id).startsWith('local-')) {
      const { error } = await supabase
        .from('jugadores')
        .update({
          nombre: normalized.nombre,
          foto_url: normalized.foto_url,
          posicion: normalized.posicion,
          dorsal: normalized.dorsal,
          equipo_id: normalized.equipo_id,
          actualizado_en: new Date().toISOString(),
        })
        .eq('id', normalized.id);
      setStatusMsg(error ? 'Guardado local' : 'Jugador sincronizado en Supabase');
    } else {
      const insertData = { ...normalized };
      delete insertData.id;
      const { data, error } = await supabase.from('jugadores').insert(insertData).select().single();
      if (!error && data) {
        setJugadores((p) => p.map((j) => (j.id === tempId ? data : j)));
        setStatusMsg('Jugador sincronizado en Supabase');
      }
    }
  }

  async function handleDeleteJugador(id) {
    setJugadores((p) => p.filter((j) => j.id !== id));
    if (!supabase || String(id).startsWith('local-')) return;
    await supabase.from('jugadores').delete().eq('id', id);
  }

  async function handleSavePizarra(payload) {
    const tempId = `local-piz-${Date.now()}`;
    setPizarras((p) => [{ ...payload, id: tempId }, ...p]);
    setStatusMsg('Pizarra guardada');
    if (!supabase) return;
    const { data, error } = await supabase.from('pizarras').insert(payload).select().single();
    if (!error && data) {
      setPizarras((p) => p.map((x) => (x.id === tempId ? data : x)));
      setStatusMsg('Pizarra sincronizada en Supabase');
    }
  }

  async function handleAddPrincipio(nombre) {
    const exists = principios.some((p) => (p.nombre || p).toLowerCase() === nombre.toLowerCase());
    if (exists) return;
    const tempItem = { id: `local-pri-${Date.now()}`, nombre };
    setPrincipios((p) => [...p, tempItem]);
    if (!supabase) return;
    const { data, error } = await supabase.from('principios_tacticos').insert({ nombre }).select().single();
    if (!error && data) setPrincipios((p) => p.map((x) => (x.id === tempItem.id ? data : x)));
  }

  async function handleSaveTarea(payload) {
    const tempId = payload.id || `local-tar-${Date.now()}`;
    setTareas((prev) =>
      payload.id
        ? prev.map((t) => (t.id === payload.id ? { ...t, ...payload } : t))
        : [{ ...payload, id: tempId }, ...prev]
    );
    setStatusMsg('Tarea guardada');
    if (!supabase) return;
    if (payload.id && !String(payload.id).startsWith('local-')) {
      const { error } = await supabase
        .from('tareas')
        .update({ ...payload, actualizado_en: new Date().toISOString() })
        .eq('id', payload.id);
      setStatusMsg(error ? 'Guardado local' : 'Tarea sincronizada en Supabase');
    } else {
      const insertData = { ...payload };
      delete insertData.id;
      const { data, error } = await supabase.from('tareas').insert(insertData).select().single();
      if (!error && data) {
        setTareas((prev) => prev.map((t) => (t.id === tempId ? data : t)));
        setStatusMsg('Tarea sincronizada en Supabase');
      }
    }
  }

  async function handleDeleteTarea(id) {
    setTareas((prev) => prev.filter((t) => t.id !== id));
    if (!supabase || String(id).startsWith('local-')) return;
    await supabase.from('tareas').delete().eq('id', id);
  }

  async function handleSaveSesion(payload) {
    const tempId = payload.id || `local-ses-${Date.now()}`;
    setSesiones((prev) => [{ ...payload, id: tempId }, ...prev]);
    setStatusMsg("Hoja de sesión guardada");
    if (!supabase) return;
    const { data, error } = await supabase.from("sesiones").insert(payload).select().single();
    if (!error && data) {
      setSesiones((prev) => prev.map((s) => (s.id === tempId ? data : s)));
      setStatusMsg("Hoja de sesión sincronizada en Supabase");
    }
  }

  async function handleSaveActividad(payload) {
    const tempId = payload.id || `local-${Date.now()}`;
    setActividades((prev) =>
      payload.id
        ? prev.map((a) => (a.id === payload.id ? { ...a, ...payload } : a))
        : [...prev, { ...payload, id: tempId }]
    );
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
      setStatusMsg(error ? 'Guardado local' : 'Sincronizado en Supabase');
    } else {
      const insertData = { ...payload };
      delete insertData.id;
      const { data, error } = await supabase.from('cronograma').insert(insertData).select().single();
      if (!error && data) {
        setActividades((prev) => prev.map((a) => (a.id === tempId ? data : a)));
        setStatusMsg('Sincronizado en Supabase');
      }
    }
  }

  async function handleDeleteActividad(id) {
    setActividades((prev) => prev.filter((a) => a.id !== id));
    if (!supabase || String(id).startsWith('local-')) return;
    await supabase.from('cronograma').delete().eq('id', id);
  }

  async function handleSaveVideoAnalisis(payload) {
    const tempId = `local-vid-${Date.now()}`;
    setVideoAnalisis((prev) => [{ ...payload, id: tempId }, ...prev]);
    setStatusMsg('Corte de video guardado');
    if (!supabase) return;
    const { data, error } = await supabase.from('videoanalisis_ia').insert(payload).select().single();
    if (!error && data) {
      setVideoAnalisis((prev) => prev.map((x) => (x.id === tempId ? data : x)));
      setStatusMsg('Corte sincronizado en Supabase');
    }
  }

  async function handleDeleteVideoAnalisis(id) {
    setVideoAnalisis((prev) => prev.filter((x) => x.id !== id));
    if (!supabase || String(id).startsWith('local-')) return;
    await supabase.from('videoanalisis_ia').delete().eq('id', id);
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
          <div
            style={{
              marginTop: 'auto',
              padding: 10,
              borderRadius: 8,
              background: '#F5F7F6',
              border: '1px solid #DCE4E0',
              fontSize: 11,
              color: '#2C5E53',
            }}
          >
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
            onSaveSesion={handleSaveSesion}
          />
        )}

        {activeTab === 'equipos' && (
          <EquiposModule
            equipos={equipos}
            jugadores={jugadores}
            onSaveEquipo={handleSaveEquipo}
            onDeleteEquipo={handleDeleteEquipo}
            onSaveJugador={handleSaveJugador}
            onDeleteJugador={handleDeleteJugador}
          />
        )}

        {(activeTab === 'pizarra' || activeTab === 'tareas') && (
          <PizarraTareasModule
            equipos={equipos}
            jugadores={jugadores}
            pizarras={pizarras}
            tareas={tareas}
            principios={principios}
            onSavePizarra={handleSavePizarra}
            onSaveTarea={handleSaveTarea}
            onDeleteTarea={handleDeleteTarea}
            onAddPrincipio={handleAddPrincipio}
          />
        )}

        {(activeTab === 'videoanalisis' || activeTab === 'reportes') && (
          <VideoReportesModule
            key={activeTab}
            modeInicial={activeTab}
            equipos={equipos}
            jugadores={jugadores}
            tareas={tareas}
            actividades={actividades}
            videoAnalisis={videoAnalisis}
            onSaveVideoAnalisis={handleSaveVideoAnalisis}
            onDeleteVideoAnalisis={handleDeleteVideoAnalisis}
          />
        )}

        {sesionDraft && (
          <div
            className="tgr-card no-print"
            style={{
              marginTop: 14,
              background: '#A5CEC2',
              borderColor: '#2C5E53',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div style={{ fontSize: 13 }}>
              <strong>Hoja de Sesión</strong> — Fecha: <strong>{sesionDraft.fecha || 'Sin fecha'}</strong>
              {sesionDraft.titulo ? ` · ${sesionDraft.titulo}` : ''}
            </div>
            <button type="button" className="tgr-btn" onClick={() => setSesionDraft(null)}>
              Cerrar
            </button>
          </div>
        )}
      </main>

      <nav className="tgr-bottom-nav no-print" aria-label="Navegación móvil">
        {[MODULOS[0], MODULOS[1], MODULOS[2], MODULOS[3]].map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.id}
              type="button"
              className={`tgr-bottom-btn ${activeTab === m.id ? 'is-active' : ''}`}
              onClick={() => setActiveTab(m.id)}
            >
              <Icon size={18} />
              <span>{m.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

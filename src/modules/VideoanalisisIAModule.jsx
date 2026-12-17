import React, { useMemo, useRef, useState } from 'react';
import {
  Crosshair,
  Flame,
  SunMedium,
  Move,
  Play,
  Pause,
  Upload,
  Sparkles,
  CircleDot,
} from 'lucide-react';

const JUGADORES_DEMO = [
  { id: 'j1', dorsal: 10, nombre: 'Suárez', rol: 'MC', x: 46, y: 48, color: '#1F5143' },
  { id: 'j2', dorsal: 7, nombre: 'Martínez', rol: 'EXT', x: 64, y: 28, color: '#1F5143' },
  { id: 'j3', dorsal: 9, nombre: 'Torres', rol: 'DC', x: 71, y: 54, color: '#1F5143' },
  { id: 'j4', dorsal: 4, nombre: 'Ramos', rol: 'DFC', x: 34, y: 62, color: '#1D4ED8' },
];

export default function VideoanalisisIAModule({ equipos = [] }) {
  const videoRef = useRef(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [herramientaActiva, setHerramientaActiva] = useState('tracking');
  const [trackingActivo, setTrackingActivo] = useState(true);
  const [seguirBalon, setSeguirBalon] = useState(true);
  const [jugadorSeleccionadoId, setJugadorSeleccionadoId] = useState('j1');
  const [jugadores, setJugadores] = useState(JUGADORES_DEMO);
  const [balonPos, setBalonPos] = useState({ x: 56, y: 44 });
  const [equipoSeleccionado, setEquipoSeleccionado] = useState(equipos[0]?.id || '');

  const jugadorActivo = useMemo(
    () => jugadores.find((j) => j.id === jugadorSeleccionadoId) || jugadores[0],
    [jugadores, jugadorSeleccionadoId]
  );

  function handleVideoFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setVideoUrl(URL.createObjectURL(file));
  }

  function togglePlay() {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setIsPlaying(true);
    } else {
      el.pause();
      setIsPlaying(false);
    }
  }

  function handleCanvasClick(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = Math.max(4, Math.min(96, ((e.clientX - rect.left) / rect.width) * 100));
    const py = Math.max(6, Math.min(94, ((e.clientY - rect.top) / rect.height) * 100));

    if (herramientaActiva === 'mover') {
      setJugadores((prev) =>
        prev.map((j) => (j.id === jugadorSeleccionadoId ? { ...j, x: px, y: py } : j))
      );
      if (seguirBalon) {
        setBalonPos({ x: Math.min(96, px + 4), y: Math.min(94, py + 2) });
      }
    } else if (herramientaActiva === 'tracking') {
      setBalonPos({ x: px, y: py });
    }
  }

  function ejecutarTrackingIA() {
    setTrackingActivo(true);
    setSeguirBalon(true);
    setJugadores((prev) =>
      prev.map((j, idx) => ({
        ...j,
        x: Math.min(90, Math.max(12, j.x + (idx % 2 === 0 ? 5 : -3))),
        y: Math.min(88, Math.max(12, j.y + (idx === 1 ? -4 : 3))),
      }))
    );
    setBalonPos((prev) => ({
      x: Math.min(90, prev.x + 6),
      y: Math.max(14, prev.y - 3),
    }));
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%' }}>
      <div className="tgr-card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 21, fontWeight: 800, color: '#11221E' }}>Videoanálisis IA</h1>
          <p style={{ margin: 0, fontSize: 12.5, color: '#46635B' }}>
            Tracking de jugadores y balón asistido por IA · Seguir jugador, mapa de calor, luz focal y movimiento
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {equipos.length > 0 && (
            <select
              value={equipoSeleccionado}
              onChange={(e) => setEquipoSeleccionado(e.target.value)}
              style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #C4D6D0' }}
            >
              {equipos.map((eq) => (
                <option key={eq.id} value={eq.id}>{eq.nombre || 'Equipo'}</option>
              ))}
            </select>
          )}
          <label className="tgr-btn tgr-btn-soft">
            <Upload size={14} /> Cargar video
            <input type="file" accept="video/*" style={{ display: 'none' }} onChange={handleVideoFile} />
          </label>
          <button type="button" className="tgr-btn tgr-btn-primary" onClick={ejecutarTrackingIA}>
            <Sparkles size={14} /> Sincronizar Tracking IA
          </button>
        </div>
      </div>

      <div className="tgr-card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button
            type="button"
            className={`tgr-btn ${herramientaActiva === 'tracking' ? 'tgr-btn-primary' : ''}`}
            onClick={() => { setHerramientaActiva('tracking'); setTrackingActivo(true); }}
          >
            <Crosshair size={14} /> Tracking IA (Jugadores y Balón)
          </button>
          <button
            type="button"
            className={`tgr-btn ${herramientaActiva === 'seguir' ? 'tgr-btn-primary' : ''}`}
            onClick={() => setHerramientaActiva('seguir')}
          >
            <CircleDot size={14} /> Seguir jugador
          </button>
          <button
            type="button"
            className={`tgr-btn ${herramientaActiva === 'calor' ? 'tgr-btn-primary' : ''}`}
            onClick={() => setHerramientaActiva('calor')}
          >
            <Flame size={14} /> Mapa de calor
          </button>
          <button
            type="button"
            className={`tgr-btn ${herramientaActiva === 'luz' ? 'tgr-btn-primary' : ''}`}
            onClick={() => setHerramientaActiva('luz')}
          >
            <SunMedium size={14} /> Luz sobre jugador
          </button>
          <button
            type="button"
            className={`tgr-btn ${herramientaActiva === 'mover' ? 'tgr-btn-primary' : ''}`}
            onClick={() => setHerramientaActiva('mover')}
          >
            <Move size={14} /> Mover jugador
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700 }}>Jugador objetivo:</span>
          <select
            value={jugadorSeleccionadoId}
            onChange={(e) => setJugadorSeleccionadoId(e.target.value)}
            style={{ padding: '7px 10px', borderRadius: 9, border: '1px solid #C4D6D0' }}
          >
            {jugadores.map((j) => (
              <option key={j.id} value={j.id}>#{j.dorsal} {j.nombre} ({j.rol})</option>
            ))}
          </select>
          <button
            type="button"
            className={`tgr-btn ${seguirBalon ? 'tgr-btn-soft' : ''}`}
            onClick={() => setSeguirBalon((v) => !v)}
          >
            Balón IA: {seguirBalon ? 'Activo' : 'Manual'}
          </button>
        </div>
      </div>

      <div className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div
          onClick={handleCanvasClick}
          style={{
            position: 'relative',
            width: '100%',
            minHeight: 420,
            borderRadius: 12,
            overflow: 'hidden',
            background: videoUrl ? '#0F1A17' : 'linear-gradient(135deg, #163A30 0%, #235A4B 100%)',
            border: '2px solid #1F5143',
            cursor: herramientaActiva === 'mover' ? 'grab' : 'crosshair',
          }}
        >
          {videoUrl && (
            <video
              ref={videoRef}
              src={videoUrl}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              style={{ width: '100%', height: 420, objectFit: 'contain', display: 'block' }}
            />
          )}

          {herramientaActiva === 'calor' && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                background: `radial-gradient(circle at ${jugadorActivo.x}% ${jugadorActivo.y}%, rgba(239, 68, 68, 0.52), rgba(245, 158, 11, 0.25) 35%, transparent 65%), radial-gradient(circle at ${balonPos.x}% ${balonPos.y}%, rgba(234, 179, 8, 0.42), transparent 45%)`,
              }}
            />
          )}

          {herramientaActiva === 'luz' && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                background: `radial-gradient(circle 95px at ${jugadorActivo.x}% ${jugadorActivo.y}%, rgba(255, 255, 255, 0.08) 0%, rgba(10, 18, 15, 0.68) 100%)`,
              }}
            />
          )}

          {jugadores.map((j) => {
            const isSelected = j.id === jugadorSeleccionadoId;
            return (
              <div
                key={j.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setJugadorSeleccionadoId(j.id);
                }}
                style={{
                  position: 'absolute',
                  left: `${j.x}%`,
                  top: `${j.y}%`,
                  transform: 'translate(-50%, -50%)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                  pointerEvents: 'auto',
                }}
              >
                {trackingActivo && (
                  <div style={{ fontSize: 10, fontWeight: 700, background: 'rgba(17,34,30,0.85)', color: '#FFFFFF', padding: '1px 6px', borderRadius: 6 }}>
                    IA #{j.dorsal} {j.nombre}
                  </div>
                )}
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: j.color,
                    color: '#FFFFFF',
                    border: isSelected || herramientaActiva === 'seguir' ? '3px solid #FACC15' : '2px solid #FFFFFF',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: 11,
                    fontWeight: 800,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
                  }}
                >
                  {j.dorsal}
                </div>
              </div>
            );
          })}

          {seguirBalon && (
            <div
              style={{
                position: 'absolute',
                left: `${balonPos.x}%`,
                top: `${balonPos.y}%`,
                transform: 'translate(-50%, -50%)',
                width: 16,
                height: 16,
                borderRadius: '50%',
                background: '#FFFFFF',
                border: '2.5px solid #11221E',
                boxShadow: '0 0 0 4px rgba(250, 204, 21, 0.55)',
                pointerEvents: 'none',
              }}
            />
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {videoUrl && (
              <button type="button" className="tgr-btn tgr-btn-primary" onClick={togglePlay}>
                {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                {isPlaying ? 'Pausar' : 'Reproducir'}
              </button>
            )}
            <span style={{ fontSize: 12, color: '#46635B' }}>
              Herramienta activa: <strong>{herramientaActiva}</strong> · Haz clic en el plano para {herramientaActiva === 'mover' ? 'mover al jugador seleccionado' : 'actualizar seguimiento del balón'}.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

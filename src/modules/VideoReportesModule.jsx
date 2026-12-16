import React, { useRef, useState } from 'react';
import { Stage, Layer, Circle, Line, Arrow, Rect, Text } from 'react-konva';
import { Video, FileText, Play, Pause, SkipBack, SkipForward, Camera, Scissors, Trash2, Printer, Sparkles, Upload } from 'lucide-react';

function getYoutubeEmbed(url) {
  if (!url) return '';
  const match = url.match(/(?:youtu\.be\/|v=|embed\/)([A-Za-z0-9_-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : '';
}

function formatTime(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const mins = Math.floor(s / 60);
  const rem = Math.floor(s % 60);
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function VideoReportesModule({
  equipos = [],
  jugadores = [],
  tareas = [],
  actividades = [],
  videoAnalisis = [],
  onSaveVideoAnalisis,
  onDeleteVideoAnalisis,
  modeInicial = 'videoanalisis',
}) {
  const videoRef = useRef(null);
  const stageRef = useRef(null);

  const [subTab, setSubTab] = useState(modeInicial === 'reportes' ? 'reportes' : 'video');
  const [videoSrc, setVideoSrc] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);

  // Capa Konva sobre el video
  const [tool, setTool] = useState('spotlight'); // spotlight | linea | flecha | distancia | limpiar
  const [annotations, setAnnotations] = useState([]);
  const [draft, setDraft] = useState(null);
  const [metrosPor100Px, setMetrosPor100Px] = useState(12);

  // Cortes y notas IA
  const [tituloCorte, setTituloCorte] = useState('');
  const [etiquetaCorte, setEtiquetaCorte] = useState('Transición');
  const [equipoCorteId, setEquipoCorteId] = useState('');
  const [notaCorte, setNotaCorte] = useState('');
  const [resumenIA, setResumenIA] = useState('');

  // Reportes
  const [tipoReporte, setTipoReporte] = useState('completo');
  const [filtroEquipoRep, setFiltroEquipoRep] = useState('todos');

  const stageW = 640;
  const stageH = 360;
  const ytEmbed = getYoutubeEmbed(youtubeUrl);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setYoutubeUrl('');
    const objUrl = URL.createObjectURL(file);
    setVideoSrc(objUrl);
    setIsPlaying(false);
    setCurrentTime(0);
  }

  function togglePlay() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  }

  function changeSpeed(val) {
    setSpeed(val);
    if (videoRef.current) videoRef.current.playbackRate = val;
  }

  function stepFrame(delta) {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    setIsPlaying(false);
    v.currentTime = Math.max(0, v.currentTime + delta);
    setCurrentTime(v.currentTime);
  }

  function handleStageDown(e) {
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return;
    if (tool === 'spotlight') {
      setAnnotations((prev) => [...prev, { id: `sp-${Date.now()}`, kind: 'spotlight', x: pos.x, y: pos.y, r: 36 }]);
    } else if (tool === 'linea' || tool === 'flecha' || tool === 'distancia') {
      setDraft({ kind: tool, points: [pos.x, pos.y, pos.x, pos.y] });
    }
  }

  function handleStageMove(e) {
    if (!draft) return;
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return;
    setDraft((d) => ({ ...d, points: [d.points[0], d.points[1], pos.x, pos.y] }));
  }

  function handleStageUp() {
    if (!draft) return;
    setAnnotations((prev) => [...prev, { id: `an-${Date.now()}`, ...draft }]);
    setDraft(null);
  }

  function calcMeters(points) {
    const [x0, y0, x1, y1] = points;
    const px = Math.hypot(x1 - x0, y1 - y0);
    return ((px / 100) * Number(metrosPor100Px || 12)).toFixed(1);
  }

  function exportAnnotatedPng() {
    const uri = stageRef.current?.toDataURL({ pixelRatio: 2 });
    if (!uri) return;
    const link = document.createElement('a');
    link.download = `videoanalisis-${formatTime(currentTime).replace(':', '-')}.png`;
    link.href = uri;
    link.click();
  }

  async function saveClip() {
    const payload = {
      titulo: tituloCorte.trim() || `Corte ${etiquetaCorte} (${formatTime(currentTime)})`,
      equipo_id: equipoCorteId || null,
      marca_tiempo: formatTime(currentTime),
      etiqueta: etiquetaCorte,
      nota_tactica: notaCorte.trim() || null,
      youtube_url: youtubeUrl.trim() || null,
      resumen_ia: resumenIA.trim() || null,
    };
    await onSaveVideoAnalisis?.(payload);
    setTituloCorte('');
    setNotaCorte('');
  }

  function generarBorradorIA() {
    const eqName = equipos.find((e) => e.id === equipoCorteId)?.nombre || 'el equipo';
    const focos = annotations.filter((a) => a.kind === 'spotlight').length;
    const dists = annotations.filter((a) => a.kind === 'distancia').map((a) => `${calcMeters(a.points)} m`);
    const distTxt = dists.length ? ` Distancias marcadas: ${dists.join(', ')}.` : '';
    setResumenIA(
      `Análisis rápido (${etiquetaCorte} · ${formatTime(currentTime)}): se identifican ${focos} foco(s) de atención en ${eqName}.${distTxt} Sugerencia: revisar perfil corporal, distancia entre líneas y velocidad de basculación.`
    );
  }

  const cortesFiltrados = videoAnalisis.filter(
    (c) => filtroEquipoRep === 'todos' || c.equipo_id === filtroEquipoRep
  );
  const tareasFiltradas = tareas.filter(
    (t) => filtroEquipoRep === 'todos' || t.equipo_id === filtroEquipoRep
  );
  const actsFiltradas = actividades.filter(
    (a) => filtroEquipoRep === 'todos' || a.equipo_id === filtroEquipoRep
  );
  const jugsFiltrados = jugadores.filter(
    (j) => filtroEquipoRep === 'todos' || j.equipo_id === filtroEquipoRep
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="tgr-card no-print" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Video size={20} color="#2C5E53" />
          <div>
            <h1 style={{ margin: 0, fontSize: 18 }}>Videoanálisis con IA y Reportes</h1>
            <p style={{ margin: 0, fontSize: 12, color: '#5D8E82' }}>Reproductor, velocidad, frame a frame, capa Konva, distancias, cortes y reportes carta</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className={`tgr-btn ${subTab === 'video' ? 'tgr-btn-primary' : ''}`} onClick={() => setSubTab('video')}>
            <Video size={15} /> Videoanálisis IA
          </button>
          <button type="button" className={`tgr-btn ${subTab === 'reportes' ? 'tgr-btn-primary' : ''}`} onClick={() => setSubTab('reportes')}>
            <FileText size={15} /> Reportes PDF Carta
          </button>
        </div>
      </div>

      {subTab === 'video' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="tgr-card no-print" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <label className="tgr-btn tgr-btn-soft" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> Subir vídeo local
              <input type="file" accept="video/*" onChange={handleFileChange} style={{ display: 'none' }} />
            </label>
            <input
              type="url"
              placeholder="Pegar enlace de YouTube..."
              value={youtubeUrl}
              onChange={(e) => { setYoutubeUrl(e.target.value); setVideoSrc(''); }}
              style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #DCE4E0', minWidth: 220 }}
            />
            <button type="button" className="tgr-btn" onClick={togglePlay}>
              {isPlaying ? <Pause size={14} /> : <Play size={14} />} {isPlaying ? 'Pausar' : 'Reproducir'}
            </button>
            <button type="button" className="tgr-btn" onClick={() => stepFrame(-0.04)} title="Retroceder frame"><SkipBack size={14} /></button>
            <button type="button" className="tgr-btn" onClick={() => stepFrame(0.04)} title="Avanzar frame"><SkipForward size={14} /></button>
            {[0.25, 0.5, 1, 1.5, 2].map((sp) => (
              <button key={sp} type="button" className={`tgr-btn ${speed === sp ? 'tgr-btn-primary' : ''}`} style={{ padding: '6px 9px', fontSize: 12 }} onClick={() => changeSpeed(sp)}>
                {sp}x
              </button>
            ))}
            <span style={{ fontSize: 12, fontWeight: 700, color: '#2C5E53', marginLeft: 'auto' }}>
              Tiempo: {formatTime(currentTime)}
            </span>
          </div>

          <div className="tgr-card no-print" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <strong style={{ fontSize: 12 }}>Capa Konva:</strong>
            {[['spotlight','Foco / Spotlight'],['linea','Línea'],['flecha','Flecha'],['distancia','Distancia (m)']].map(([k, lbl]) => (
              <button key={k} type="button" className={`tgr-btn ${tool === k ? 'tgr-btn-primary' : ''}`} style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => setTool(k)}>{lbl}</button>
            ))}
            <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
              Escala m/100px:
              <input type="number" min="1" max="50" value={metrosPor100Px} onChange={(e) => setMetrosPor100Px(e.target.value)} style={{ width: 58, padding: 5, borderRadius: 6, border: '1px solid #DCE4E0' }} />
            </label>
            <button type="button" className="tgr-btn" onClick={() => setAnnotations([])}>Limpiar capa</button>
            <button type="button" className="tgr-btn tgr-btn-soft" onClick={exportAnnotatedPng}><Camera size={14} /> Captura PNG</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: 12 }}>
            <div className="tgr-card no-print" style={{ overflowX: 'auto' }}>
              {ytEmbed ? (
                <div style={{ position: 'relative', width: stageW, height: stageH, maxWidth: '100%' }}>
                  <iframe
                    src={ytEmbed}
                    title="YouTube video"
                    style={{ width: '100%', height: '100%', border: 0, borderRadius: 10 }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div style={{ position: 'relative', width: stageW, height: stageH, background: '#182623', borderRadius: 10, overflow: 'hidden' }}>
                  {videoSrc ? (
                    <video
                      ref={videoRef}
                      src={videoSrc}
                      onTimeUpdate={(e) => setCurrentTime(e.target.currentTime)}
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      controls={false}
                    />
                  ) : (
                    <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#A5CEC2', fontSize: 13, padding: 16, textAlign: 'center' }}>
                      Carga un vídeo local o pega un enlace de YouTube para analizar y anotar sobre la capa Konva.
                    </div>
                  )}

                  <Stage
                    ref={stageRef}
                    width={stageW}
                    height={stageH}
                    onMouseDown={handleStageDown}
                    onMouseMove={handleStageMove}
                    onMouseUp={handleStageUp}
                    style={{ position: 'absolute', inset: 0 }}
                  >
                    <Layer>
                      {annotations.map((an) => {
                        if (an.kind === 'spotlight') {
                          return <Circle key={an.id} x={an.x} y={an.y} radius={an.r || 36} stroke="#A5CEC2" strokeWidth={3} fill="rgba(165, 206, 194, 0.18)" />;
                        }
                        if (an.kind === 'flecha') {
                          return <Arrow key={an.id} points={an.points} stroke="#A5CEC2" fill="#A5CEC2" strokeWidth={3} pointerLength={8} pointerWidth={8} />;
                        }
                        if (an.kind === 'distancia') {
                          const [x0, y0, x1, y1] = an.points;
                          return (
                            <React.Fragment key={an.id}>
                              <Line points={an.points} stroke="#FFFFFF" strokeWidth={2.5} dash={[6, 4]} />
                              <Rect x={(x0 + x1) / 2 - 26} y={(y0 + y1) / 2 - 12} width={52} height={20} fill="#182623" cornerRadius={4} />
                              <Text x={(x0 + x1) / 2 - 20} y={(y0 + y1) / 2 - 8} text={`${calcMeters(an.points)} m`} fontSize={11} fontStyle="bold" fill="#A5CEC2" />
                            </React.Fragment>
                          );
                        }
                        return <Line key={an.id} points={an.points} stroke="#A5CEC2" strokeWidth={3} />;
                      })}
                      {draft && <Line points={draft.points} stroke="#FFFFFF" strokeWidth={2.5} dash={[6, 4]} />}
                    </Layer>
                  </Stage>
                </div>
              )}
            </div>

            <div className="tgr-card no-print" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <h3 style={{ margin: 0, fontSize: 15, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Scissors size={16} color="#2C5E53" /> Guardar Corte y Nota IA
              </h3>
              <input type="text" placeholder="Título del corte" value={tituloCorte} onChange={(e) => setTituloCorte(e.target.value)} style={{ padding: 8, borderRadius: 8, border: '1px solid #DCE4E0' }} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <select value={etiquetaCorte} onChange={(e) => setEtiquetaCorte(e.target.value)} style={{ padding: 7, borderRadius: 8, border: '1px solid #DCE4E0', background: '#FFFFFF' }}>
                  {['Transición','Presión','Salida de balón','ABP','Finalización','Defensa'].map((et) => <option key={et} value={et}>{et}</option>)}
                </select>
                <select value={equipoCorteId} onChange={(e) => setEquipoCorteId(e.target.value)} style={{ padding: 7, borderRadius: 8, border: '1px solid #DCE4E0', background: '#FFFFFF' }}>
                  <option value="">Sin equipo</option>
                  {equipos.map((eq) => <option key={eq.id} value={eq.id}>{eq.nombre || 'Equipo'}</option>)}
                </select>
              </div>
              <textarea rows={2} placeholder="Nota táctica del corte..." value={notaCorte} onChange={(e) => setNotaCorte(e.target.value)} style={{ padding: 8, borderRadius: 8, border: '1px solid #DCE4E0' }} />
              <button type="button" className="tgr-btn tgr-btn-soft" onClick={generarBorradorIA}>
                <Sparkles size={14} /> Generar síntesis táctica IA
              </button>
              {resumenIA && (
                <textarea rows={3} value={resumenIA} onChange={(e) => setResumenIA(e.target.value)} style={{ padding: 8, borderRadius: 8, border: '1px solid #DCE4E0', fontSize: 12 }} />
              )}
              <button type="button" className="tgr-btn tgr-btn-primary" onClick={saveClip}>
                Guardar corte ({formatTime(currentTime)})
              </button>
            </div>
          </div>

          <div className="tgr-card no-print">
            <h3 style={{ marginTop: 0, fontSize: 15 }}>Cortes Registrados ({videoAnalisis.length})</h3>
            {videoAnalisis.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13, color: '#5D8E82' }}>Aún no hay cortes guardados.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {videoAnalisis.map((c) => (
                  <div key={c.id} style={{ padding: 10, borderRadius: 10, background: '#F5F7F6', border: '1px solid #DCE4E0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div>
                      <strong>[{c.marca_tiempo || '00:00'}] {c.titulo}</strong> · <span style={{ fontSize: 12, color: '#2C5E53' }}>{c.etiqueta || 'Corte'}</span>
                      {c.nota_tactica && <div style={{ fontSize: 12, marginTop: 2 }}>{c.nota_tactica}</div>}
                      {c.resumen_ia && <div style={{ fontSize: 11, marginTop: 2, color: '#5D8E82' }}>IA: {c.resumen_ia}</div>}
                    </div>
                    <button type="button" className="tgr-btn tgr-btn-danger" onClick={() => onDeleteVideoAnalisis?.(c.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'reportes' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="tgr-card no-print" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <select value={tipoReporte} onChange={(e) => setTipoReporte(e.target.value)} style={{ padding: 8, borderRadius: 8, border: '1px solid #DCE4E0', background: '#FFFFFF' }}>
                <option value="completo">Reporte completo (Cronograma, Tareas, Jugadores y Video)</option>
                <option value="cronograma">Solo Cronograma</option>
                <option value="tareas">Solo Base de Tareas</option>
                <option value="jugadores">Solo Jugadores</option>
                <option value="video">Solo Videoanálisis</option>
              </select>
              <select value={filtroEquipoRep} onChange={(e) => setFiltroEquipoRep(e.target.value)} style={{ padding: 8, borderRadius: 8, border: '1px solid #DCE4E0', background: '#FFFFFF' }}>
                <option value="todos">Todos los equipos</option>
                {equipos.map((eq) => <option key={eq.id} value={eq.id}>{eq.nombre || 'Equipo'}</option>)}
              </select>
            </div>
            <button type="button" className="tgr-btn tgr-btn-primary" onClick={() => window.print()}>
              <Printer size={15} /> Imprimir / Guardar PDF Carta
            </button>
          </div>

          <div className="tgr-card no-print">
            <h2 style={{ marginTop: 0, fontSize: 16 }}>Vista previa de Reporte Tamaño Carta</h2>
            <p style={{ fontSize: 12, color: '#5D8E82' }}>
              Cada bloque se imprime con <code>break-inside: avoid</code> para no cortarse a la mitad entre hojas.
            </p>
            {(tipoReporte === 'completo' || tipoReporte === 'cronograma') && (
              <div style={{ marginBottom: 12 }}>
                <h3 style={{ fontSize: 14 }}>Cronograma ({actsFiltradas.length})</h3>
                {actsFiltradas.map((a) => (
                  <div key={a.id} style={{ padding: 8, border: '1px solid #DCE4E0', borderRadius: 8, marginBottom: 6, fontSize: 12 }}>
                    <strong>{a.fecha}</strong> · {a.hora_inicio ? a.hora_inicio.slice(0, 5) : '--:--'} — {a.titulo}
                  </div>
                ))}
              </div>
            )}
            {(tipoReporte === 'completo' || tipoReporte === 'tareas') && (
              <div style={{ marginBottom: 12 }}>
                <h3 style={{ fontSize: 14 }}>Tareas ({tareasFiltradas.length})</h3>
                {tareasFiltradas.map((t) => (
                  <div key={t.id} style={{ padding: 8, border: '1px solid #DCE4E0', borderRadius: 8, marginBottom: 6, fontSize: 12 }}>
                    <strong>{t.titulo}</strong> ({t.tipo_tarea}) — Zonas: {(t.zonas || []).join('-')}
                  </div>
                ))}
              </div>
            )}
            {(tipoReporte === 'completo' || tipoReporte === 'jugadores') && (
              <div style={{ marginBottom: 12 }}>
                <h3 style={{ fontSize: 14 }}>Jugadores ({jugsFiltrados.length})</h3>
                {jugsFiltrados.map((j) => (
                  <div key={j.id} style={{ padding: 8, border: '1px solid #DCE4E0', borderRadius: 8, marginBottom: 6, fontSize: 12 }}>
                    {j.dorsal ? `#${j.dorsal} · ` : ''}<strong>{(j.nombre || '').toUpperCase()}</strong> ({j.posicion || '—'})
                  </div>
                ))}
              </div>
            )}
            {(tipoReporte === 'completo' || tipoReporte === 'video') && (
              <div>
                <h3 style={{ fontSize: 14 }}>Cortes de Videoanálisis ({cortesFiltrados.length})</h3>
                {cortesFiltrados.map((c) => (
                  <div key={c.id} style={{ padding: 8, border: '1px solid #DCE4E0', borderRadius: 8, marginBottom: 6, fontSize: 12 }}>
                    <strong>[{c.marca_tiempo || '00:00'}] {c.titulo}</strong> — {c.nota_tactica || c.resumen_ia || ''}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="pdf-report-sheet">
        <div style={{ borderBottom: '2px solid #182623', paddingBottom: 8, marginBottom: 12 }}>
          <h2 style={{ margin: 0, fontSize: 16 }}>TacticalGR — Reporte ({tipoReporte})</h2>
          <div style={{ fontSize: 11 }}>
            Equipo: {filtroEquipoRep === 'todos' ? 'Todos' : equipos.find((e) => e.id === filtroEquipoRep)?.nombre || 'Equipo'}
          </div>
        </div>
        {(tipoReporte === 'completo' || tipoReporte === 'cronograma') && actsFiltradas.map((a) => (
          <div key={a.id} className="pdf-activity-row">
            <strong>{a.fecha} | {a.hora_inicio ? a.hora_inicio.slice(0, 5) : '--:--'} — {a.titulo}</strong>
            <div style={{ fontSize: 10 }}>{a.ubicacion_nota || ''}</div>
          </div>
        ))}
        {(tipoReporte === 'completo' || tipoReporte === 'tareas') && tareasFiltradas.map((t) => (
          <div key={t.id} className="pdf-activity-row">
            <strong>Tarea: {t.titulo}</strong> ({t.tipo_tarea}) · Zonas: {(t.zonas || []).join('-')}
            <div style={{ fontSize: 10 }}>{t.descripcion || ''}</div>
          </div>
        ))}
        {(tipoReporte === 'completo' || tipoReporte === 'jugadores') && jugsFiltrados.map((j) => (
          <div key={j.id} className="pdf-activity-row">
            <strong>{j.dorsal ? `#${j.dorsal} ` : ''}{(j.nombre || '').toUpperCase()}</strong> — Posición: {j.posicion || '—'}
          </div>
        ))}
        {(tipoReporte === 'completo' || tipoReporte === 'video') && cortesFiltrados.map((c) => (
          <div key={c.id} className="pdf-activity-row">
            <strong>[{c.marca_tiempo || '00:00'}] {c.titulo}</strong> ({c.etiqueta || 'Corte'})
            <div style={{ fontSize: 10 }}>{c.nota_tactica || c.resumen_ia || ''}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

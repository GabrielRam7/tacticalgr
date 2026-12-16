import React, { useMemo, useRef, useState } from 'react';
import { Stage, Layer, Rect, Line, Circle, RegularPolygon, Arrow, Text, Group } from 'react-konva';
import { LayoutGrid, CheckSquare, Plus, Edit3, Trash2, Download, RotateCcw, RotateCw, Eraser, Film } from 'lucide-react';

const TIPOS_TAREA = [
  ['analitica', 'Analítica'],
  ['rondo', 'Rondo'],
  ['juego_posesion', 'Juego posesión'],
  ['juego_posicion', 'Juego posición'],
  ['situacion_de_juego', 'Situación de juego'],
  ['partido_reducido', 'Partido reducido'],
  ['ataque_vs_defensa', 'Ataque vs defensa'],
  ['tactico_estructural', 'Táctico estructural'],
  ['abp', 'ABP'],
  ['fisico_condicional', 'Físico / condicional'],
];

const FASES_JUEGO = [
  ['ataque_organizado', 'Ataque organizado'],
  ['transicion_ataque', 'Transición ataque'],
  ['defensa_organizada', 'Defensa organizada'],
  ['transicion_defensiva', 'Transición defensiva'],
];

const ZONAS_OPCIONES = ['A', 'B', 'C', 'D'];

const FORMACIONES = {
  '1-4-3-3': [
    [60, 210, 'POR', '1'], [170, 75, 'LD', '2'], [160, 165, 'DFC', '4'], [160, 255, 'DFC', '5'], [170, 345, 'LI', '3'],
    [300, 120, 'MC', '8'], [275, 210, 'MCD', '6'], [300, 300, 'MC', '10'],
    [440, 85, 'EXT', '7'], [460, 210, 'DC', '9'], [440, 335, 'EXT', '11'],
  ],
  '1-4-2-3-1': [
    [60, 210, 'POR', '1'], [170, 75, 'LD', '2'], [160, 165, 'DFC', '4'], [160, 255, 'DFC', '5'], [170, 345, 'LI', '3'],
    [265, 155, 'MCD', '6'], [265, 265, 'MCD', '8'],
    [375, 105, 'MCO', '7'], [385, 210, 'MCO', '10'], [375, 315, 'MCO', '11'],
    [475, 210, 'DC', '9'],
  ],
  '1-3-5-2': [
    [60, 210, 'POR', '1'], [170, 115, 'DFC', '2'], [160, 210, 'DFC', '4'], [170, 305, 'DFC', '5'],
    [315, 65, 'LD', '7'], [285, 140, 'MC', '8'], [275, 210, 'MCD', '6'], [285, 280, 'MC', '10'], [315, 355, 'LI', '3'],
    [455, 160, 'DC', '9'], [455, 260, 'DC', '11'],
  ],
};

function buildFormation(key, color = '#2C5E53') {
  const tpl = FORMACIONES[key] || FORMACIONES['1-4-3-3'];
  return tpl.map(([x, y, rol, dorsal], idx) => ({
    id: `ficha-${key}-${idx}-${Date.now()}`,
    x, y, rol, dorsal,
    nombre: `J${dorsal}`,
    color,
    bando: 'local',
  }));
}

export default function PizarraTareasModule({
  equipos = [],
  jugadores = [],
  pizarras = [],
  tareas = [],
  principios = [],
  onSavePizarra,
  onSaveTarea,
  onDeleteTarea,
  onAddPrincipio,
}) {
  const stageRef = useRef(null);
  const [subTab, setSubTab] = useState('pizarra');
  const [tituloPizarra, setTituloPizarra] = useState('Tarea / Jugada Táctica');
  const [vistaCampo, setVistaCampo] = useState('completa_h');
  const [estiloTablero, setEstiloTablero] = useState('claro_menta');
  const [overlays, setOverlays] = useState({ carriles_int: false, carriles_ext: false, finalizacion: false });
  const [mostrarRol, setMostrarRol] = useState(true);
  const [herramienta, setHerramienta] = useState('mover');
  const [fichas, setFichas] = useState(() => buildFormation('1-4-3-3', '#2C5E53'));
  const [equipamiento, setEquipamiento] = useState([]);
  const [trazos, setTrazos] = useState([]);
  const [keyframes, setKeyframes] = useState([]);
  const [historyStack, setHistoryStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [draftLine, setDraftLine] = useState(null);

  const [tareaModalOpen, setTareaModalOpen] = useState(false);
  const [editingTareaId, setEditingTareaId] = useState(null);
  const [nuevoPrincipioInput, setNuevoPrincipioInput] = useState('');
  const [tareaForm, setTareaForm] = useState({
    titulo: '',
    equipo_id: '',
    tipo_tarea: 'juego_posicion',
    fases_juego: ['ataque_organizado'],
    principio: '',
    zonas: ['B'],
    descripcion: '',
    elementos_provocacion: '',
    jugadores_ids: [],
    youtube_url: '',
  });

  const isPrintStyle = estiloTablero === 'blanco_impresion';
  const stageW = vistaCampo === 'completa_v' ? 420 : 640;
  const stageH = vistaCampo === 'completa_v' ? 560 : 420;
  const lineColor = isPrintStyle ? '#111111' : '#2C5E53';
  const fieldBg = isPrintStyle ? '#FFFFFF' : '#F5F7F6';
  const zoneTint = isPrintStyle ? 'rgba(0,0,0,0.04)' : 'rgba(165, 206, 194, 0.25)';

  const jugadoresEquipo = useMemo(() => {
    if (!tareaForm.equipo_id) return jugadores;
    return jugadores.filter((j) => j.equipo_id === tareaForm.equipo_id);
  }, [jugadores, tareaForm.equipo_id]);

  const listaPrincipios = useMemo(() => {
    const base = ['Amplitud y profundidad', 'Progresión por carriles interiores', 'Presión tras pérdida', 'Basculación y compactidad'];
    return Array.from(new Set([...base, ...principios.map((p) => p.nombre || p)]));
  }, [principios]);

  function pushHistory(nextFichas, nextEquip, nextTrazos) {
    setHistoryStack((h) => [...h.slice(-19), { fichas, equipamiento, trazos }]);
    setRedoStack([]);
    setFichas(nextFichas);
    setEquipamiento(nextEquip);
    setTrazos(nextTrazos);
  }

  function handleUndo() {
    if (!historyStack.length) return;
    const prev = historyStack[historyStack.length - 1];
    setHistoryStack((h) => h.slice(0, -1));
    setRedoStack((r) => [...r, { fichas, equipamiento, trazos }]);
    setFichas(prev.fichas);
    setEquipamiento(prev.equipamiento);
    setTrazos(prev.trazos);
  }

  function handleRedo() {
    if (!redoStack.length) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setHistoryStack((h) => [...h, { fichas, equipamiento, trazos }]);
    setFichas(next.fichas);
    setEquipamiento(next.equipamiento);
    setTrazos(next.trazos);
  }

  function addEquipItem(tipo) {
    const item = {
      id: `eq-${tipo}-${Date.now()}`,
      tipo,
      x: 120 + (equipamiento.length % 6) * 45,
      y: 90 + (equipamiento.length % 4) * 45,
    };
    pushHistory(fichas, [...equipamiento, item], trazos);
  }

  function addJugadorDesdeRoster(jug) {
    const ficha = {
      id: `roster-${jug.id}-${Date.now()}`,
      jugador_id: jug.id,
      x: 240 + (fichas.length % 5) * 32,
      y: 160 + (fichas.length % 4) * 36,
      rol: jug.posicion || 'MC',
      dorsal: jug.dorsal ? String(jug.dorsal) : '',
      nombre: (jug.nombre || 'JUG').toUpperCase(),
      color: '#2C5E53',
      bando: 'local',
    };
    pushHistory([...fichas, ficha], equipamiento, trazos);
  }

  function handleStagePointerDown(e) {
    if (herramienta === 'mover' || herramienta === 'goma') return;
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return;
    setDraftLine({ kind: herramienta, points: [pos.x, pos.y, pos.x, pos.y] });
  }

  function handleStagePointerMove(e) {
    if (!draftLine) return;
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return;
    if (draftLine.kind === 'ondulada') {
      const [x0, y0] = draftLine.points;
      const dx = pos.x - x0;
      const dy = pos.y - y0;
      const steps = 12;
      const wavePts = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const bx = x0 + dx * t;
        const by = y0 + dy * t;
        const perpX = -dy;
        const perpY = dx;
        const len = Math.hypot(perpX, perpY) || 1;
        const amp = Math.sin(t * Math.PI * 5) * 7;
        wavePts.push(bx + (perpX / len) * amp, by + (perpY / len) * amp);
      }
      setDraftLine({ ...draftLine, points: wavePts });
    } else {
      const [x0, y0] = draftLine.points;
      setDraftLine({ ...draftLine, points: [x0, y0, pos.x, pos.y] });
    }
  }

  function handleStagePointerUp() {
    if (!draftLine) return;
    const newTrazo = { id: `tr-${Date.now()}`, ...draftLine, color: lineColor };
    setDraftLine(null);
    pushHistory(fichas, equipamiento, [...trazos, newTrazo]);
  }

  function handleSaveKeyframe() {
    setKeyframes((k) => [
      ...k,
      { id: `kf-${Date.now()}`, paso: k.length + 1, fichas: JSON.parse(JSON.stringify(fichas)), trazos: JSON.parse(JSON.stringify(trazos)) },
    ]);
  }

  function applyKeyframe(kf) {
    setFichas(kf.fichas || []);
    setTrazos(kf.trazos || []);
  }

  function exportPng() {
    const uri = stageRef.current?.toDataURL({ pixelRatio: 2 });
    if (!uri) return;
    const link = document.createElement('a');
    link.download = `${(tituloPizarra || 'pizarra-tacticalgr').toLowerCase().replace(/\s+/g, '-')}.png`;
    link.href = uri;
    link.click();
  }

  async function saveCurrentPizarra() {
    await onSavePizarra?.({
      titulo: tituloPizarra || 'Pizarra sin título',
      vista_campo: vistaCampo,
      estilo_tablero: estiloTablero,
      overlays,
      keyframes,
      elementos_actuales: { fichas, equipamiento, trazos },
    });
  }

  function openNewTarea() {
    setEditingTareaId(null);
    setTareaForm({
      titulo: '',
      equipo_id: '',
      tipo_tarea: 'juego_posicion',
      fases_juego: ['ataque_organizado'],
      principio: listaPrincipios[0] || '',
      zonas: ['B'],
      descripcion: '',
      elementos_provocacion: '',
      jugadores_ids: [],
      youtube_url: '',
    });
    setTareaModalOpen(true);
  }

  function openEditTarea(t) {
    setEditingTareaId(t.id);
    setTareaForm({
      titulo: t.titulo || '',
      equipo_id: t.equipo_id || '',
      tipo_tarea: t.tipo_tarea || 'juego_posicion',
      fases_juego: Array.isArray(t.fases_juego) && t.fases_juego.length ? t.fases_juego : ['ataque_organizado'],
      principio: t.principio || '',
      zonas: Array.isArray(t.zonas) && t.zonas.length ? t.zonas : ['B'],
      descripcion: t.descripcion || '',
      elementos_provocacion: t.elementos_provocacion || '',
      jugadores_ids: Array.isArray(t.jugadores_ids) ? t.jugadores_ids : [],
      youtube_url: t.youtube_url || '',
    });
    setTareaModalOpen(true);
  }

  async function handleSaveTareaSubmit(e) {
    e.preventDefault();
    let principioFinal = tareaForm.principio;
    if (nuevoPrincipioInput.trim()) {
      principioFinal = nuevoPrincipioInput.trim();
      await onAddPrincipio?.(principioFinal);
      setNuevoPrincipioInput('');
    }
    await onSaveTarea?.({
      id: editingTareaId || undefined,
      titulo: tareaForm.titulo.trim() || 'Tarea sin título',
      equipo_id: tareaForm.equipo_id || null,
      tipo_tarea: tareaForm.tipo_tarea,
      fases_juego: tareaForm.fases_juego,
      principio: principioFinal || null,
      zonas: tareaForm.zonas,
      descripcion: tareaForm.descripcion.trim() || null,
      elementos_provocacion: tareaForm.elementos_provocacion.trim() || null,
      jugadores_ids: tareaForm.jugadores_ids,
      youtube_url: tareaForm.youtube_url.trim() || null,
    });
    setTareaModalOpen(false);
  }

  function toggleArrayVal(field, val) {
    setTareaForm((prev) => {
      const exists = prev[field].includes(val);
      return { ...prev, [field]: exists ? prev[field].filter((x) => x !== val) : [...prev[field], val] };
    });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="tgr-card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <LayoutGrid size={20} color="#2C5E53" />
          <div>
            <h1 style={{ margin: 0, fontSize: 18 }}>Pizarra Táctica y Base de Tareas</h1>
            <p style={{ margin: 0, fontSize: 12, color: '#5D8E82' }}>Konva Canvas, escenas/keyframes, formaciones, jugadores convocados y enlace a YouTube</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className={`tgr-btn ${subTab === 'pizarra' ? 'tgr-btn-primary' : ''}`} onClick={() => setSubTab('pizarra')}><LayoutGrid size={15} /> Pizarra</button>
          <button type="button" className={`tgr-btn ${subTab === 'tareas' ? 'tgr-btn-primary' : ''}`} onClick={() => setSubTab('tareas')}><CheckSquare size={15} /> Base de Tareas ({tareas.length})</button>
        </div>
      </div>

      {subTab === 'pizarra' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="tgr-card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <input type="text" value={tituloPizarra} onChange={(e) => setTituloPizarra(e.target.value)} placeholder="Título de la pizarra" style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #DCE4E0', minWidth: 180 }} />
            <select value={vistaCampo} onChange={(e) => setVistaCampo(e.target.value)} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #DCE4E0', background: '#FFFFFF' }}>
              <option value="completa_h">Cancha completa (Horizontal)</option>
              <option value="completa_v">Cancha completa (Vertical)</option>
              <option value="medio_campo">Medio campo</option>
              <option value="tercio_defensivo">Tercio defensivo</option>
              <option value="tercio_medio">Tercio medio</option>
              <option value="tercio_ataque">Tercio de ataque</option>
            </select>
            <select value={estiloTablero} onChange={(e) => setEstiloTablero(e.target.value)} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #DCE4E0', background: '#FFFFFF' }}>
              <option value="claro_menta">Claro / Menta (#F5F7F6 / #A5CEC2)</option>
              <option value="blanco_impresion">Blanco con líneas negras</option>
            </select>
            {Object.keys(FORMACIONES).map((formKey) => (
              <button key={formKey} type="button" className="tgr-btn tgr-btn-soft" onClick={() => pushHistory(buildFormation(formKey, lineColor), equipamiento, trazos)}>{formKey}</button>
            ))}
            <button type="button" className="tgr-btn" onClick={() => setMostrarRol((r) => !r)}>{mostrarRol ? 'Ocultar rol' : 'Mostrar rol'}</button>
            <button type="button" className="tgr-btn tgr-btn-primary" onClick={saveCurrentPizarra}>Guardar pizarra</button>
            <button type="button" className="tgr-btn" onClick={exportPng}><Download size={14} /> PNG</button>
          </div>

          <div className="tgr-card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            {[['mover','Mover'],['continua','Línea cont.'],['discontinua','Pase (---)'],['ondulada','Conducción (~)'],['flecha','Presión/Bloqueo'],['circulo','Círculo'],['triangulo','Triángulo'],['goma','Goma trazos']].map(([id, lbl]) => (
              <button key={id} type="button" className={`tgr-btn ${herramienta === id ? 'tgr-btn-primary' : ''}`} onClick={() => setHerramienta(id)}>
                {id === 'goma' && <Eraser size={13} />} {lbl}
              </button>
            ))}
            <button type="button" className="tgr-btn" onClick={handleUndo} disabled={!historyStack.length}><RotateCcw size={14} /></button>
            <button type="button" className="tgr-btn" onClick={handleRedo} disabled={!redoStack.length}><RotateCw size={14} /></button>
            <button type="button" className="tgr-btn tgr-btn-soft" onClick={handleSaveKeyframe}><Film size={14} /> Escena ({keyframes.length + 1})</button>
            {[['carriles_int','Carriles int.'],['carriles_ext','Carriles ext.'],['finalizacion','Zonas gol']].map(([k, lbl]) => (
              <button key={k} type="button" className={`tgr-btn ${overlays[k] ? 'tgr-btn-soft' : ''}`} onClick={() => setOverlays((o) => ({ ...o, [k]: !o[k] }))}>{lbl}</button>
            ))}
          </div>

          <div className="tgr-card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            <strong style={{ fontSize: 12 }}>Equipamiento:</strong>
            {[['cono','Cono'],['plato','Plato'],['pica','Pica'],['valla','Valla'],['porteria','Portería'],['escalera','Escalera'],['balon','Balón']].map(([t, lbl]) => (
              <button key={t} type="button" className="tgr-btn" style={{ padding: '5px 9px', fontSize: 12 }} onClick={() => addEquipItem(t)}>+ {lbl}</button>
            ))}
            {keyframes.map((kf) => (
              <button key={kf.id} type="button" className="tgr-btn tgr-btn-soft" style={{ padding: '5px 9px', fontSize: 12 }} onClick={() => applyKeyframe(kf)}>Paso {kf.paso}</button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 250px', gap: 12 }}>
            <div className="tgr-card" style={{ overflowX: 'auto', display: 'flex', justifyContent: 'center' }}>
              <Stage
                ref={stageRef}
                width={stageW}
                height={stageH}
                onMouseDown={handleStagePointerDown}
                onMouseMove={handleStagePointerMove}
                onMouseUp={handleStagePointerUp}
                onTouchStart={handleStagePointerDown}
                onTouchMove={handleStagePointerMove}
                onTouchEnd={handleStagePointerUp}
                style={{ border: `2px solid ${lineColor}`, borderRadius: 10, background: fieldBg }}
              >
                <Layer>
                  <Rect x={0} y={0} width={stageW} height={stageH} fill={fieldBg} />
                  <Rect x={16} y={16} width={stageW - 32} height={stageH - 32} stroke={lineColor} strokeWidth={2} />
                  <Line points={[stageW / 2, 16, stageW / 2, stageH - 16]} stroke={lineColor} strokeWidth={2} />
                  <Circle x={stageW / 2} y={stageH / 2} radius={Math.min(stageW, stageH) * 0.14} stroke={lineColor} strokeWidth={2} />
                  <Rect x={16} y={stageH * 0.25} width={Math.min(84, stageW * 0.14)} height={stageH * 0.5} stroke={lineColor} strokeWidth={1.5} />
                  <Rect x={stageW - 16 - Math.min(84, stageW * 0.14)} y={stageH * 0.25} width={Math.min(84, stageW * 0.14)} height={stageH * 0.5} stroke={lineColor} strokeWidth={1.5} />

                  {overlays.carriles_int && [0.36, 0.64].map((r) => (
                    <Rect key={`ci-${r}`} x={16} y={stageH * r - 18} width={stageW - 32} height={36} fill={zoneTint} stroke={lineColor} dash={[4, 4]} />
                  ))}
                  {overlays.carriles_ext && [0.16, 0.84].map((r) => (
                    <Rect key={`ce-${r}`} x={16} y={stageH * r - 16} width={stageW - 32} height={32} fill={zoneTint} stroke={lineColor} dash={[4, 4]} />
                  ))}
                  {overlays.finalizacion && (
                    <Rect x={stageW - 120} y={stageH * 0.2} width={104} height={stageH * 0.6} fill="rgba(93, 142, 130, 0.2)" stroke={lineColor} dash={[6, 4]} />
                  )}

                  {trazos.map((tr) => {
                    const common = {
                      key: tr.id,
                      stroke: tr.color || lineColor,
                      strokeWidth: 2.5,
                      onClick: () => {
                        if (herramienta === 'goma') {
                          pushHistory(fichas, equipamiento, trazos.filter((x) => x.id !== tr.id));
                        }
                      },
                    };
                    if (tr.kind === 'discontinua') return <Line {...common} points={tr.points} dash={[8, 6]} />;
                    if (tr.kind === 'flecha') return <Arrow {...common} points={tr.points} fill={tr.color || lineColor} pointerLength={8} pointerWidth={8} />;
                    if (tr.kind === 'circulo') {
                      const [x0, y0, x1, y1] = tr.points;
                      return <Circle {...common} x={x0} y={y0} radius={Math.max(12, Math.hypot(x1 - x0, y1 - y0))} fill={zoneTint} />;
                    }
                    if (tr.kind === 'triangulo') {
                      const [x0, y0, x1, y1] = tr.points;
                      return <RegularPolygon {...common} x={x0} y={y0} sides={3} radius={Math.max(16, Math.hypot(x1 - x0, y1 - y0))} fill={zoneTint} />;
                    }
                    return <Line {...common} points={tr.points} tension={tr.kind === 'ondulada' ? 0.45 : 0} />;
                  })}

                  {draftLine && (
                    draftLine.kind === 'flecha'
                      ? <Arrow points={draftLine.points} stroke={lineColor} fill={lineColor} strokeWidth={2.5} pointerLength={8} pointerWidth={8} />
                      : <Line points={draftLine.points} stroke={lineColor} strokeWidth={2.5} dash={draftLine.kind === 'discontinua' ? [8, 6] : undefined} />
                  )}

                  {equipamiento.map((eq) => (
                    <Group
                      key={eq.id}
                      x={eq.x}
                      y={eq.y}
                      draggable={herramienta === 'mover'}
                      onDragEnd={(e) => {
                        const next = equipamiento.map((item) => item.id === eq.id ? { ...item, x: e.target.x(), y: e.target.y() } : item);
                        setEquipamiento(next);
                      }}
                    >
                      <Circle radius={10} fill={eq.tipo === 'balon' ? '#FFFFFF' : '#A5CEC2'} stroke={lineColor} strokeWidth={2} />
                      <Text text={eq.tipo.slice(0, 2).toUpperCase()} fontSize={9} fontStyle="bold" fill="#182623" offsetX={6} offsetY={4} />
                    </Group>
                  ))}

                  {fichas.map((f) => (
                    <Group
                      key={f.id}
                      x={f.x}
                      y={f.y}
                      draggable={herramienta === 'mover'}
                      onDragEnd={(e) => {
                        const next = fichas.map((item) => item.id === f.id ? { ...item, x: e.target.x(), y: e.target.y() } : item);
                        setFichas(next);
                      }}
                    >
                      <Circle radius={15} fill={f.color || '#2C5E53'} stroke="#FFFFFF" strokeWidth={2} />
                      <Text text={f.dorsal || ''} fontSize={11} fontStyle="bold" fill="#FFFFFF" offsetX={f.dorsal?.length > 1 ? 6 : 3} offsetY={5} />
                      <Text text={`${f.nombre}${mostrarRol && f.rol ? ` (${f.rol})` : ''}`} fontSize={10} fontStyle="bold" fill="#182623" y={17} offsetX={18} />
                    </Group>
                  ))}
                </Layer>
              </Stage>
            </div>

            <div className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <h3 style={{ margin: 0, fontSize: 14 }}>Roster de Jugadores</h3>
              {jugadores.length === 0 ? (
                <p style={{ margin: 0, fontSize: 12, color: '#5D8E82' }}>Añade jugadores en Equipos para enviarlos al campo.</p>
              ) : (
                jugadores.map((j) => (
                  <button key={j.id} type="button" className="tgr-btn" style={{ justifyContent: 'space-between', padding: '6px 10px', fontSize: 12 }} onClick={() => addJugadorDesdeRoster(j)}>
                    <span>{j.dorsal ? `#${j.dorsal} ` : ''}{(j.nombre || '').toUpperCase()}</span>
                    <span>{j.posicion || '—'}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {subTab === 'tareas' && (
        <div className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ margin: 0, fontSize: 16 }}>Base de Tareas ({tareas.length})</h2>
            <button type="button" className="tgr-btn tgr-btn-primary" onClick={openNewTarea}><Plus size={15} /> Nueva tarea</button>
          </div>

          {tareas.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13, color: '#5D8E82' }}>Aún no hay tareas creadas en la biblioteca.</p>
          ) : (
            tareas.map((t) => {
              const eq = equipos.find((e) => e.id === t.equipo_id);
              return (
                <div key={t.id} style={{ padding: 12, borderRadius: 10, background: '#F5F7F6', border: '1px solid #DCE4E0', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{t.titulo}</div>
                    <div style={{ fontSize: 12, color: '#2C5E53', marginTop: 2 }}>
                      Tipo: <strong>{t.tipo_tarea}</strong> · Fases: <strong>{(t.fases_juego || []).join(', ')}</strong> · Zonas: <strong>{(t.zonas || []).join('-')}</strong>
                      {t.principio ? ` · Principio: ${t.principio}` : ''}
                      {eq?.nombre ? ` · Equipo: ${eq.nombre}` : ''}
                    </div>
                    {t.elementos_provocacion && <div style={{ fontSize: 12, marginTop: 4 }}>Provocación: {t.elementos_provocacion}</div>}
                    {t.youtube_url && (
                      <div style={{ fontSize: 12, marginTop: 4 }}>
                        <a href={t.youtube_url} target="_blank" rel="noreferrer" style={{ color: '#2C5E53', fontWeight: 600 }}>Ver video en YouTube</a>
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="tgr-btn" onClick={() => openEditTarea(t)}><Edit3 size={14} /> Editar</button>
                    <button type="button" className="tgr-btn tgr-btn-danger" onClick={() => onDeleteTarea?.(t.id)}><Trash2 size={14} /> Eliminar</button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tareaModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(24,38,35,0.45)', display: 'grid', placeItems: 'center', padding: 16, zIndex: 60, overflowY: 'auto' }}>
          <form onSubmit={handleSaveTareaSubmit} style={{ width: '100%', maxWidth: 560, background: '#FFFFFF', borderRadius: 14, padding: 20, border: '1px solid #DCE4E0', display: 'flex', flexDirection: 'column', gap: 10, maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ margin: 0 }}>{editingTareaId ? 'Editar tarea' : 'Nueva tarea'}</h3>
            <label style={{ fontSize: 12, fontWeight: 600 }}>Título de la tarea
              <input type="text" value={tareaForm.titulo} onChange={(e) => setTareaForm({ ...tareaForm, titulo: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0' }} />
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <label style={{ fontSize: 12, fontWeight: 600 }}>Tipo de tarea
                <select value={tareaForm.tipo_tarea} onChange={(e) => setTareaForm({ ...tareaForm, tipo_tarea: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0', background: '#FFFFFF' }}>
                  {TIPOS_TAREA.map(([id, lbl]) => <option key={id} value={id}>{lbl}</option>)}
                </select>
              </label>
              <label style={{ fontSize: 12, fontWeight: 600 }}>Equipo (opcional)
                <select value={tareaForm.equipo_id} onChange={(e) => setTareaForm({ ...tareaForm, equipo_id: e.target.value, jugadores_ids: [] })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0', background: '#FFFFFF' }}>
                  <option value="">Sin equipo</option>
                  {equipos.map((eq) => <option key={eq.id} value={eq.id}>{eq.nombre || 'Equipo sin nombre'}</option>)}
                </select>
              </label>
            </div>

            <div style={{ fontSize: 12, fontWeight: 600 }}>Fases de juego (1 o más)
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                {FASES_JUEGO.map(([id, lbl]) => (
                  <button key={id} type="button" className={`tgr-btn ${tareaForm.fases_juego.includes(id) ? 'tgr-btn-primary' : ''}`} style={{ padding: '5px 9px', fontSize: 11 }} onClick={() => toggleArrayVal('fases_juego', id)}>{lbl}</button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <label style={{ fontSize: 12, fontWeight: 600 }}>Principio (desplegable)
                <select value={tareaForm.principio} onChange={(e) => setTareaForm({ ...tareaForm, principio: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0', background: '#FFFFFF' }}>
                  <option value="">Seleccionar principio...</option>
                  {listaPrincipios.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </label>
              <label style={{ fontSize: 12, fontWeight: 600 }}>Añadir nuevo principio a la lista
                <input type="text" placeholder="Escribe y se guarda..." value={nuevoPrincipioInput} onChange={(e) => setNuevoPrincipioInput(e.target.value)} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0' }} />
              </label>
            </div>

            <div style={{ fontSize: 12, fontWeight: 600 }}>Zonas de interacción (A - B - C - D)
              <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                {ZONAS_OPCIONES.map((z) => (
                  <button key={z} type="button" className={`tgr-btn ${tareaForm.zonas.includes(z) ? 'tgr-btn-primary' : ''}`} style={{ padding: '5px 12px', fontSize: 12 }} onClick={() => toggleArrayVal('zonas', z)}>Zona {z}</button>
                ))}
              </div>
            </div>

            {jugadoresEquipo.length > 0 && (
              <div style={{ fontSize: 12, fontWeight: 600 }}>Jugadores seleccionados para la tarea ({tareaForm.jugadores_ids.length})
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                  {jugadoresEquipo.map((j) => {
                    const active = tareaForm.jugadores_ids.includes(j.id);
                    return (
                      <button key={j.id} type="button" className={`tgr-btn ${active ? 'tgr-btn-soft' : ''}`} style={{ padding: '4px 8px', fontSize: 11 }} onClick={() => toggleArrayVal('jugadores_ids', j.id)}>
                        {j.dorsal ? `#${j.dorsal} ` : ''}{(j.nombre || '').toUpperCase()}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <label style={{ fontSize: 12, fontWeight: 600 }}>Descripción de la tarea
              <textarea rows={2} value={tareaForm.descripcion} onChange={(e) => setTareaForm({ ...tareaForm, descripcion: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0' }} />
            </label>
            <label style={{ fontSize: 12, fontWeight: 600 }}>Elementos de provocación
              <textarea rows={2} value={tareaForm.elementos_provocacion} onChange={(e) => setTareaForm({ ...tareaForm, elementos_provocacion: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0' }} />
            </label>
            <label style={{ fontSize: 12, fontWeight: 600 }}>Enlace a YouTube de la tarea realizada (opcional)
              <input type="url" placeholder="https://www.youtube.com/watch?v=..." value={tareaForm.youtube_url} onChange={(e) => setTareaForm({ ...tareaForm, youtube_url: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0' }} />
            </label>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
              <button type="button" className="tgr-btn" onClick={() => setTareaModalOpen(false)}>Cancelar</button>
              <button type="submit" className="tgr-btn tgr-btn-primary">Guardar tarea</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

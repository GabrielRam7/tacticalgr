import React, { useMemo, useRef, useState } from 'react';
import {
  Stage,
  Layer,
  Rect,
  Line,
  Circle,
  RegularPolygon,
  Arc,
  Arrow,
  Text,
  Group,
  Shape,
} from 'react-konva';
import {
  LayoutGrid,
  CheckSquare,
  Plus,
  Edit3,
  Trash2,
  Download,
  RotateCcw,
  RotateCw,
  Eraser,
  Film,
} from 'lucide-react';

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
const POSICIONES_OPCIONES = ['POR', 'DFC', 'LD', 'LI', 'MCD', 'MC', 'MCO', 'EXT', 'DC'];

function CamisetaShape({ fill, stroke }) {
  return (
    <Shape
      sceneFunc={(context, shape) => {
        context.beginPath();
        context.moveTo(-10, -14);
        context.lineTo(10, -14);
        context.lineTo(18, -5);
        context.lineTo(13, 2);
        context.lineTo(10, -2);
        context.lineTo(10, 14);
        context.lineTo(-10, 14);
        context.lineTo(-10, -2);
        context.lineTo(-13, 2);
        context.lineTo(-18, -5);
        context.closePath();
        context.fillStrokeShape(shape);
      }}
      fill={fill}
      stroke={stroke}
      strokeWidth={2}
    />
  );
}

function SiluetaJugadorShape({ fill, stroke }) {
  return (
    <Group>
      <Circle cx={0} cy={-12} r={5.5} fill={fill} stroke={stroke} strokeWidth={1.8} />
      <Shape
        sceneFunc={(context, shape) => {
          context.beginPath();
          context.moveTo(-11, 14);
          context.quadraticCurveTo(-11, -3, 0, -4);
          context.quadraticCurveTo(11, -3, 11, 14);
          context.closePath();
          context.fillStrokeShape(shape);
        }}
        fill={fill}
        stroke={stroke}
        strokeWidth={1.8}
      />
    </Group>
  );
}

function BalonRealistaShape({ stroke }) {
  return (
    <Group>
      <Circle radius={10} fill="#FFFFFF" stroke={stroke} strokeWidth={2} />
      <RegularPolygon sides={5} radius={4.2} fill="#1A2421" stroke={stroke} strokeWidth={0.8} />
      {[0, 72, 144, 216, 288].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x1 = Math.cos(rad) * 4.2;
        const y1 = Math.sin(rad) * 4.2;
        const x2 = Math.cos(rad) * 9.5;
        const y2 = Math.sin(rad) * 9.5;
        return <Line key={deg} points={[x1, y1, x2, y2]} stroke="#1A2421" strokeWidth={1.3} />;
      })}
    </Group>
  );
}

function ArcoDetalle({ x, y, width, height, side = 'right', stroke }) {
  const dir = side === 'right' ? 1 : -1;
  const mouthX = side === 'right' ? x : x + width;
  const backX = mouthX + dir * Math.max(10, width * 0.72);
  const topY = y - 6;
  const botY = y + height + 6;
  const grid = [];

  for (let i = 1; i <= 4; i++) {
    const t = i / 5;
    const gx = mouthX + (backX - mouthX) * t;
    const gyTop = y + (topY - y) * t;
    const gyBot = (y + height) + (botY - (y + height)) * t;
    grid.push(
      <Line
        key={`g-v-${side}-${i}`}
        points={[gx, gyTop, gx, gyBot]}
        stroke={stroke}
        strokeWidth={0.75}
        opacity={0.5}
      />
    );
  }

  for (let j = 1; j <= 5; j++) {
    const t = j / 6;
    const fy = y + height * t;
    const by = topY + (botY - topY) * t;
    grid.push(
      <Line
        key={`g-h-${side}-${j}`}
        points={[mouthX, fy, backX, by]}
        stroke={stroke}
        strokeWidth={0.75}
        opacity={0.5}
      />
    );
  }

  return (
    <Group>
      {grid}
      <Line points={[mouthX, y, backX, topY]} stroke={stroke} strokeWidth={1.6} />
      <Line points={[mouthX, y + height, backX, botY]} stroke={stroke} strokeWidth={1.6} />
      <Line points={[backX, topY, backX, botY]} stroke={stroke} strokeWidth={2} />
      <Line points={[mouthX, y, mouthX, y + height]} stroke={stroke} strokeWidth={3} />
      <Circle cx={mouthX} cy={y} r={2.4} fill="#FFFFFF" stroke={stroke} strokeWidth={1.4} />
      <Circle cx={mouthX} cy={y + height} r={2.4} fill="#FFFFFF" stroke={stroke} strokeWidth={1.4} />
    </Group>
  );
}

function EquipamientoGraphic({ tipo, stroke }) {
  if (tipo === 'silueta') {
    return <SiluetaJugadorShape fill="#3B7A6A" stroke={stroke} />;
  }
  if (tipo === 'balon') {
    return <BalonRealistaShape stroke={stroke} />;
  }
  if (tipo === 'cono') {
    return (
      <Group>
        <RegularPolygon sides={3} radius={12} fill="#E67E22" stroke={stroke} strokeWidth={1.8} />
        <Text text="C" fontSize={8} fontStyle="bold" fill="#FFFFFF" offsetX={3} offsetY={1} />
      </Group>
    );
  }
  if (tipo === 'plato') {
    return (
      <Group>
        <Circle radius={9} fill="#F39C12" stroke={stroke} strokeWidth={1.8} />
        <Circle radius={3} fill={stroke} />
      </Group>
    );
  }
  if (tipo === 'pica') {
    return (
      <Group>
        <Line points={[-14, 0, 14, 0]} stroke="#D35400" strokeWidth={4} lineCap="round" />
        <Circle x={-14} radius={3} fill={stroke} />
        <Circle x={14} radius={3} fill={stroke} />
      </Group>
    );
  }
  if (tipo === 'valla') {
    return (
      <Group>
        <Rect x={-14} y={-7} width={28} height={14} stroke={stroke} strokeWidth={2} fill="rgba(44,94,83,0.12)" />
        <Line points={[-10, -7, -10, 7]} stroke={stroke} strokeWidth={1.5} />
        <Line points={[10, -7, 10, 7]} stroke={stroke} strokeWidth={1.5} />
      </Group>
    );
  }
  if (tipo === 'porteria') {
    return <ArcoDetalle x={-16} y={-11} width={32} height={22} side="right" stroke={stroke} />;
  }
  if (tipo === 'escalera') {
    return (
      <Group>
        <Rect x={-16} y={-6} width={32} height={12} stroke={stroke} strokeWidth={2} />
        {[-10, -3, 4, 11].map((px) => (
          <Line key={px} points={[px, -6, px, 6]} stroke={stroke} strokeWidth={1.5} />
        ))}
      </Group>
    );
  }
  return <BalonRealistaShape stroke={stroke} />;
}

export default function PizarraTareasModule({
  equipos = [],
  jugadores = [],
  tareas = [],
  principios = [],
  onSavePizarra,
  onSaveTarea,
  onDeleteTarea,
  onAddPrincipio,
}) {
  const stageRef = useRef(null);
  const [subTab, setSubTab] = useState('pizarra');

  const [tituloPizarra, setTituloPizarra] = useState('Pizarra Táctica');
  const [vistaCampo, setVistaCampo] = useState('completa');
  const [estiloTablero, setEstiloTablero] = useState('claro_menta');
  const [overlays, setOverlays] = useState({ carriles_int: false, carriles_ext: false });

  const [formaJugador, setFormaJugador] = useState('circulo');
  const [mostrarTextoInterior, setMostrarTextoInterior] = useState('funcion');
  const [mostrarNombreDebajo, setMostrarNombreDebajo] = useState(false);
  const [colorCampo, setColorCampo] = useState('#235347');
  const [colorPortero, setColorPortero] = useState('#D97706');

  const [herramienta, setHerramienta] = useState('mover');
  const [estiloLinea, setEstiloLinea] = useState('continua');
  const [conFlechaLinea, setConFlechaLinea] = useState(false);
  const [rellenarFigura, setRellenarFigura] = useState(true);

  const [selectedRef, setSelectedRef] = useState(null); // { kind: 'ficha' | 'equip' | 'trazo', id }

  const [equipoSeleccionadoId, setEquipoSeleccionadoId] = useState('');
  const [quickNombre, setQuickNombre] = useState('');
  const [quickFuncion, setQuickFuncion] = useState('MC');
  const [quickDorsal, setQuickDorsal] = useState('');

  const [fichas, setFichas] = useState([]);
  const [equipamiento, setEquipamiento] = useState([]);
  const [trazos, setTrazos] = useState([]);
  const [keyframes, setKeyframes] = useState([]);
  const [historyStack, setHistoryStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [draft, setDraft] = useState(null);

  const [savePizarraModalOpen, setSavePizarraModalOpen] = useState(false);
  const [pizarraTareaDraft, setPizarraTareaDraft] = useState({
    titulo: '',
    objetivos: '',
    tiempos: '',
    series: '',
    espacios: '',
    reglas_provocacion: '',
    tipo_tarea: 'juego_posicion',
    fases_juego: ['ataque_organizado'],
    principio: '',
    zonas: ['B'],
    equipo_id: '',
    youtube_url: '',
  });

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

  const isPrint = estiloTablero === 'blanco_impresion';
  const stageW = 640;
  const stageH = 420;
  const lineColor = isPrint ? '#111111' : '#235347';
  const fieldBg = isPrint ? '#FFFFFF' : '#DDECE5';
  const fillTint = isPrint ? 'rgba(0,0,0,0.12)' : 'rgba(203, 229, 221, 0.45)';

  const jugadoresDelEquipo = useMemo(() => {
    if (!equipoSeleccionadoId) return jugadores;
    return jugadores.filter((j) => j.equipo_id === equipoSeleccionadoId);
  }, [jugadores, equipoSeleccionadoId]);

  const listaPrincipios = useMemo(() => {
    const base = [
      'Amplitud y profundidad',
      'Progresión por carriles interiores',
      'Presión tras pérdida',
      'Basculación y compactidad',
    ];
    return Array.from(new Set([...base, ...principios.map((p) => p.nombre || p)]));
  }, [principios]);

  function commitState(nextFichas, nextEquip, nextTrazos) {
    setHistoryStack((h) => [...h.slice(-24), { fichas, equipamiento, trazos }]);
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

  function handleLimpiarTodo() {
    commitState([], [], []);
    setKeyframes([]);
    setSelectedRef(null);
    setDraft(null);
  }

  function handleRotarSeleccionado(deltaDeg = 15) {
    if (!selectedRef) return;
    if (selectedRef.kind === 'ficha') {
      const next = fichas.map((f) =>
        f.id === selectedRef.id ? { ...f, rotation: ((f.rotation || 0) + deltaDeg) % 360 } : f
      );
      commitState(next, equipamiento, trazos);
    } else if (selectedRef.kind === 'equip') {
      const next = equipamiento.map((eq) =>
        eq.id === selectedRef.id ? { ...eq, rotation: ((eq.rotation || 0) + deltaDeg) % 360 } : eq
      );
      commitState(fichas, next, trazos);
    } else if (selectedRef.kind === 'trazo') {
      const next = trazos.map((tr) =>
        tr.id === selectedRef.id ? { ...tr, rotation: ((tr.rotation || 0) + deltaDeg) % 360 } : tr
      );
      commitState(fichas, equipamiento, next);
    }
  }

  function buildFicha({ nombre, funcion, dorsal, idxOffset = 0 }) {
    const funcClean = (funcion || 'MC').toUpperCase();
    const isPor = funcClean === 'POR';
    return {
      id: `ficha-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      x: 150 + ((fichas.length + idxOffset) % 7) * 62,
      y: 125 + ((fichas.length + idxOffset) % 4) * 65,
      rotation: 0,
      nombre: (nombre || '').toUpperCase().trim(),
      funcion: funcClean,
      dorsal: dorsal !== undefined && dorsal !== null ? String(dorsal) : '',
      color: isPor ? colorPortero : colorCampo,
    };
  }

  function handleAddQuickJugador(e) {
    e.preventDefault();
    const f = buildFicha({ nombre: quickNombre, funcion: quickFuncion, dorsal: quickDorsal });
    commitState([...fichas, f], equipamiento, trazos);
    setSelectedRef({ kind: 'ficha', id: f.id });
    setQuickNombre('');
    setQuickDorsal('');
  }

  function handleAddJugadorDesdeRoster(jug) {
    const f = buildFicha({
      nombre: jug.nombre || '',
      funcion: jug.posicion || 'MC',
      dorsal: jug.dorsal ?? '',
    });
    commitState([...fichas, f], equipamiento, trazos);
    setSelectedRef({ kind: 'ficha', id: f.id });
  }

  function handleImportarEquipoCompleto() {
    if (!jugadoresDelEquipo.length) return;
    const nuevas = jugadoresDelEquipo.map((jug, i) =>
      buildFicha({
        nombre: jug.nombre || '',
        funcion: jug.posicion || 'MC',
        dorsal: jug.dorsal ?? '',
        idxOffset: i,
      })
    );
    commitState([...fichas, ...nuevas], equipamiento, trazos);
  }

  function handleAddEquip(tipo) {
    const item = {
      id: `eq-${tipo}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      tipo,
      x: 130 + (equipamiento.length % 6) * 75,
      y: 110 + (equipamiento.length % 3) * 85,
      rotation: 0,
    };
    commitState(fichas, [...equipamiento, item], trazos);
    setSelectedRef({ kind: 'equip', id: item.id });
  }

  function getPointerPos(e) {
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return null;
    return { x: Math.round(pos.x), y: Math.round(pos.y) };
  }

  function handleStagePointerDown(e) {
    if (herramienta === 'mover' || herramienta === 'borrador') return;
    const pos = getPointerPos(e);
    if (!pos) return;
    setDraft({
      kind: herramienta,
      points: [pos.x, pos.y, pos.x, pos.y],
      estiloLinea,
      conFlechaLinea,
      rellenarFigura,
    });
  }

  function handleStagePointerMove(e) {
    if (!draft) return;
    const pos = getPointerPos(e);
    if (!pos) return;
    const [x0, y0] = draft.points;
    setDraft({ ...draft, points: [x0, y0, pos.x, pos.y] });
  }

  function handleStagePointerUp() {
    if (!draft) return;
    const [x0, y0, x1, y1] = draft.points;
    const dist = Math.hypot(x1 - x0, y1 - y0);
    setDraft(null);
    if (dist < 4) return;
    const newTrazo = {
      id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      ...draft,
      rotation: 0,
      color: lineColor,
    };
    commitState(fichas, equipamiento, [...trazos, newTrazo]);
    setSelectedRef({ kind: 'trazo', id: newTrazo.id });
  }

  function describeDraftSize(d) {
    if (!d) return '';
    const [x0, y0, x1, y1] = d.points;
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const rad = Math.round(Math.hypot(x1 - x0, y1 - y0));
    if (d.kind === 'circulo') return `Radio: ${rad} px`;
    if (d.kind === 'triangulo') return `Radio: ${rad} px`;
    if (d.kind === 'cuadrado') {
      const lado = Math.round(Math.max(dx, dy));
      return `Lado: ${lado} × ${lado} px`;
    }
    if (d.kind === 'rectangulo') return `Ancho × Alto: ${dx} × ${dy} px`;
    return `Longitud: ${rad} px`;
  }

  function borrarElementoPorId(kind, id) {
    if (selectedRef?.kind === kind && selectedRef?.id === id) setSelectedRef(null);
    if (kind === 'ficha') {
      commitState(fichas.filter((f) => f.id !== id), equipamiento, trazos);
    } else if (kind === 'equip') {
      commitState(fichas, equipamiento.filter((eq) => eq.id !== id), trazos);
    } else if (kind === 'trazo') {
      commitState(fichas, equipamiento, trazos.filter((tr) => tr.id !== id));
    }
  }

  function handleSaveKeyframe() {
    setKeyframes((k) => [
      ...k,
      {
        id: `kf-${Date.now()}`,
        paso: k.length + 1,
        fichas: JSON.parse(JSON.stringify(fichas)),
        equipamiento: JSON.parse(JSON.stringify(equipamiento)),
        trazos: JSON.parse(JSON.stringify(trazos)),
      },
    ]);
  }

  function applyKeyframe(kf) {
    commitState(kf.fichas || [], kf.equipamiento || [], kf.trazos || []);
  }

  function exportPng() {
    const uri = stageRef.current?.toDataURL({ pixelRatio: 2 });
    if (!uri) return;
    const link = document.createElement('a');
    link.download = `${(tituloPizarra || 'pizarra-tacticalgr').toLowerCase().replace(/\s+/g, '-')}.png`;
    link.href = uri;
    link.click();
  }

  function abrirModalGuardarPizarraComoTarea() {
    setPizarraTareaDraft({
      titulo: tituloPizarra || 'Tarea desde Pizarra',
      objetivos: '',
      tiempos: '',
      series: '',
      espacios: '',
      reglas_provocacion: '',
      tipo_tarea: 'juego_posicion',
      fases_juego: ['ataque_organizado'],
      principio: listaPrincipios[0] || '',
      zonas: ['B'],
      equipo_id: equipoSeleccionadoId || '',
      youtube_url: '',
    });
    setSavePizarraModalOpen(true);
  }

  async function confirmarGuardarPizarraEnTareas(e) {
    e.preventDefault();
    const imagenUri = stageRef.current?.toDataURL({ pixelRatio: 1.5 }) || null;
    const pizarraData = {
      titulo: pizarraTareaDraft.titulo.trim() || tituloPizarra || 'Pizarra sin título',
      vista_campo: vistaCampo,
      estilo_tablero: estiloTablero,
      overlays,
      keyframes,
      elementos_actuales: {
        fichas,
        equipamiento,
        trazos,
        formaJugador,
        mostrarTextoInterior,
        mostrarNombreDebajo,
      },
      imagen_url: imagenUri,
    };

    await onSavePizarra?.(pizarraData);

    const resumenPartes = [
      pizarraTareaDraft.objetivos ? `Objetivos: ${pizarraTareaDraft.objetivos}` : '',
      pizarraTareaDraft.tiempos ? `Tiempos: ${pizarraTareaDraft.tiempos}` : '',
      pizarraTareaDraft.series ? `Series: ${pizarraTareaDraft.series}` : '',
      pizarraTareaDraft.espacios ? `Espacios: ${pizarraTareaDraft.espacios}` : '',
    ].filter(Boolean);

    await onSaveTarea?.({
      titulo: pizarraTareaDraft.titulo.trim() || tituloPizarra || 'Tarea desde Pizarra',
      equipo_id: pizarraTareaDraft.equipo_id || null,
      tipo_tarea: pizarraTareaDraft.tipo_tarea,
      fases_juego: pizarraTareaDraft.fases_juego,
      principio: pizarraTareaDraft.principio || null,
      zonas: pizarraTareaDraft.zonas,
      objetivos: pizarraTareaDraft.objetivos.trim() || null,
      tiempos: pizarraTareaDraft.tiempos.trim() || null,
      series: pizarraTareaDraft.series.trim() || null,
      espacios: pizarraTareaDraft.espacios.trim() || null,
      elementos_provocacion: pizarraTareaDraft.reglas_provocacion.trim() || null,
      descripcion: resumenPartes.join(' · ') || null,
      pizarra_data: pizarraData,
      imagen_pizarra: imagenUri,
      youtube_url: pizarraTareaDraft.youtube_url.trim() || null,
    });

    setSavePizarraModalOpen(false);
    setSubTab('tareas');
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

  function renderCampoLineas() {
    const padX = 28;
    const padY = 24;
    const w = stageW - padX * 2;
    const h = stageH - padY * 2;
    const midX = stageW / 2;
    const midY = stageH / 2;

    if (vistaCampo === 'sin_lineas') {
      return (
        <Group>
          <Rect x={padX} y={padY} width={w} height={h} stroke={lineColor} strokeWidth={2.4} />
        </Group>
      );
    }

    if (vistaCampo === 'medio_campo') {
      return (
        <Group>
          <Rect x={padX} y={padY} width={w} height={h} stroke={lineColor} strokeWidth={2.2} />
          <Line points={[padX, midY, stageW - padX, midY]} stroke={lineColor} strokeWidth={2} />
          <Circle x={padX} y={midY} radius={68} stroke={lineColor} strokeWidth={2} />
          <Rect x={stageW - padX - 96} y={midY - 90} width={96} height={180} stroke={lineColor} strokeWidth={1.8} />
          <Rect x={stageW - padX - 36} y={midY - 46} width={36} height={92} stroke={lineColor} strokeWidth={1.6} />
          <ArcoDetalle x={stageW - padX} y={midY - 28} width={16} height={56} side="right" stroke={lineColor} />
        </Group>
      );
    }

    return (
      <Group>
        <Rect x={padX} y={padY} width={w} height={h} stroke={lineColor} strokeWidth={2.2} />
        <Line points={[midX, padY, midX, stageH - padY]} stroke={lineColor} strokeWidth={2} />
        <Circle x={midX} y={midY} radius={60} stroke={lineColor} strokeWidth={2} />
        <Circle x={midX} y={midY} radius={3.2} fill={lineColor} />

        {/* Esquinas */}
        <Arc x={padX} y={padY} innerRadius={0} outerRadius={10} angle={90} rotation={0} stroke={lineColor} strokeWidth={1.6} />
        <Arc x={stageW - padX} y={padY} innerRadius={0} outerRadius={10} angle={90} rotation={90} stroke={lineColor} strokeWidth={1.6} />
        <Arc x={stageW - padX} y={stageH - padY} innerRadius={0} outerRadius={10} angle={90} rotation={180} stroke={lineColor} strokeWidth={1.6} />
        <Arc x={padX} y={stageH - padY} innerRadius={0} outerRadius={10} angle={90} rotation={270} stroke={lineColor} strokeWidth={1.6} />

        {/* Área grande, área chica, manchón penal y arco del área izquierda */}
        <Rect x={padX} y={midY - 96} width={96} height={192} stroke={lineColor} strokeWidth={1.9} />
        <Rect x={padX} y={midY - 48} width={38} height={96} stroke={lineColor} strokeWidth={1.7} />
        <Circle x={padX + 66} y={midY} radius={2.6} fill={lineColor} />
        <Arc x={padX + 66} y={midY} innerRadius={42} outerRadius={42} angle={76} rotation={-38} stroke={lineColor} strokeWidth={1.8} />
        <ArcoDetalle x={padX - 18} y={midY - 26} width={18} height={52} side="left" stroke={lineColor} />

        {/* Área grande, área chica, manchón penal y arco del área derecha */}
        <Rect x={stageW - padX - 96} y={midY - 96} width={96} height={192} stroke={lineColor} strokeWidth={1.9} />
        <Rect x={stageW - padX - 38} y={midY - 48} width={38} height={96} stroke={lineColor} strokeWidth={1.7} />
        <Circle x={stageW - padX - 66} y={midY} radius={2.6} fill={lineColor} />
        <Arc x={stageW - padX - 66} y={midY} innerRadius={42} outerRadius={42} angle={76} rotation={142} stroke={lineColor} strokeWidth={1.8} />
        <ArcoDetalle x={stageW - padX} y={midY - 26} width={18} height={52} side="right" stroke={lineColor} />
      </Group>
    );
  }

  function renderTrazo(tr) {
    const [x0, y0, x1, y1] = tr.points;
    const stroke = tr.color || lineColor;
    const dash = tr.estiloLinea === 'segmentada' ? [8, 6] : undefined;
    const fill = tr.rellenarFigura ? fillTint : undefined;
    const isSel = selectedRef?.kind === 'trazo' && selectedRef?.id === tr.id;

    const handleClickTrazo = () => {
      if (herramienta === 'borrador') {
        borrarElementoPorId('trazo', tr.id);
      } else {
        setSelectedRef({ kind: 'trazo', id: tr.id });
      }
    };

    const common = {
      key: tr.id,
      rotation: tr.rotation || 0,
      stroke: isSel ? '#0D6EFD' : stroke,
      strokeWidth: isSel ? 3 : 2.5,
      onClick: handleClickTrazo,
      onTap: handleClickTrazo,
    };

    if (tr.kind === 'pase') {
      return (
        <Arrow
          {...common}
          points={[x0, y0, x1, y1]}
          fill={isSel ? '#0D6EFD' : stroke}
          pointerLength={9}
          pointerWidth={9}
        />
      );
    }

    if (tr.kind === 'linea') {
      if (tr.conFlechaLinea) {
        return (
          <Arrow
            {...common}
            points={[x0, y0, x1, y1]}
            dash={dash}
            fill={isSel ? '#0D6EFD' : stroke}
            pointerLength={9}
            pointerWidth={9}
          />
        );
      }
      return <Line {...common} points={[x0, y0, x1, y1]} dash={dash} />;
    }

    if (tr.kind === 'circulo') {
      const r = Math.max(10, Math.round(Math.hypot(x1 - x0, y1 - y0)));
      return <Circle {...common} x={x0} y={y0} radius={r} fill={fill} />;
    }

    if (tr.kind === 'triangulo') {
      const r = Math.max(14, Math.round(Math.hypot(x1 - x0, y1 - y0)));
      return <RegularPolygon {...common} x={x0} y={y0} sides={3} radius={r} fill={fill} />;
    }

    if (tr.kind === 'cuadrado') {
      const lado = Math.max(16, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      const rx = x1 >= x0 ? x0 : x0 - lado;
      const ry = y1 >= y0 ? y0 : y0 - lado;
      return <Rect {...common} x={rx} y={ry} width={lado} height={lado} fill={fill} />;
    }

    if (tr.kind === 'rectangulo') {
      return (
        <Rect
          {...common}
          x={Math.min(x0, x1)}
          y={Math.min(y0, y1)}
          width={Math.max(16, Math.abs(x1 - x0))}
          height={Math.max(12, Math.abs(y1 - y0))}
          fill={fill}
        />
      );
    }

    return null;
  }

  function renderDraft() {
    if (!draft) return null;
    const [x0, y0, x1, y1] = draft.points;
    const dash = draft.estiloLinea === 'segmentada' ? [8, 6] : undefined;
    const fill = draft.rellenarFigura ? fillTint : undefined;

    if (draft.kind === 'pase') {
      return <Arrow points={[x0, y0, x1, y1]} stroke={lineColor} fill={lineColor} strokeWidth={2.5} pointerLength={9} pointerWidth={9} />;
    }
    if (draft.kind === 'linea') {
      if (draft.conFlechaLinea) {
        return <Arrow points={[x0, y0, x1, y1]} stroke={lineColor} fill={lineColor} strokeWidth={2.5} dash={dash} pointerLength={9} pointerWidth={9} />;
      }
      return <Line points={[x0, y0, x1, y1]} stroke={lineColor} strokeWidth={2.5} dash={dash} />;
    }
    if (draft.kind === 'circulo') {
      const r = Math.max(10, Math.round(Math.hypot(x1 - x0, y1 - y0)));
      return <Circle x={x0} y={y0} radius={r} stroke={lineColor} strokeWidth={2.2} fill={fill} />;
    }
    if (draft.kind === 'triangulo') {
      const r = Math.max(14, Math.round(Math.hypot(x1 - x0, y1 - y0)));
      return <RegularPolygon x={x0} y={y0} sides={3} radius={r} stroke={lineColor} strokeWidth={2.2} fill={fill} />;
    }
    if (draft.kind === 'cuadrado') {
      const lado = Math.max(16, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      const rx = x1 >= x0 ? x0 : x0 - lado;
      const ry = y1 >= y0 ? y0 : y0 - lado;
      return <Rect x={rx} y={ry} width={lado} height={lado} stroke={lineColor} strokeWidth={2.2} fill={fill} />;
    }
    if (draft.kind === 'rectangulo') {
      return (
        <Rect
          x={Math.min(x0, x1)}
          y={Math.min(y0, y1)}
          width={Math.max(16, Math.abs(x1 - x0))}
          height={Math.max(12, Math.abs(y1 - y0))}
          stroke={lineColor}
          strokeWidth={2.2}
          fill={fill}
        />
      );
    }
    return null;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div
        className="tgr-card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <LayoutGrid size={20} color="#235347" />
          <div>
            <h1 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>Pizarra Táctica y Base de Tareas</h1>
            <p style={{ margin: 0, fontSize: 12.5, color: '#436159' }}>
              Arcos detallados, campo delimitado, silueta, balón realista, rotación y guardado en Tareas
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`tgr-btn ${subTab === 'pizarra' ? 'tgr-btn-primary' : ''}`}
            onClick={() => setSubTab('pizarra')}
          >
            <LayoutGrid size={15} /> Pizarra
          </button>
          <button
            type="button"
            className={`tgr-btn ${subTab === 'tareas' ? 'tgr-btn-primary' : ''}`}
            onClick={() => setSubTab('tareas')}
          >
            <CheckSquare size={15} /> Tareas ({tareas.length})
          </button>
        </div>
      </div>

      {subTab === 'pizarra' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="tgr-card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <input
              type="text"
              value={tituloPizarra}
              onChange={(e) => setTituloPizarra(e.target.value)}
              placeholder="Nombre de la pizarra / tarea"
              style={{ padding: '7px 10px', borderRadius: 8, minWidth: 165 }}
            />

            <select
              value={vistaCampo}
              onChange={(e) => setVistaCampo(e.target.value)}
              style={{ padding: '7px 10px', borderRadius: 8 }}
            >
              <option value="completa">Campo completo</option>
              <option value="medio_campo">Media cancha</option>
              <option value="sin_lineas">Campo sin líneas (delimitado)</option>
            </select>

            <select
              value={estiloTablero}
              onChange={(e) => setEstiloTablero(e.target.value)}
              style={{ padding: '7px 10px', borderRadius: 8 }}
            >
              <option value="claro_menta">Claro / Menta</option>
              <option value="blanco_impresion">Blanco con líneas negras</option>
            </select>

            <button
              type="button"
              className={`tgr-btn ${overlays.carriles_int ? 'tgr-btn-soft' : ''}`}
              onClick={() => setOverlays((o) => ({ ...o, carriles_int: !o.carriles_int }))}
            >
              Carriles int.
            </button>
            <button
              type="button"
              className={`tgr-btn ${overlays.carriles_ext ? 'tgr-btn-soft' : ''}`}
              onClick={() => setOverlays((o) => ({ ...o, carriles_ext: !o.carriles_ext }))}
            >
              Carriles ext.
            </button>

            <button type="button" className="tgr-btn tgr-btn-primary" onClick={abrirModalGuardarPizarraComoTarea}>
              Guardar pizarra en Tareas
            </button>
            <button type="button" className="tgr-btn" onClick={exportPng}>
              <Download size={14} /> PNG
            </button>
            <button type="button" className="tgr-btn tgr-btn-danger" onClick={handleLimpiarTodo}>
              Limpiar todo
            </button>
          </div>

          <div className="tgr-card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            {[
              ['mover', 'Mover / Seleccionar'],
              ['pase', 'Pase (→)'],
              ['linea', 'Línea'],
              ['circulo', 'Círculo'],
              ['triangulo', 'Triángulo'],
              ['cuadrado', 'Cuadrado'],
              ['rectangulo', 'Rectángulo'],
              ['borrador', 'Borrador'],
            ].map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                className={`tgr-btn ${herramienta === id ? 'tgr-btn-primary' : ''}`}
                style={{ padding: '6px 10px', fontSize: 12 }}
                onClick={() => setHerramienta(id)}
              >
                {id === 'borrador' && <Eraser size={13} />} {lbl}
              </button>
            ))}

            <button
              type="button"
              className="tgr-btn tgr-btn-soft"
              style={{ padding: '6px 10px', fontSize: 12 }}
              disabled={!selectedRef}
              onClick={() => handleRotarSeleccionado(15)}
              title="Rotar elemento seleccionado (+15°)"
            >
              <RotateCw size={13} /> Rotar elemento
            </button>

            {herramienta === 'linea' && (
              <>
                <select
                  value={estiloLinea}
                  onChange={(e) => setEstiloLinea(e.target.value)}
                  style={{ padding: '6px 8px', borderRadius: 8, fontSize: 12 }}
                >
                  <option value="continua">Línea continua</option>
                  <option value="segmentada">Línea segmentada</option>
                </select>
                <button
                  type="button"
                  className={`tgr-btn ${conFlechaLinea ? 'tgr-btn-soft' : ''}`}
                  style={{ padding: '6px 9px', fontSize: 12 }}
                  onClick={() => setConFlechaLinea((v) => !v)}
                >
                  {conFlechaLinea ? 'Flecha final: SÍ' : 'Flecha final: NO'}
                </button>
              </>
            )}

            {['circulo', 'triangulo', 'cuadrado', 'rectangulo'].includes(herramienta) && (
              <button
                type="button"
                className={`tgr-btn ${rellenarFigura ? 'tgr-btn-soft' : ''}`}
                style={{ padding: '6px 9px', fontSize: 12 }}
                onClick={() => setRellenarFigura((r) => !r)}
              >
                {rellenarFigura ? 'Marcar zona (relleno)' : 'Interior vacío'}
              </button>
            )}

            <button type="button" className="tgr-btn" onClick={handleUndo} disabled={!historyStack.length} title="Deshacer">
              <RotateCcw size={14} />
            </button>
            <button type="button" className="tgr-btn" onClick={handleRedo} disabled={!redoStack.length} title="Rehacer">
              <RotateCw size={14} />
            </button>
            <button type="button" className="tgr-btn tgr-btn-soft" onClick={handleSaveKeyframe}>
              <Film size={14} /> Escena ({keyframes.length + 1})
            </button>

            {draft && (
              <span
                style={{
                  marginLeft: 'auto',
                  padding: '4px 10px',
                  borderRadius: 6,
                  background: '#CBE5DD',
                  border: '1px solid #235347',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {describeDraftSize(draft)}
              </span>
            )}
          </div>

          <div className="tgr-card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
              Ficha:
              <select
                value={formaJugador}
                onChange={(e) => setFormaJugador(e.target.value)}
                style={{ padding: '5px 8px', borderRadius: 8, fontSize: 12 }}
              >
                <option value="circulo">Círculo</option>
                <option value="camiseta">Camiseta</option>
              </select>
            </label>

            <label style={{ fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
              Interior:
              <select
                value={mostrarTextoInterior}
                onChange={(e) => setMostrarTextoInterior(e.target.value)}
                style={{ padding: '5px 8px', borderRadius: 8, fontSize: 12 }}
              >
                <option value="funcion">Función (ej. LD, POR)</option>
                <option value="dorsal">Número / Dorsal</option>
              </select>
            </label>

            <button
              type="button"
              className={`tgr-btn ${mostrarNombreDebajo ? 'tgr-btn-soft' : ''}`}
              style={{ padding: '5px 9px', fontSize: 12 }}
              onClick={() => setMostrarNombreDebajo((n) => !n)}
            >
              {mostrarNombreDebajo ? 'Nombre debajo: SÍ' : 'Nombre debajo: NO'}
            </button>

            <label style={{ fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
              Campo:
              <input
                type="color"
                value={colorCampo}
                onChange={(e) => setColorCampo(e.target.value)}
                style={{ width: 32, height: 28, padding: 1, borderRadius: 6 }}
              />
            </label>

            <label style={{ fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
              Portero:
              <input
                type="color"
                value={colorPortero}
                onChange={(e) => setColorPortero(e.target.value)}
                style={{ width: 32, height: 28, padding: 1, borderRadius: 6 }}
              />
            </label>

            <span style={{ borderLeft: '1px solid #8CA69E', height: 20 }} />

            {[
              ['silueta', 'Silueta'],
              ['balon', 'Balón'],
              ['cono', 'Cono'],
              ['plato', 'Plato'],
              ['pica', 'Pica'],
              ['valla', 'Valla'],
              ['porteria', 'Arco/Portería'],
              ['escalera', 'Escalera'],
            ].map(([t, lbl]) => (
              <button
                key={t}
                type="button"
                className="tgr-btn"
                style={{ padding: '5px 8px', fontSize: 12 }}
                onClick={() => handleAddEquip(t)}
              >
                + {lbl}
              </button>
            ))}

            {keyframes.map((kf) => (
              <button
                key={kf.id}
                type="button"
                className="tgr-btn tgr-btn-soft"
                style={{ padding: '5px 8px', fontSize: 12 }}
                onClick={() => applyKeyframe(kf)}
              >
                Escena {kf.paso}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 275px', gap: 12 }}>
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
                style={{ border: `2px solid ${lineColor}`, borderRadius: 12, background: fieldBg }}
              >
                <Layer>
                  <Rect x={0} y={0} width={stageW} height={stageH} fill={fieldBg} />
                  {renderCampoLineas()}

                  {overlays.carriles_int &&
                    [130, 290].map((cy) => (
                      <Rect
                        key={`ci-${cy}`}
                        x={28}
                        y={cy - 22}
                        width={stageW - 56}
                        height={44}
                        fill={fillTint}
                        stroke={lineColor}
                        dash={[5, 4]}
                      />
                    ))}

                  {overlays.carriles_ext &&
                    [64, 356].map((ce) => (
                      <Rect
                        key={`ce-${ce}`}
                        x={28}
                        y={ce - 18}
                        width={stageW - 56}
                        height={36}
                        fill={fillTint}
                        stroke={lineColor}
                        dash={[5, 4]}
                      />
                    ))}

                  {trazos.map(renderTrazo)}
                  {renderDraft()}

                  {equipamiento.map((eq) => {
                    const isSel = selectedRef?.kind === 'equip' && selectedRef?.id === eq.id;
                    return (
                      <Group
                        key={eq.id}
                        x={eq.x}
                        y={eq.y}
                        rotation={eq.rotation || 0}
                        draggable={herramienta === 'mover'}
                        onClick={() => {
                          if (herramienta === 'borrador') borrarElementoPorId('equip', eq.id);
                          else setSelectedRef({ kind: 'equip', id: eq.id });
                        }}
                        onTap={() => {
                          if (herramienta === 'borrador') borrarElementoPorId('equip', eq.id);
                          else setSelectedRef({ kind: 'equip', id: eq.id });
                        }}
                        onDragEnd={(e) => {
                          const next = equipamiento.map((item) =>
                            item.id === eq.id ? { ...item, x: e.target.x(), y: e.target.y() } : item
                          );
                          setEquipamiento(next);
                        }}
                      >
                        {isSel && (
                          <Circle radius={18} stroke="#0D6EFD" strokeWidth={1.6} dash={[4, 3]} />
                        )}
                        <EquipamientoGraphic tipo={eq.tipo} stroke={lineColor} />
                      </Group>
                    );
                  })}

                  {fichas.map((f) => {
                    const isPor = (f.funcion || '').toUpperCase() === 'POR';
                    const fillFicha = f.color || (isPor ? colorPortero : colorCampo);
                    const textoCentro =
                      mostrarTextoInterior === 'dorsal'
                        ? f.dorsal || f.funcion || ''
                        : f.funcion || f.dorsal || '';
                    const nombreUpper = (f.nombre || '').toUpperCase();
                    const isSel = selectedRef?.kind === 'ficha' && selectedRef?.id === f.id;

                    return (
                      <Group
                        key={f.id}
                        x={f.x}
                        y={f.y}
                        rotation={f.rotation || 0}
                        draggable={herramienta === 'mover'}
                        onClick={() => {
                          if (herramienta === 'borrador') borrarElementoPorId('ficha', f.id);
                          else setSelectedRef({ kind: 'ficha', id: f.id });
                        }}
                        onTap={() => {
                          if (herramienta === 'borrador') borrarElementoPorId('ficha', f.id);
                          else setSelectedRef({ kind: 'ficha', id: f.id });
                        }}
                        onDragEnd={(e) => {
                          const next = fichas.map((item) =>
                            item.id === f.id ? { ...item, x: e.target.x(), y: e.target.y() } : item
                          );
                          setFichas(next);
                        }}
                      >
                        {isSel && (
                          <Circle radius={21} stroke="#0D6EFD" strokeWidth={2} dash={[4, 3]} />
                        )}
                        {formaJugador === 'camiseta' ? (
                          <CamisetaShape fill={fillFicha} stroke="#FFFFFF" />
                        ) : (
                          <Circle radius={16} fill={fillFicha} stroke="#FFFFFF" strokeWidth={2} />
                        )}

                        <Text
                          text={textoCentro}
                          fontSize={10}
                          fontStyle="bold"
                          fill="#FFFFFF"
                          width={32}
                          align="center"
                          offsetX={16}
                          offsetY={5}
                        />

                        {mostrarNombreDebajo && nombreUpper && (
                          <Group y={20}>
                            <Rect
                              x={-36}
                              y={0}
                              width={72}
                              height={16}
                              fill="#FFFFFF"
                              stroke="#11221E"
                              strokeWidth={1.2}
                              cornerRadius={3}
                            />
                            <Text
                              text={nombreUpper}
                              x={-36}
                              y={3}
                              width={72}
                              align="center"
                              fontSize={9}
                              fontStyle="bold"
                              fill="#11221E"
                            />
                          </Group>
                        )}
                      </Group>
                    );
                  })}
                </Layer>
              </Stage>
            </div>

            <div className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h3 style={{ margin: 0, fontSize: 14 }}>Agregar jugador a la pizarra</h3>

              <form onSubmit={handleAddQuickJugador} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <input
                  type="text"
                  placeholder="NOMBRE (OPCIONAL)"
                  value={quickNombre}
                  onChange={(e) => setQuickNombre(e.target.value.toUpperCase())}
                  style={{ padding: 6, borderRadius: 7, fontSize: 12 }}
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 72px', gap: 6 }}>
                  <select
                    value={quickFuncion}
                    onChange={(e) => setQuickFuncion(e.target.value)}
                    style={{ padding: 6, borderRadius: 7, fontSize: 12 }}
                  >
                    {POSICIONES_OPCIONES.map((pos) => (
                      <option key={pos} value={pos}>
                        {pos}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    placeholder="N°"
                    value={quickDorsal}
                    onChange={(e) => setQuickDorsal(e.target.value)}
                    style={{ padding: 6, borderRadius: 7, fontSize: 12 }}
                  />
                </div>
                <button type="submit" className="tgr-btn tgr-btn-primary" style={{ padding: '6px 10px', fontSize: 12 }}>
                  + Poner jugador en campo
                </button>
              </form>

              <div style={{ borderTop: '1px solid #C4D4CE', paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 12, fontWeight: 700 }}>
                  Incorporar desde equipo:
                  <select
                    value={equipoSeleccionadoId}
                    onChange={(e) => setEquipoSeleccionadoId(e.target.value)}
                    style={{ width: '100%', marginTop: 4, padding: 6, borderRadius: 7, fontSize: 12 }}
                  >
                    <option value="">Todos los jugadores</option>
                    {equipos.map((eq) => (
                      <option key={eq.id} value={eq.id}>
                        {eq.nombre || 'Equipo sin nombre'}
                      </option>
                    ))}
                  </select>
                </label>

                {jugadoresDelEquipo.length > 0 && (
                  <button
                    type="button"
                    className="tgr-btn tgr-btn-soft"
                    style={{ padding: '5px 8px', fontSize: 11 }}
                    onClick={handleImportarEquipoCompleto}
                  >
                    Incorporar todos ({jugadoresDelEquipo.length})
                  </button>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, maxHeight: 190, overflowY: 'auto' }}>
                  {jugadoresDelEquipo.map((j) => (
                    <button
                      key={j.id}
                      type="button"
                      className="tgr-btn"
                      style={{ justifyContent: 'space-between', padding: '5px 8px', fontSize: 11 }}
                      onClick={() => handleAddJugadorDesdeRoster(j)}
                    >
                      <span>
                        {j.dorsal ? `#${j.dorsal} ` : ''}
                        {(j.nombre || 'JUGADOR').toUpperCase()}
                      </span>
                      <strong>{j.posicion || 'MC'}</strong>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {savePizarraModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(17, 34, 30, 0.55)',
            display: 'grid',
            placeItems: 'center',
            padding: 16,
            zIndex: 75,
            overflowY: 'auto',
          }}
        >
          <form
            onSubmit={confirmarGuardarPizarraEnTareas}
            style={{
              width: '100%',
              maxWidth: 560,
              background: '#FFFFFF',
              borderRadius: 14,
              padding: 20,
              border: '2px solid #235347',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <h3 style={{ margin: 0 }}>Guardar pizarra en base de Tareas</h3>
            <p style={{ margin: 0, fontSize: 12, color: '#436159' }}>
              Completa los parámetros de la tarea antes de guardarla en <strong>Tareas</strong>.
            </p>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Nombre / Título de la tarea
              <input
                type="text"
                value={pizarraTareaDraft.titulo}
                onChange={(e) => setPizarraTareaDraft({ ...pizarraTareaDraft, titulo: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
              />
            </label>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Objetivos
              <textarea
                rows={2}
                placeholder="Ej. Progresar por banda y finalizar en área"
                value={pizarraTareaDraft.objetivos}
                onChange={(e) => setPizarraTareaDraft({ ...pizarraTareaDraft, objetivos: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
              />
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Tiempos
                <input
                  type="text"
                  placeholder="Ej. 3 min trabajo / 90 seg pausa"
                  value={pizarraTareaDraft.tiempos}
                  onChange={(e) => setPizarraTareaDraft({ ...pizarraTareaDraft, tiempos: e.target.value })}
                  style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
                />
              </label>

              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Series
                <input
                  type="text"
                  placeholder="Ej. 3 series"
                  value={pizarraTareaDraft.series}
                  onChange={(e) => setPizarraTareaDraft({ ...pizarraTareaDraft, series: e.target.value })}
                  style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
                />
              </label>
            </div>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Espacios
              <input
                type="text"
                placeholder="Ej. 40m x 30m en tercio medio y ofensivo"
                value={pizarraTareaDraft.espacios}
                onChange={(e) => setPizarraTareaDraft({ ...pizarraTareaDraft, espacios: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
              />
            </label>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Reglas de provocación
              <textarea
                rows={2}
                placeholder="Ej. Máximo 3 toques, gol vale doble tras cambio de orientación"
                value={pizarraTareaDraft.reglas_provocacion}
                onChange={(e) => setPizarraTareaDraft({ ...pizarraTareaDraft, reglas_provocacion: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
              />
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Tipo de tarea
                <select
                  value={pizarraTareaDraft.tipo_tarea}
                  onChange={(e) => setPizarraTareaDraft({ ...pizarraTareaDraft, tipo_tarea: e.target.value })}
                  style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
                >
                  {TIPOS_TAREA.map(([id, lbl]) => (
                    <option key={id} value={id}>
                      {lbl}
                    </option>
                  ))}
                </select>
              </label>

              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Equipo (opcional)
                <select
                  value={pizarraTareaDraft.equipo_id}
                  onChange={(e) => setPizarraTareaDraft({ ...pizarraTareaDraft, equipo_id: e.target.value })}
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
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
              <button type="button" className="tgr-btn" onClick={() => setSavePizarraModalOpen(false)}>
                Cancelar
              </button>
              <button type="submit" className="tgr-btn tgr-btn-primary">
                Guardar en Tareas
              </button>
            </div>
          </form>
        </div>
      )}

      {subTab === 'tareas' && (
        <div className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ margin: 0, fontSize: 16 }}>Base de Tareas ({tareas.length})</h2>
            <button type="button" className="tgr-btn tgr-btn-primary" onClick={openNewTarea}>
              <Plus size={15} /> Nueva tarea
            </button>
          </div>

          {tareas.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13, color: '#436159' }}>
              Aún no hay tareas guardadas. Usa «Guardar pizarra en Tareas» o «Nueva tarea».
            </p>
          ) : (
            tareas.map((t) => {
              const eq = equipos.find((e) => e.id === t.equipo_id);
              return (
                <div
                  key={t.id}
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    background: '#F6F9F8',
                    border: '1px solid #C4D4CE',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flex: 1, minWidth: 240 }}>
                    {t.imagen_pizarra && (
                      <img
                        src={t.imagen_pizarra}
                        alt={t.titulo}
                        style={{
                          width: 128,
                          height: 84,
                          objectFit: 'contain',
                          background: '#FFFFFF',
                          borderRadius: 8,
                          border: '1px solid #C4D4CE',
                          flexShrink: 0,
                        }}
                      />
                    )}
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{t.titulo}</div>
                      <div style={{ fontSize: 12, color: '#235347', marginTop: 2 }}>
                        Tipo: <strong>{t.tipo_tarea}</strong>
                        {eq?.nombre ? ` · Equipo: ${eq.nombre}` : ''}
                      </div>
                      {t.objetivos && <div style={{ fontSize: 12, marginTop: 3 }}><strong>Objetivos:</strong> {t.objetivos}</div>}
                      {(t.tiempos || t.series || t.espacios) && (
                        <div style={{ fontSize: 12, marginTop: 2 }}>
                          {[
                            t.tiempos ? `Tiempos: ${t.tiempos}` : '',
                            t.series ? `Series: ${t.series}` : '',
                            t.espacios ? `Espacios: ${t.espacios}` : '',
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </div>
                      )}
                      {t.elementos_provocacion && (
                        <div style={{ fontSize: 12, marginTop: 2 }}>
                          <strong>Reglas de provocación:</strong> {t.elementos_provocacion}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="tgr-btn" onClick={() => openEditTarea(t)}>
                      <Edit3 size={14} /> Editar
                    </button>
                    <button type="button" className="tgr-btn tgr-btn-danger" onClick={() => onDeleteTarea?.(t.id)}>
                      <Trash2 size={14} /> Eliminar
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tareaModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(17, 34, 30, 0.5)',
            display: 'grid',
            placeItems: 'center',
            padding: 16,
            zIndex: 75,
            overflowY: 'auto',
          }}
        >
          <form
            onSubmit={handleSaveTareaSubmit}
            style={{
              width: '100%',
              maxWidth: 540,
              background: '#FFFFFF',
              borderRadius: 14,
              padding: 20,
              border: '1px solid #235347',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <h3 style={{ margin: 0 }}>{editingTareaId ? 'Editar tarea' : 'Nueva tarea'}</h3>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Título de la tarea
              <input
                type="text"
                value={tareaForm.titulo}
                onChange={(e) => setTareaForm({ ...tareaForm, titulo: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
              />
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Tipo de tarea
                <select
                  value={tareaForm.tipo_tarea}
                  onChange={(e) => setTareaForm({ ...tareaForm, tipo_tarea: e.target.value })}
                  style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
                >
                  {TIPOS_TAREA.map(([id, lbl]) => (
                    <option key={id} value={id}>
                      {lbl}
                    </option>
                  ))}
                </select>
              </label>

              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Equipo (opcional)
                <select
                  value={tareaForm.equipo_id}
                  onChange={(e) => setTareaForm({ ...tareaForm, equipo_id: e.target.value })}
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
            </div>

            <div style={{ fontSize: 12, fontWeight: 700 }}>
              Fases de juego
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                {FASES_JUEGO.map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    className={`tgr-btn ${tareaForm.fases_juego.includes(id) ? 'tgr-btn-primary' : ''}`}
                    style={{ padding: '5px 9px', fontSize: 11 }}
                    onClick={() => toggleArrayVal('fases_juego', id)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Principio
                <select
                  value={tareaForm.principio}
                  onChange={(e) => setTareaForm({ ...tareaForm, principio: e.target.value })}
                  style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
                >
                  <option value="">Seleccionar principio...</option>
                  {listaPrincipios.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>

              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Nuevo principio
                <input
                  type="text"
                  placeholder="Agregar principio..."
                  value={nuevoPrincipioInput}
                  onChange={(e) => setNuevoPrincipioInput(e.target.value)}
                  style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
                />
              </label>
            </div>

            <div style={{ fontSize: 12, fontWeight: 700 }}>
              Zonas (A - B - C - D)
              <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                {ZONAS_OPCIONES.map((z) => (
                  <button
                    key={z}
                    type="button"
                    className={`tgr-btn ${tareaForm.zonas.includes(z) ? 'tgr-btn-primary' : ''}`}
                    style={{ padding: '5px 12px', fontSize: 12 }}
                    onClick={() => toggleArrayVal('zonas', z)}
                  >
                    Zona {z}
                  </button>
                ))}
              </div>
            </div>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Descripción / Objetivos / Tiempos / Series / Espacios
              <textarea
                rows={2}
                value={tareaForm.descripcion}
                onChange={(e) => setTareaForm({ ...tareaForm, descripcion: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
              />
            </label>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Reglas de provocación
              <textarea
                rows={2}
                value={tareaForm.elementos_provocacion}
                onChange={(e) => setTareaForm({ ...tareaForm, elementos_provocacion: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
              />
            </label>

            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Enlace de YouTube (opcional)
              <input
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={tareaForm.youtube_url}
                onChange={(e) => setTareaForm({ ...tareaForm, youtube_url: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8 }}
              />
            </label>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
              <button type="button" className="tgr-btn" onClick={() => setTareaModalOpen(false)}>
                Cancelar
              </button>
              <button type="submit" className="tgr-btn tgr-btn-primary">
                Guardar tarea
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

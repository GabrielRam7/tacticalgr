import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Stage as KStage,
  Layer as KLayer,
  Rect as KRect,
  Line as KLine,
  Circle as KCircle,
  RegularPolygon as KPoly,
  Arrow as KArrow,
  Text as KText,
  Group as KGroup,
  Shape as KShape,
  Arc as KArc,
} from 'react-konva';
import {
  LayoutGrid,
  CheckSquare,
  Plus,
  Trash2,
  Download,
  ZoomIn,
  ZoomOut,
  ClipboardPaste,
  Crop,
  HeartPulse,
  Shirt,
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

function ArcoDetalle({ x, y, width, height, side = 'right', stroke }) {
  const dir = side === 'right' ? 1 : -1;
  const mouthX = side === 'right' ? x : x + width;
  const backX = mouthX + dir * Math.max(12, width * 0.72);
  const topY = y - 5;
  const botY = y + height + 5;
  const grid = [];

  for (let i = 1; i <= 4; i++) {
    const t = i / 5;
    const gx = mouthX + (backX - mouthX) * t;
    const gyTop = y + (topY - y) * t;
    const gyBot = (y + height) + (botY - (y + height)) * t;
    grid.push(<KLine key={`gv-${side}-${i}`} points={[gx, gyTop, gx, gyBot]} stroke={stroke} strokeWidth={0.75} opacity={0.5} />);
  }
  for (let j = 1; j <= 5; j++) {
    const t = j / 6;
    const fy = y + height * t;
    const by = topY + (botY - topY) * t;
    grid.push(<KLine key={`gh-${side}-${j}`} points={[mouthX, fy, backX, by]} stroke={stroke} strokeWidth={0.75} opacity={0.5} />);
  }

  return (
    <KGroup>
      {grid}
      <KLine points={[mouthX, y, backX, topY]} stroke={stroke} strokeWidth={1.6} />
      <KLine points={[mouthX, y + height, backX, botY]} stroke={stroke} strokeWidth={1.6} />
      <KLine points={[backX, topY, backX, botY]} stroke={stroke} strokeWidth={2} />
      <KLine points={[mouthX, y, mouthX, y + height]} stroke={stroke} strokeWidth={3} />
    </KGroup>
  );
}

function CanchaMediaExtendida({ fieldMode, whitePitch, stageW, stageH }) {
  const padX = 36;
  const padY = 24;
  const w = stageW - padX * 2;
  const h = stageH - padY * 2;
  const lineColor = whitePitch ? '#11221E' : '#1A2B26';
  const bg = whitePitch ? '#FFFFFF' : '#F4F9F7';

  // Media cancha desde portería izquierda hasta el final del círculo central en el campo opuesto
  const centerCircleRadius = 56;
  const halfFieldX = padX + w * 0.68;
  const midY = padY + h / 2;

  return (
    <KGroup>
      <KRect x={0} y={0} width={stageW} height={stageH} fill={bg} />
      {fieldMode === 'sin_lineas' ? (
        <KRect x={padX} y={padY} width={w} height={h} stroke={lineColor} strokeWidth={2.2} />
      ) : (
        <>
          <KRect x={padX} y={padY} width={w} height={h} stroke={lineColor} strokeWidth={2.2} />
          <KRect x={padX} y={midY - 96} width={96} height={192} stroke={lineColor} strokeWidth={1.9} />
          <KRect x={padX} y={midY - 48} width={38} height={96} stroke={lineColor} strokeWidth={1.7} />
          <KCircle x={padX + 66} y={midY} radius={2.8} fill={lineColor} />
          <KArc x={padX + 66} y={midY} innerRadius={42} outerRadius={42} angle={76} rotation={-38} stroke={lineColor} strokeWidth={1.8} />
          <ArcoDetalle x={padX - 18} y={midY - 26} width={18} height={52} side="left" stroke={lineColor} />

          {/* Línea de medio campo y círculo central extendido hasta su borde opuesto */}
          <KLine points={[halfFieldX, padY, halfFieldX, stageH - padY]} stroke={lineColor} strokeWidth={2} />
          <KCircle x={halfFieldX} y={midY} radius={centerCircleRadius} stroke={lineColor} strokeWidth={2} />
          <KCircle x={halfFieldX} y={midY} radius={3.2} fill={lineColor} />
        </>
      )}
    </KGroup>
  );
}

export default function PizarraTareasModule({
  activeTab = 'pizarra',
  equipos = [],
  jugadores = [],
  tareas = [],
  onSaveJugador,
  onSaveTarea,
  onDeleteTarea,
}) {
  const stageRef = useRef(null);
  const [fieldMode, setFieldMode] = useState('media_cancha_extendida');
  const [whitePitch, setWhitePitch] = useState(false);
  const [tool, setTool] = useState('mover');
  const [strokeColor, setStrokeColor] = useState('#1F5143');
  const [elementos, setElementos] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [tituloTarea, setTituloTarea] = useState('Tarea Táctica');
  const [tipoTarea, setTipoTarea] = useState('juego_posicion');
  const [faseJuego, setFaseJuego] = useState('ataque_organizado');
  const [zona, setZona] = useState('B');
  const [objetivos, setObjetivos] = useState('');
  const [tiempo, setTiempo] = useState('15 min');
  const [series, setSeries] = useState('3 x 5 min');
  const [espacio, setEspacio] = useState('40m x 30m');
  const [reglasProvocacion, setReglasProvocacion] = useState('');

  // Filtro de biblioteca en pestaña Tareas
  const [filtroContenido, setFiltroContenido] = useState('todos');

  // Formulario de jugador (subir archivo, pegar imagen y recortar tipo foto carné)
  const [nombreJugador, setNombreJugador] = useState('');
  const [dorsalJugador, setDorsalJugador] = useState('10');
  const [posicionJugador, setPosicionJugador] = useState('MC');
  const [lesionadoForm, setLesionadoForm] = useState(false);
  const [fotoCarnet, setFotoCarnet] = useState('');
  const [recorteZoom, setRecorteZoom] = useState(1);

  const selectedEl = useMemo(
    () => elementos.find((e) => e.id === selectedId) || null,
    [elementos, selectedId]
  );

  function cargarArchivoImagen(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setFotoCarnet(String(reader.result || ''));
    reader.readAsDataURL(file);
  }

  useEffect(() => {
    function onPaste(e) {
      const items = e.clipboardData?.items || [];
      for (const item of items) {
        if (item.type?.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            cargarArchivoImagen(blob);
            break;
          }
        }
      }
    }
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  function agregarJugadorEnPizarra() {
    const id = `el-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const nuevo = {
      id,
      kind: 'jugador',
      x: 240 + (elementos.length % 5) * 38,
      y: 170 + (elementos.length % 4) * 36,
      scale: 1,
      color: strokeColor,
      nombre: nombreJugador.trim() || `Jugador #${dorsalJugador}`,
      dorsal: dorsalJugador || '10',
      posicion: posicionJugador,
      lesionado: lesionadoForm,
      ponchillo: false,
      ponchilloColor: '#F59E0B',
      fotoCarnet,
    };
    setElementos((prev) => [...prev, nuevo]);
    setSelectedId(id);
    onSaveJugador?.({
      nombre: nuevo.nombre,
      dorsal: nuevo.dorsal,
      posicion: nuevo.posicion,
      lesionado: nuevo.lesionado,
      foto_url: nuevo.fotoCarnet || null,
    });
  }

  function agregarEquipamiento(tipo) {
    const id = `el-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const nuevo = {
      id,
      kind: tipo, // 'balon' | 'porteria' | 'cono' | 'linea' | 'circulo' | 'rectangulo' | 'flecha'
      x: 280,
      y: 190,
      scale: 1,
      color: strokeColor,
      points: [0, 0, 95, 0],
      width: 75,
      height: 45,
      radius: 26,
    };
    setElementos((prev) => [...prev, nuevo]);
    setSelectedId(id);
  }

  function ajustarEscalaSeleccionado(delta) {
    if (!selectedId) return;
    setElementos((prev) =>
      prev.map((el) =>
        el.id === selectedId
          ? { ...el, scale: Math.max(0.5, Math.min(2.5, Number(((el.scale || 1) + delta).toFixed(2)))) }
          : el
      )
    );
  }

  function cambiarColorSeleccionado(nuevoColor) {
    setStrokeColor(nuevoColor);
    if (!selectedId) return;
    setElementos((prev) =>
      prev.map((el) => (el.id === selectedId ? { ...el, color: nuevoColor } : el))
    );
  }

  function togglePonchilloSeleccionado() {
    if (!selectedId) return;
    setElementos((prev) =>
      prev.map((el) =>
        el.id === selectedId && el.kind === 'jugador'
          ? { ...el, ponchillo: !el.ponchillo }
          : el
      )
    );
  }

  function toggleLesionSeleccionado() {
    if (!selectedId) return;
    setElementos((prev) =>
      prev.map((el) =>
        el.id === selectedId && el.kind === 'jugador'
          ? { ...el, lesionado: !el.lesionado }
          : el
      )
    );
  }

  function eliminarSeleccionado() {
    if (!selectedId) return;
    setElementos((prev) => prev.filter((el) => el.id !== selectedId));
    setSelectedId(null);
  }

  function exportarPngPizarra() {
    const uri = stageRef.current?.toDataURL({ pixelRatio: 2 });
    if (!uri) return;
    const a = document.createElement('a');
    a.href = uri;
    a.download = `${(tituloTarea || 'pizarra').replace(/\s+/g, '_')}.png`;
    a.click();
  }

  async function guardarEnBibliotecaTareas(e) {
    e.preventDefault();
    const imgData = stageRef.current?.toDataURL({ pixelRatio: 1.5 }) || '';
    await onSaveTarea?.({
      titulo: tituloTarea.trim() || 'Tarea sin título',
      tipo_tarea: tipoTarea,
      fase_juego: faseJuego,
      zona,
      objetivos,
      tiempo,
      series,
      espacio,
      reglas_provocacion: reglasProvocacion,
      imagen_url: imgData,
      elementos,
    });
  }

  const tareasFiltradas = useMemo(() => {
    if (filtroContenido === 'todos') return tareas;
    return tareas.filter(
      (t) => t.tipo_tarea === filtroContenido || t.fase_juego === filtroContenido || t.zona === filtroContenido
    );
  }, [tareas, filtroContenido]);

  if (activeTab === 'tareas') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%' }}>
        <div className="tgr-card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 21, fontWeight: 800, color: '#11221E' }}>Biblioteca de Tareas</h1>
            <p style={{ margin: 0, fontSize: 12.5, color: '#46635B' }}>
              Tareas guardadas desde la pizarra clasificadas según su contenido
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button
              type="button"
              className={`tgr-btn ${filtroContenido === 'todos' ? 'tgr-btn-primary' : ''}`}
              onClick={() => setFiltroContenido('todos')}
            >
              Todas ({tareas.length})
            </button>
            {TIPOS_TAREA.map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                className={`tgr-btn ${filtroContenido === val ? 'tgr-btn-soft' : ''}`}
                onClick={() => setFiltroContenido(val)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {tareasFiltradas.length === 0 ? (
          <div className="tgr-card" style={{ textAlign: 'center', padding: 32, color: '#46635B' }}>
            No hay tareas guardadas para este filtro. Diseña una tarea en <strong>Pizarra</strong> y guárdala aquí.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 14 }}>
            {tareasFiltradas.map((t) => (
              <div key={t.id} className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {t.imagen_url && (
                  <img
                    src={t.imagen_url}
                    alt={t.titulo}
                    style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 10, border: '1px solid #C4D6D0' }}
                  />
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 8 }}>
                  <strong style={{ fontSize: 15 }}>{t.titulo}</strong>
                  {onDeleteTarea && (
                    <button type="button" className="tgr-btn tgr-btn-danger" style={{ padding: '4px 8px' }} onClick={() => onDeleteTarea(t.id)}>
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
                <div style={{ fontSize: 12, color: '#1F5143', fontWeight: 700 }}>
                  {t.tipo_tarea} · {t.fase_juego} · Zona {t.zona}
                </div>
                {t.objetivos && <div style={{ fontSize: 12 }}><strong>Objetivos:</strong> {t.objetivos}</div>}
                <div style={{ fontSize: 11.5, color: '#46635B' }}>
                  {[t.tiempo, t.series, t.espacio].filter(Boolean).join(' · ')}
                </div>
                {t.reglas_provocacion && <div style={{ fontSize: 11.5 }}><strong>Provocación:</strong> {t.reglas_provocacion}</div>}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%' }}>
      <div className="tgr-card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <input
            type="text"
            value={tituloTarea}
            onChange={(e) => setTituloTarea(e.target.value)}
            placeholder="Título de la tarea..."
            style={{ padding: '8px 11px', borderRadius: 9, border: '1px solid #C4D6D0', fontWeight: 700 }}
          />
          <button type="button" className={`tgr-btn ${!whitePitch ? 'tgr-btn-soft' : ''}`} onClick={() => setWhitePitch(false)}>
            Menta / Oscuro
          </button>
          <button type="button" className={`tgr-btn ${whitePitch ? 'tgr-btn-soft' : ''}`} onClick={() => setWhitePitch(true)}>
            Blanco líneas negras
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700 }}>
            Color:
            <input
              type="color"
              value={strokeColor}
              onChange={(e) => cambiarColorSeleccionado(e.target.value)}
              style={{ width: 32, height: 30, border: 'none', background: 'transparent', cursor: 'pointer' }}
            />
          </label>
          <button type="button" className="tgr-btn" onClick={() => ajustarEscalaSeleccionado(0.15)} disabled={!selectedId} title="Agrandar elemento">
            <ZoomIn size={15} /> Agrandar
          </button>
          <button type="button" className="tgr-btn" onClick={() => ajustarEscalaSeleccionado(-0.15)} disabled={!selectedId} title="Achicar elemento">
            <ZoomOut size={15} /> Achicar
          </button>
          <button type="button" className="tgr-btn tgr-btn-soft" onClick={togglePonchilloSeleccionado} disabled={!selectedEl || selectedEl.kind !== 'jugador'}>
            <Shirt size={15} /> Ponchillo
          </button>
          <button type="button" className="tgr-btn tgr-btn-danger" onClick={toggleLesionSeleccionado} disabled={!selectedEl || selectedEl.kind !== 'jugador'}>
            <HeartPulse size={15} /> Lesionado
          </button>
          <button type="button" className="tgr-btn tgr-btn-danger" onClick={eliminarSeleccionado} disabled={!selectedId}>
            <Trash2 size={15} /> Eliminar
          </button>
          <button type="button" className="tgr-btn" onClick={exportarPngPizarra}>
            <Download size={15} /> PNG
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 330px', gap: 14, alignItems: 'start' }}>
        <div className="tgr-card" style={{ padding: 10, overflowX: 'auto' }}>
          <KStage
            ref={stageRef}
            width={760}
            height={440}
            onMouseDown={(e) => {
              if (e.target === e.target.getStage()) setSelectedId(null);
            }}
          >
            <KLayer>
              <CanchaMediaExtendida fieldMode={fieldMode} whitePitch={whitePitch} stageW={760} stageH={440} />

              {elementos.map((el) => {
                const isSel = el.id === selectedId;
                const sc = el.scale || 1;

                if (el.kind === 'jugador') {
                  return (
                    <KGroup
                      key={el.id}
                      x={el.x}
                      y={el.y}
                      scaleX={sc}
                      scaleY={sc}
                      draggable
                      onClick={() => setSelectedId(el.id)}
                      onDragEnd={(e) => {
                        const { x, y } = e.target.position();
                        setElementos((prev) => prev.map((item) => (item.id === el.id ? { ...item, x, y } : item)));
                      }}
                    >
                      <KCircle
                        radius={18}
                        fill={el.color || '#1F5143'}
                        stroke={isSel ? '#0F172A' : '#FFFFFF'}
                        strokeWidth={isSel ? 3 : 2}
                      />
                      {el.ponchillo && (
                        <KArc
                          innerRadius={18}
                          outerRadius={22}
                          angle={220}
                          rotation={-20}
                          fill={el.ponchilloColor || '#F59E0B'}
                        />
                      )}
                      <KText
                        text={`${el.dorsal || ''}`}
                        x={-14}
                        y={-7}
                        width={28}
                        align="center"
                        fill="#FFFFFF"
                        fontSize={12}
                        fontStyle="bold"
                      />
                      <KText
                        text={`${el.posicion || ''} · ${el.nombre || ''}`}
                        x={-55}
                        y={22}
                        width={110}
                        align="center"
                        fill="#11221E"
                        fontSize={11}
                        fontStyle="bold"
                      />
                      {el.lesionado && (
                        <KGroup x={15} y={-15}>
                          <KCircle radius={8} fill="#DC2626" stroke="#FFFFFF" strokeWidth={1.5} />
                          <KLine points={[-4, 0, 4, 0]} stroke="#FFFFFF" strokeWidth={2.2} />
                          <KLine points={[0, -4, 0, 4]} stroke="#FFFFFF" strokeWidth={2.2} />
                        </KGroup>
                      )}
                    </KGroup>
                  );
                }

                if (el.kind === 'balon') {
                  return (
                    <KGroup
                      key={el.id}
                      x={el.x}
                      y={el.y}
                      scaleX={sc}
                      scaleY={sc}
                      draggable
                      onClick={() => setSelectedId(el.id)}
                      onDragEnd={(e) => {
                        const { x, y } = e.target.position();
                        setElementos((prev) => prev.map((item) => (item.id === el.id ? { ...item, x, y } : item)));
                      }}
                    >
                      <KCircle radius={10} fill="#FFFFFF" stroke="#11221E" strokeWidth={2} />
                      <KPoly sides={5} radius={4.2} fill="#11221E" />
                    </KGroup>
                  );
                }

                if (el.kind === 'porteria') {
                  return (
                    <KGroup
                      key={el.id}
                      x={el.x}
                      y={el.y}
                      scaleX={sc}
                      scaleY={sc}
                      draggable
                      onClick={() => setSelectedId(el.id)}
                      onDragEnd={(e) => {
                        const { x, y } = e.target.position();
                        setElementos((prev) => prev.map((item) => (item.id === el.id ? { ...item, x, y } : item)));
                      }}
                    >
                      <ArcoDetalle x={0} y={-24} width={22} height={48} side="right" stroke={el.color || '#11221E'} />
                    </KGroup>
                  );
                }

                if (el.kind === 'circulo') {
                  return (
                    <KCircle
                      key={el.id}
                      x={el.x}
                      y={el.y}
                      radius={el.radius || 26}
                      scaleX={sc}
                      scaleY={sc}
                      stroke={el.color || '#1F5143'}
                      strokeWidth={isSel ? 3.5 : 2.2}
                      draggable
                      onClick={() => setSelectedId(el.id)}
                      onDragEnd={(e) => {
                        const { x, y } = e.target.position();
                        setElementos((prev) => prev.map((item) => (item.id === el.id ? { ...item, x, y } : item)));
                      }}
                    />
                  );
                }

                if (el.kind === 'rectangulo') {
                  return (
                    <KRect
                      key={el.id}
                      x={el.x}
                      y={el.y}
                      width={el.width || 75}
                      height={el.height || 45}
                      scaleX={sc}
                      scaleY={sc}
                      stroke={el.color || '#1F5143'}
                      strokeWidth={isSel ? 3.5 : 2.2}
                      draggable
                      onClick={() => setSelectedId(el.id)}
                      onDragEnd={(e) => {
                        const { x, y } = e.target.position();
                        setElementos((prev) => prev.map((item) => (item.id === el.id ? { ...item, x, y } : item)));
                      }}
                    />
                  );
                }

                return (
                  <KArrow
                    key={el.id}
                    x={el.x}
                    y={el.y}
                    points={el.points || [0, 0, 95, 0]}
                    scaleX={sc}
                    scaleY={sc}
                    stroke={el.color || '#1F5143'}
                    fill={el.color || '#1F5143'}
                    strokeWidth={isSel ? 3.5 : 2.2}
                    draggable
                    onClick={() => setSelectedId(el.id)}
                    onDragEnd={(e) => {
                      const { x, y } = e.target.position();
                      setElementos((prev) => prev.map((item) => (item.id === el.id ? { ...item, x, y } : item)));
                    }}
                  />
                );
              })}
            </KLayer>
          </KStage>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <strong style={{ fontSize: 13 }}>Jugador (Foto Carné + Estado)</strong>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  overflow: 'hidden',
                  border: '2px solid #1F5143',
                  background: '#E5F1EC',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                {fotoCarnet ? (
                  <img
                    src={fotoCarnet}
                    alt="Foto carné"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transform: `scale(${recorteZoom})`,
                    }}
                  />
                ) : (
                  <Crop size={20} color="#46635B" />
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, flex: 1 }}>
                <label className="tgr-btn tgr-btn-soft" style={{ fontSize: 11.5, padding: '5px 8px' }}>
                  Cargar foto (PC/iPad/iPhone)
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => cargarArchivoImagen(e.target.files?.[0])}
                  />
                </label>
                <span style={{ fontSize: 10.5, color: '#46635B' }}>
                  También puedes dar <strong>Pegar (Cmd/Ctrl+V)</strong> con una imagen copiada.
                </span>
              </div>
            </div>

            {fotoCarnet && (
              <label style={{ fontSize: 11, fontWeight: 700 }}>
                Encuadre foto carné ({recorteZoom.toFixed(1)}x)
                <input
                  type="range"
                  min="1"
                  max="2.2"
                  step="0.1"
                  value={recorteZoom}
                  onChange={(e) => setRecorteZoom(Number(e.target.value))}
                  style={{ width: '100%' }}
                />
              </label>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 6 }}>
              <input
                type="text"
                placeholder="Nombre"
                value={nombreJugador}
                onChange={(e) => setNombreJugador(e.target.value)}
                style={{ padding: '6px 8px', borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 12 }}
              />
              <input
                type="text"
                placeholder="#"
                value={dorsalJugador}
                onChange={(e) => setDorsalJugador(e.target.value)}
                style={{ padding: '6px 8px', borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 12 }}
              />
              <select
                value={posicionJugador}
                onChange={(e) => setPosicionJugador(e.target.value)}
                style={{ padding: '6px 6px', borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 11.5 }}
              >
                {POSICIONES_OPCIONES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: '#991B1B' }}>
              <input
                type="checkbox"
                checked={lesionadoForm}
                onChange={(e) => setLesionadoForm(e.target.checked)}
              />
              Jugador lesionado (mostrar cruz roja)
            </label>

            <button type="button" className="tgr-btn tgr-btn-primary" onClick={agregarJugadorEnPizarra}>
              <Plus size={14} /> Agregar jugador al campo
            </button>
          </div>

          <div className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <strong style={{ fontSize: 13 }}>Elementos y figuras</strong>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <button type="button" className="tgr-btn" onClick={() => agregarEquipamiento('balon')}>+ Balón</button>
              <button type="button" className="tgr-btn" onClick={() => agregarEquipamiento('porteria')}>+ Portería</button>
              <button type="button" className="tgr-btn" onClick={() => agregarEquipamiento('flecha')}>+ Flecha / Línea</button>
              <button type="button" className="tgr-btn" onClick={() => agregarEquipamiento('circulo')}>+ Círculo</button>
              <button type="button" className="tgr-btn" onClick={() => agregarEquipamiento('rectangulo')}>+ Espacio / Rect.</button>
            </div>
          </div>

          <form onSubmit={guardarEnBibliotecaTareas} className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <strong style={{ fontSize: 13 }}>Guardar en Tareas</strong>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <select value={tipoTarea} onChange={(e) => setTipoTarea(e.target.value)} style={{ padding: 6, borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 11.5 }}>
                {TIPOS_TAREA.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
              <select value={faseJuego} onChange={(e) => setFaseJuego(e.target.value)} style={{ padding: 6, borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 11.5 }}>
                {FASES_JUEGO.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <input type="text" placeholder="Objetivos" value={objetivos} onChange={(e) => setObjetivos(e.target.value)} style={{ padding: 6, borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 12 }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
              <input type="text" placeholder="Tiempo" value={tiempo} onChange={(e) => setTiempo(e.target.value)} style={{ padding: 6, borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 11.5 }} />
              <input type="text" placeholder="Series" value={series} onChange={(e) => setSeries(e.target.value)} style={{ padding: 6, borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 11.5 }} />
              <input type="text" placeholder="Espacio" value={espacio} onChange={(e) => setEspacio(e.target.value)} style={{ padding: 6, borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 11.5 }} />
            </div>
            <input type="text" placeholder="Reglas de provocación" value={reglasProvocacion} onChange={(e) => setReglasProvocacion(e.target.value)} style={{ padding: 6, borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 12 }} />
            <button type="submit" className="tgr-btn tgr-btn-primary">Guardar en Tareas</button>
          </form>
        </div>
      </div>
    </div>
  );
}

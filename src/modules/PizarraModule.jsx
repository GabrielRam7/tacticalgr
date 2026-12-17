import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Shirt,
  HeartCrack,
  Eraser,
  Trash2,
  Download,
  CircleDot,
  Goal,
  MoveUpRight,
  Circle,
  Square,
  Crop,
  UserPlus,
  BookmarkCheck,
} from 'lucide-react';

const TIPOS_TAREA_OPCIONES = [
  'Rondo / Posesión',
  'Juego de posición',
  'Ataque organizado',
  'Transición defensa-ataque',
  'Presión alta / tras pérdida',
  'ABP Ofensiva / Defensiva',
  'Bloque medio / bajo y basculación',
  'Finalización y amplitud',
];

const COLORES_TRAZO = ['#1F5143', '#0F766E', '#C2410C', '#B91C1C', '#1D4ED8', '#11221E'];

function crearElementoInicial(tipo, x, y, extra = {}) {
  return {
    id: `${tipo}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    tipo,
    x,
    y,
    x2: x + 95,
    y2: y - 35,
    w: 110,
    h: 70,
    r: 34,
    esFlecha: tipo === 'flecha',
    color: extra.color || '#1F5143',
    nombre: extra.nombre || '',
    dorsal: extra.dorsal || '',
    lesionado: Boolean(extra.lesionado),
    ponchillo: false,
    foto: extra.foto || '',
  };
}

export default function PizarraModule({
  equipos = [],
  onAddJugadorEquipo,
  onSaveTarea,
}) {
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const [tituloTarea, setTituloTarea] = useState('Juego de posición');
  const [mostrarListaTipos, setMostrarListaTipos] = useState(false);
  const [temaCancha, setTemaCancha] = useState('claro');
  const [escala, setEscala] = useState(1);
  const [colorActivo, setColorActivo] = useState('#1F5143');
  const [modoDibujoFlecha, setModoDibujoFlecha] = useState(false);
  const [trazoPendiente, setTrazoPendiente] = useState(null);

  const [elementos, setElementos] = useState([]);
  const [seleccionId, setSeleccionId] = useState(null);
  const [arrastrando, setArrastrando] = useState(null);

  const [equipoDestinoId, setEquipoDestinoId] = useState(() => equipos[0]?.id || '');
  const [jugadorNombre, setJugadorNombre] = useState('');
  const [jugadorDorsal, setJugadorDorsal] = useState('10');
  const [jugadorLesionado, setJugadorLesionado] = useState(false);
  const [jugadorFoto, setJugadorFoto] = useState('');

  const [tipoTareaGuardado, setTipoTareaGuardado] = useState('Juego de posición');
  const [subtipoTarea, setSubtipoTarea] = useState('Ataque organizado');
  const [objetivos, setObjetivos] = useState('');
  const [tiempo, setTiempo] = useState('15 min');
  const [series, setSeries] = useState('3 x 5 min');
  const [reglasProvocacion, setReglasProvocacion] = useState('');
  const [avisoEstado, setAvisoEstado] = useState('');

  useEffect(() => {
    if (!equipoDestinoId && equipos.length > 0) {
      setEquipoDestinoId(equipos[0].id);
    }
  }, [equipos, equipoDestinoId]);

  const seleccionado = useMemo(
    () => elementos.find((el) => el.id === seleccionId) || null,
    [elementos, seleccionId]
  );

  function mostrarAviso(msg) {
    setAvisoEstado(msg);
    setTimeout(() => {
      setAvisoEstado((prev) => (prev === msg ? '' : prev));
    }, 2600);
  }

  function handleArchivoFoto(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setJugadorFoto(String(reader.result || ''));
    reader.readAsDataURL(file);
  }

  function handlePasteFoto(e) {
    const items = e.clipboardData?.items || [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].type?.startsWith('image/')) {
        const blob = items[i].getAsFile();
        if (blob) {
          handleArchivoFoto(blob);
          mostrarAviso('Foto pegada desde el portapapeles.');
        }
      }
    }
  }

  async function handleAgregarJugadorAlCampo() {
    const nombreLimpio = jugadorNombre.trim() || `Jugador ${elementos.filter((e) => e.tipo === 'jugador').length + 1}`;
    const dorsalLimpio = String(jugadorDorsal || '').trim();
    let fotoFinal = jugadorFoto;

    if (equipoDestinoId && typeof onAddJugadorEquipo === 'function') {
      try {
        const creado = await onAddJugadorEquipo(equipoDestinoId, {
          nombre: nombreLimpio,
          dorsal: dorsalLimpio ? Number(dorsalLimpio) || dorsalLimpio : null,
          lesionado: jugadorLesionado,
          foto_url: jugadorFoto || null,
        });
        if (creado?.foto_url) fotoFinal = creado.foto_url;
        mostrarAviso(`Jugador agregado al equipo y colocado en el campo.`);
      } catch {
        mostrarAviso('Colocado en el campo (revisa conexión con equipo).');
      }
    } else {
      mostrarAviso('Jugador colocado en el campo.');
    }

    const nuevo = crearElementoInicial('jugador', 260, 220, {
      color: colorActivo,
      nombre: nombreLimpio,
      dorsal: dorsalLimpio,
      lesionado: jugadorLesionado,
      foto: fotoFinal,
    });
    setElementos((prev) => [...prev, nuevo]);
    setSeleccionId(nuevo.id);
    setJugadorNombre('');
  }

  function insertarElemento(tipo) {
    if (tipo === 'flecha' || tipo === 'linea') {
      setModoDibujoFlecha(true);
      setSeleccionId(null);
      mostrarAviso('Arrastra sobre la cancha para trazar la flecha o línea.');
      return;
    }
    const baseX = tipo === 'porteria' ? 115 : 340;
    const baseY = 225;
    const nuevo = crearElementoInicial(tipo, baseX, baseY, { color: colorActivo });
    setElementos((prev) => [...prev, nuevo]);
    setSeleccionId(nuevo.id);
  }

  function togglePonchilloSeleccionado() {
    if (!seleccionId) return;
    setElementos((prev) =>
      prev.map((el) =>
        el.id === seleccionId && el.tipo === 'jugador'
          ? { ...el, ponchillo: !el.ponchillo, color: !el.ponchillo ? '#C2410C' : colorActivo }
          : el
      )
    );
  }

  function toggleLesionSeleccionado() {
    if (!seleccionId) return;
    setElementos((prev) =>
      prev.map((el) =>
        el.id === seleccionId && el.tipo === 'jugador'
          ? { ...el, lesionado: !el.lesionado }
          : el
      )
    );
  }

  function borrarFlechaOLineaConBorrador() {
    const objetivo =
      seleccionado && (seleccionado.tipo === 'flecha' || seleccionado.tipo === 'linea')
        ? seleccionado.id
        : [...elementos].reverse().find((el) => el.tipo === 'flecha' || el.tipo === 'linea')?.id;

    if (!objetivo) {
      mostrarAviso('Selecciona una flecha o línea para borrarla con el borrador.');
      return;
    }
    setElementos((prev) => prev.filter((el) => el.id !== objetivo));
    if (seleccionId === objetivo) setSeleccionId(null);
    mostrarAviso('Trazo eliminado con el borrador.');
  }

  function eliminarSeleccionado() {
    if (!seleccionId) return;
    setElementos((prev) => prev.filter((el) => el.id !== seleccionId));
    setSeleccionId(null);
  }

  function getCoordsEnCanvas(e) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function handlePointerDown(e) {
    const pt = getCoordsEnCanvas(e);
    if (modoDibujoFlecha) {
      setTrazoPendiente({ x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
      return;
    }

    const hit = [...elementos].reverse().find((el) => {
      if (el.tipo === 'flecha' || el.tipo === 'linea') {
        const minX = Math.min(el.x, el.x2) - 14;
        const maxX = Math.max(el.x, el.x2) + 14;
        const minY = Math.min(el.y, el.y2) - 14;
        const maxY = Math.max(el.y, el.y2) + 14;
        return pt.x >= minX && pt.x <= maxX && pt.y >= minY && pt.y <= maxY;
      }
      if (el.tipo === 'jugador' || el.tipo === 'balon' || el.tipo === 'circulo') {
        const radio = el.tipo === 'jugador' ? 24 : el.tipo === 'balon' ? 14 : el.r || 34;
        return Math.hypot(pt.x - el.x, pt.y - el.y) <= radio + 6;
      }
      return pt.x >= el.x - 6 && pt.x <= el.x + (el.w || 110) + 6 && pt.y >= el.y - 6 && pt.y <= el.y + (el.h || 70) + 6;
    });

    if (hit) {
      setSeleccionId(hit.id);
      setArrastrando({
        id: hit.id,
        offsetX: pt.x - hit.x,
        offsetY: pt.y - hit.y,
        offsetX2: (hit.x2 ?? hit.x) - pt.x,
        offsetY2: (hit.y2 ?? hit.y) - pt.y,
      });
    } else {
      setSeleccionId(null);
    }
  }

  function handlePointerMove(e) {
    const pt = getCoordsEnCanvas(e);
    if (modoDibujoFlecha && trazoPendiente) {
      setTrazoPendiente((prev) => ({ ...prev, x2: pt.x, y2: pt.y }));
      return;
    }
    if (!arrastrando) return;
    setElementos((prev) =>
      prev.map((el) => {
        if (el.id !== arrastrando.id) return el;
        const nx = pt.x - arrastrando.offsetX;
        const ny = pt.y - arrastrando.offsetY;
        if (el.tipo === 'flecha' || el.tipo === 'linea') {
          return { ...el, x: nx, y: ny, x2: pt.x + arrastrando.offsetX2, y2: pt.y + arrastrando.offsetY2 };
        }
        return { ...el, x: nx, y: ny };
      })
    );
  }

  function handlePointerUp() {
    if (modoDibujoFlecha && trazoPendiente) {
      const dist = Math.hypot(trazoPendiente.x2 - trazoPendiente.x1, trazoPendiente.y2 - trazoPendiente.y1);
      if (dist > 8) {
        const nuevoTrazo = {
          id: `flecha-${Date.now()}`,
          tipo: 'flecha',
          x: trazoPendiente.x1,
          y: trazoPendiente.y1,
          x2: trazoPendiente.x2,
          y2: trazoPendiente.y2,
          color: colorActivo,
        };
        setElementos((prev) => [...prev, nuevoTrazo]);
        setSeleccionId(nuevoTrazo.id);
      }
      setTrazoPendiente(null);
      setModoDibujoFlecha(false);
    }
    setArrastrando(null);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const esOscuro = temaCancha === 'oscuro';
    ctx.fillStyle = esOscuro ? '#142B24' : '#F8FBFA';
    ctx.fillRect(0, 0, W, H);

    const marginX = 36;
    const marginY = 26;
    const pitchW = W - marginX * 2;
    const pitchH = H - marginY * 2;
    const lineaMedioX = marginX + pitchW * 0.72;

    ctx.strokeStyle = esOscuro ? '#CBE3DA' : '#1E293B';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(marginX, marginY, pitchW, pitchH);

    ctx.beginPath();
    ctx.moveTo(lineaMedioX, marginY);
    ctx.lineTo(lineaMedioX, marginY + pitchH);
    ctx.stroke();

    const circuloR = Math.min(pitchH * 0.21, 78);
    const centroY = marginY + pitchH / 2;
    ctx.beginPath();
    ctx.arc(lineaMedioX, centroY, circuloR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = ctx.strokeStyle;
    ctx.beginPath();
    ctx.arc(lineaMedioX, centroY, 3.5, 0, Math.PI * 2);
    ctx.fill();

    const areaGrandeW = pitchW * 0.24;
    const areaGrandeH = pitchH * 0.62;
    const areaGrandeY = centroY - areaGrandeH / 2;
    ctx.strokeRect(marginX, areaGrandeY, areaGrandeW, areaGrandeH);

    const areaChicaW = pitchW * 0.095;
    const areaChicaH = pitchH * 0.31;
    const areaChicaY = centroY - areaChicaH / 2;
    ctx.strokeRect(marginX, areaChicaY, areaChicaW, areaChicaH);

    const manchitaX = marginX + areaGrandeW * 0.66;
    ctx.beginPath();
    ctx.arc(manchitaX, centroY, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(manchitaX, centroY, circuloR * 0.78, -0.75, 0.75);
    ctx.stroke();

    const arcoW = 18;
    const arcoH = areaChicaH * 0.76;
    const arcoY = centroY - arcoH / 2;
    ctx.strokeRect(marginX - arcoW, arcoY, arcoW, arcoH);

    function dibujarFlecha(x1, y1, x2, y2, color, isSel) {
      ctx.save();
      ctx.strokeStyle = isSel ? '#E11D48' : color;
      ctx.fillStyle = isSel ? '#E11D48' : color;
      ctx.lineWidth = isSel ? 3.5 : 2.6;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      const ang = Math.atan2(y2 - y1, x2 - x1);
      const headLen = 11;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - headLen * Math.cos(ang - Math.PI / 6), y2 - headLen * Math.sin(ang - Math.PI / 6));
      ctx.lineTo(x2 - headLen * Math.cos(ang + Math.PI / 6), y2 - headLen * Math.sin(ang + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    elementos.forEach((el) => {
      const isSel = el.id === seleccionId;
      if (el.tipo === 'flecha' || el.tipo === 'linea') {
        dibujarFlecha(el.x, el.y, el.x2 ?? el.x + 80, el.y2 ?? el.y, el.color || '#1F5143', isSel);
        return;
      }
      if (el.tipo === 'circulo') {
        ctx.save();
        ctx.strokeStyle = isSel ? '#E11D48' : el.color || '#1F5143';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(el.x, el.y, el.r || 34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        return;
      }
      if (el.tipo === 'rectangulo') {
        ctx.save();
        ctx.strokeStyle = isSel ? '#E11D48' : el.color || '#1F5143';
        ctx.fillStyle = 'rgba(31, 81, 67, 0.08)';
        ctx.lineWidth = 2.2;
        ctx.fillRect(el.x, el.y, el.w || 110, el.h || 70);
        ctx.strokeRect(el.x, el.y, el.w || 110, el.h || 70);
        ctx.restore();
        return;
      }
      if (el.tipo === 'porteria') {
        ctx.save();
        ctx.strokeStyle = isSel ? '#E11D48' : '#11221E';
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.lineWidth = 2.5;
        ctx.fillRect(el.x, el.y, 26, 66);
        ctx.strokeRect(el.x, el.y, 26, 66);
        ctx.restore();
        return;
      }
      if (el.tipo === 'balon') {
        ctx.save();
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = isSel ? '#E11D48' : '#11221E';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(el.x, el.y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        return;
      }
      if (el.tipo === 'jugador') {
        ctx.save();
        const r = 21;
        ctx.beginPath();
        ctx.arc(el.x, el.y, r, 0, Math.PI * 2);
        ctx.fillStyle = el.ponchillo ? '#EA580C' : el.color || '#1F5143';
        ctx.fill();
        ctx.lineWidth = isSel ? 3 : 2;
        ctx.strokeStyle = isSel ? '#E11D48' : '#FFFFFF';
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(el.dorsal || '•', el.x, el.y);

        if (el.nombre) {
          ctx.fillStyle = esOscuro ? '#E6F2EE' : '#11221E';
          ctx.font = 'bold 11px sans-serif';
          ctx.fillText(el.nombre, el.x, el.y + r + 11);
        }

        if (el.lesionado) {
          ctx.strokeStyle = '#DC2626';
          ctx.lineWidth = 3;
          const cx = el.x + 15;
          const cy = el.y - 15;
          ctx.beginPath();
          ctx.moveTo(cx - 5, cy);
          ctx.lineTo(cx + 5, cy);
          ctx.moveTo(cx, cy - 5);
          ctx.lineTo(cx, cy + 5);
          ctx.stroke();
        }
        ctx.restore();
      }
    });

    if (trazoPendiente) {
      dibujarFlecha(trazoPendiente.x1, trazoPendiente.y1, trazoPendiente.x2, trazoPendiente.y2, colorActivo, false);
    }
  }, [elementos, seleccionId, temaCancha, colorActivo, trazoPendiente]);

function PizarraRenderView({
  tituloTarea,
  setTituloTarea,
  mostrarListaTipos,
  setMostrarListaTipos,
  temaCancha,
  setTemaCancha,
  escala,
  setEscala,
  colorActivo,
  setColorActivo,
  seleccionId,
  togglePonchilloSeleccionado,
  toggleLesionSeleccionado,
  borrarFlechaOLineaConBorrador,
  eliminarSeleccionado,
  canvasRef,
  handlePointerDown,
  handlePointerMove,
  handlePointerUp,
  equipos,
  equipoDestinoId,
  setEquipoDestinoId,
  jugadorFoto,
  fileInputRef,
  handleArchivoFoto,
  handlePasteFoto,
  jugadorNombre,
  setJugadorNombre,
  jugadorDorsal,
  setJugadorDorsal,
  jugadorLesionado,
  setJugadorLesionado,
  handleAgregarJugadorAlCampo,
  insertarElemento,
  tipoTareaGuardado,
  setTipoTareaGuardado,
  subtipoTarea,
  setSubtipoTarea,
  objetivos,
  setObjetivos,
  tiempo,
  setTiempo,
  series,
  setSeries,
  reglasProvocacion,
  setReglasProvocacion,
  onSaveTarea,
  elementos,
  avisoEstado,
  mostrarAviso,
}) {
  function handleExportPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `${(tituloTarea || 'pizarra-tactica').toLowerCase().replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    mostrarAviso('Imagen PNG descargada.');
  }

  async function handleGuardarEnTareas(e) {
    e.preventDefault();
    const imgUrl = canvasRef.current ? canvasRef.current.toDataURL('image/png') : '';
    await onSaveTarea?.({
      titulo: `${tipoTareaGuardado} — ${tituloTarea}`.trim(),
      tipo: tipoTareaGuardado,
      subtipo: subtipoTarea,
      objetivos,
      tiempo,
      series,
      reglas_provocacion: reglasProvocacion,
      imagen_url: imgUrl,
      elementos_json: elementos,
    });
    mostrarAviso('Tarea guardada en el módulo Tareas.');
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
      <div className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <div style={{ position: 'relative', minWidth: 230 }}>
            <input
              type="text"
              value={tituloTarea}
              onFocus={() => setMostrarListaTipos(true)}
              onBlur={() => setTimeout(() => setMostrarListaTipos(false), 160)}
              onChange={(e) => setTituloTarea(e.target.value)}
              placeholder="Título o tipo de tarea"
              style={{ width: '100%', padding: '8px 10px', borderRadius: 9, border: '1px solid #C4D6D0', fontSize: 13, fontWeight: 600 }}
            />
            {mostrarListaTipos && (
              <div
                style={{
                  position: 'absolute',
                  top: '105%',
                  left: 0,
                  right: 0,
                  background: '#FFFFFF',
                  border: '1px solid #C4D6D0',
                  borderRadius: 10,
                  boxShadow: 'var(--tgr-shadow-lg)',
                  zIndex: 40,
                  maxHeight: 220,
                  overflowY: 'auto',
                }}
              >
                {TIPOS_TAREA_OPCIONES.map((op) => (
                  <button
                    key={op}
                    type="button"
                    onMouseDown={() => {
                      setTituloTarea(op);
                      setTipoTareaGuardado(op);
                      setMostrarListaTipos(false);
                    }}
                    style={{
                      display: 'block',
                      width: '100%',
                      textAlign: 'left',
                      padding: '8px 12px',
                      border: 'none',
                      background: tituloTarea === op ? '#E5F1EC' : 'transparent',
                      fontSize: 12.5,
                      fontWeight: tituloTarea === op ? 700 : 500,
                      color: '#11221E',
                      cursor: 'pointer',
                    }}
                  >
                    {op}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            className={`tgr-btn ${temaCancha === 'claro' ? 'tgr-btn-soft' : ''}`}
            onClick={() => setTemaCancha(temaCancha === 'claro' ? 'oscuro' : 'claro')}
          >
            {temaCancha === 'claro' ? 'Menta / Claro' : 'Verde Oscuro'}
          </button>
          <button
            type="button"
            className={`tgr-btn ${temaCancha === 'oscuro' ? 'tgr-btn-soft' : ''}`}
            onClick={() => setTemaCancha('oscuro')}
          >
            Campo Oscuro
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#46635B' }}>Color:</span>
            {COLORES_TRAZO.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => setColorActivo(hex)}
                aria-label={`Color ${hex}`}
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 5,
                  background: hex,
                  border: colorActivo === hex ? '2px solid #11221E' : '1px solid #C4D6D0',
                  cursor: 'pointer',
                }}
              />
            ))}

            <button type="button" className="tgr-btn" onClick={() => setEscala((s) => Math.min(1.15, Number((s + 0.05).toFixed(2))))}>
              <ZoomIn size={14} /> Agrandar
            </button>
            <button type="button" className="tgr-btn" onClick={() => setEscala((s) => Math.max(0.85, Number((s - 0.05).toFixed(2))))}>
              <ZoomOut size={14} /> Achicar
            </button>
            <button type="button" className="tgr-btn tgr-btn-soft" disabled={!seleccionId} onClick={togglePonchilloSeleccionado}>
              <Shirt size={14} /> Ponchillo
            </button>
            <button type="button" className="tgr-btn" disabled={!seleccionId} onClick={toggleLesionSeleccionado}>
              <HeartCrack size={14} /> Lesionado
            </button>
            <button type="button" className="tgr-btn tgr-btn-soft" onClick={borrarFlechaOLineaConBorrador}>
              <Eraser size={14} /> Borrador
            </button>
            <button type="button" className="tgr-btn tgr-btn-danger" disabled={!seleccionId} onClick={eliminarSeleccionado}>
              <Trash2 size={14} /> Eliminar
            </button>
          </div>

          <button type="button" className="tgr-btn" onClick={handleExportPng}>
            <Download size={14} /> PNG
          </button>
        </div>
      </div>

      {avisoEstado && (
        <div style={{ padding: '8px 12px', borderRadius: 9, background: '#E5F1EC', color: '#1F5143', fontSize: 12.5, fontWeight: 700 }}>
          {avisoEstado}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 310px', gap: 14, alignItems: 'start' }}>
        <div className="tgr-card" style={{ padding: 12, overflow: 'hidden' }}>
          <canvas
            ref={canvasRef}
            width={820}
            height={450}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
              borderRadius: 10,
              transform: `scale(${escala})`,
              transformOrigin: 'center center',
              touchAction: 'none',
              cursor: 'crosshair',
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="tgr-card" onPaste={handlePasteFoto} style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            <strong style={{ fontSize: 14, color: '#11221E' }}>Agregar jugador a equipo</strong>

            <label style={{ fontSize: 11.5, fontWeight: 700, color: '#46635B' }}>
              Equipo existente
              <select
                value={equipoDestinoId}
                onChange={(e) => setEquipoDestinoId(e.target.value)}
                style={{ width: '100%', marginTop: 3, padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12.5, background: '#FFFFFF' }}
              >
                {equipos.length === 0 ? (
                  <option value="">Sin equipos creados aún</option>
                ) : (
                  equipos.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      {eq.nombre || 'Equipo sin nombre'}
                    </option>
                  ))
                )}
              </select>
            </label>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  border: '1px solid #C4D6D0',
                  background: '#F4F8F6',
                  display: 'grid',
                  placeItems: 'center',
                  overflow: 'hidden',
                  flexShrink: 0,
                }}
              >
                {jugadorFoto ? (
                  <img src={jugadorFoto} alt="Jugador" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <Crop size={18} color="#46635B" />
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1 }}>
                <button type="button" className="tgr-btn" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => fileInputRef.current?.click()}>
                  Cargar foto (PC/iPad/iPhone)
                </button>
                <span style={{ fontSize: 10.5, color: '#46635B' }}>También puedes Pegar (Cmd/Ctrl+V)</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => handleArchivoFoto(e.target.files?.[0])}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 68px', gap: 8 }}>
              <input
                type="text"
                placeholder="Nombre del jugador"
                value={jugadorNombre}
                onChange={(e) => setJugadorNombre(e.target.value)}
                style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12.5 }}
              />
              <input
                type="text"
                placeholder="10"
                value={jugadorDorsal}
                onChange={(e) => setJugadorDorsal(e.target.value)}
                style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12.5 }}
              />
            </div>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#11221E', cursor: 'pointer' }}>
              <input type="checkbox" checked={jugadorLesionado} onChange={(e) => setJugadorLesionado(e.target.checked)} />
              Jugador lesionado (mostrar cruz roja)
            </label>

            <button type="button" className="tgr-btn tgr-btn-primary" onClick={handleAgregarJugadorAlCampo}>
              <UserPlus size={14} /> Agregar jugador al campo
            </button>
          </div>

          <div className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <strong style={{ fontSize: 14, color: '#11221E' }}>Elementos y figuras</strong>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
              <button type="button" className="tgr-btn" style={{ justifyContent: 'center', fontSize: 12 }} onClick={() => insertarElemento('balon')}>
                <CircleDot size={14} /> + Balón
              </button>
              <button type="button" className="tgr-btn" style={{ justifyContent: 'center', fontSize: 12 }} onClick={() => insertarElemento('porteria')}>
                <Goal size={14} /> + Portería
              </button>
              <button type="button" className="tgr-btn" style={{ justifyContent: 'center', fontSize: 12 }} onClick={() => insertarElemento('flecha')}>
                <MoveUpRight size={14} /> + Flecha / Línea
              </button>
              <button type="button" className="tgr-btn" style={{ justifyContent: 'center', fontSize: 12 }} onClick={() => insertarElemento('circulo')}>
                <Circle size={14} /> + Círculo
              </button>
              <button type="button" className="tgr-btn" style={{ justifyContent: 'center', fontSize: 12, gridColumn: '1 / -1' }} onClick={() => insertarElemento('rectangulo')}>
                <Square size={14} /> + Espacio / Rect.
              </button>
            </div>
          </div>

          <form onSubmit={handleGuardarEnTareas} className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <strong style={{ fontSize: 14, color: '#11221E' }}>Guardar en Tareas</strong>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
              <select
                value={tipoTareaGuardado}
                onChange={(e) => setTipoTareaGuardado(e.target.value)}
                style={{ padding: '7px 8px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }}
              >
                {TIPOS_TAREA_OPCIONES.map((op) => (
                  <option key={op} value={op}>{op}</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Subtipo / Fase"
                value={subtipoTarea}
                onChange={(e) => setSubtipoTarea(e.target.value)}
                style={{ padding: '7px 8px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }}
              />
            </div>

            <input
              type="text"
              placeholder="Objetivos"
              value={objetivos}
              onChange={(e) => setObjetivos(e.target.value)}
              style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
              <input
                type="text"
                placeholder="15 min"
                value={tiempo}
                onChange={(e) => setTiempo(e.target.value)}
                style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }}
              />
              <input
                type="text"
                placeholder="3 x 5 min"
                value={series}
                onChange={(e) => setSeries(e.target.value)}
                style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }}
              />
            </div>

            <input
              type="text"
              placeholder="Reglas de provocación"
              value={reglasProvocacion}
              onChange={(e) => setReglasProvocacion(e.target.value)}
              style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }}
            />

            <button type="submit" className="tgr-btn tgr-btn-primary">
              <BookmarkCheck size={14} /> Guardar en Tareas
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

  return (
    <PizarraRenderView
      tituloTarea={tituloTarea}
      setTituloTarea={setTituloTarea}
      mostrarListaTipos={mostrarListaTipos}
      setMostrarListaTipos={setMostrarListaTipos}
      temaCancha={temaCancha}
      setTemaCancha={setTemaCancha}
      escala={escala}
      setEscala={setEscala}
      colorActivo={colorActivo}
      setColorActivo={setColorActivo}
      seleccionId={seleccionId}
      togglePonchilloSeleccionado={togglePonchilloSeleccionado}
      toggleLesionSeleccionado={toggleLesionSeleccionado}
      borrarFlechaOLineaConBorrador={borrarFlechaOLineaConBorrador}
      eliminarSeleccionado={eliminarSeleccionado}
      canvasRef={canvasRef}
      handlePointerDown={handlePointerDown}
      handlePointerMove={handlePointerMove}
      handlePointerUp={handlePointerUp}
      equipos={equipos}
      equipoDestinoId={equipoDestinoId}
      setEquipoDestinoId={setEquipoDestinoId}
      jugadorFoto={jugadorFoto}
      fileInputRef={fileInputRef}
      handleArchivoFoto={handleArchivoFoto}
      handlePasteFoto={handlePasteFoto}
      jugadorNombre={jugadorNombre}
      setJugadorNombre={setJugadorNombre}
      jugadorDorsal={jugadorDorsal}
      setJugadorDorsal={setJugadorDorsal}
      jugadorLesionado={jugadorLesionado}
      setJugadorLesionado={setJugadorLesionado}
      handleAgregarJugadorAlCampo={handleAgregarJugadorAlCampo}
      insertarElemento={insertarElemento}
      tipoTareaGuardado={tipoTareaGuardado}
      setTipoTareaGuardado={setTipoTareaGuardado}
      subtipoTarea={subtipoTarea}
      setSubtipoTarea={setSubtipoTarea}
      objetivos={objetivos}
      setObjetivos={setObjetivos}
      tiempo={tiempo}
      setTiempo={setTiempo}
      series={series}
      setSeries={setSeries}
      reglasProvocacion={reglasProvocacion}
      setReglasProvocacion={setReglasProvocacion}
      onSaveTarea={onSaveTarea}
      elementos={elementos}
      avisoEstado={avisoEstado}
      mostrarAviso={mostrarAviso}
    />
  );
}

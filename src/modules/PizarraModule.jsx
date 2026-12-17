import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ZoomIn, ZoomOut, Hand, Shirt, HeartCrack, Eraser, Trash2, Download,
  CircleDot, Goal, MoveUpRight, Circle, Square, UserPlus, BookmarkCheck, RefreshCw,
} from 'lucide-react';

const PALETA = ['#2563EB', '#0EA5E9', '#16A34A', '#EA580C', '#DC2626', '#111827'];

function nuevoElemento(tipo, x, y, extra = {}) {
  return {
    id: `${tipo}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    tipo, x, y, x2: x + 95, y2: y - 40, w: 110, h: 72, r: 34,
    color: extra.color || '#DC2626', nombre: extra.nombre || '',
    dorsal: extra.dorsal || '', lesionado: Boolean(extra.lesionado),
    ponchillo: false, punteada: Boolean(extra.punteada), foto: extra.foto || '',
  };
}

export default function PizarraModule({ equipos = [], onSaveJugador, onSaveTarea }) {
  const canvasRef = useRef(null);
  const fileRef = useRef(null);
  const [tituloTarea, setTituloTarea] = useState('Ataque posicional y Finalización - Ejercicio 1');
  const [escala, setEscala] = useState(1);
  const [colorActivo, setColorActivo] = useState('#2563EB');
  const [modoTrazo, setModoTrazo] = useState(false);
  const [trazoTemp, setTrazoTemp] = useState(null);
  const [elementos, setElementos] = useState(() => [
    nuevoElemento('jugador', 285, 310, { color: '#2563EB', nombre: 'S. Sagredo', dorsal: '11' }),
    nuevoElemento('jugador', 485, 215, { color: '#2563EB', nombre: 'R. Ramírez', dorsal: '8' }),
    nuevoElemento('jugador', 510, 315, { color: '#2563EB', nombre: 'R. Tenorio', dorsal: '8' }),
  ]);
  const [selId, setSelId] = useState(null);
  const [drag, setDrag] = useState(null);
  const [equipoId, setEquipoId] = useState(equipos[0]?.id || '');
  const [foto, setFoto] = useState('');
  const [nombre, setNombre] = useState('');
  const [dorsal, setDorsal] = useState('10');
  const [lesionado, setLesionado] = useState(false);
  const [tipoTarea, setTipoTarea] = useState('Juego posición');
  const [subtipo, setSubtipo] = useState('Ataque organizado');
  const [objetivos, setObjetivos] = useState('');
  const [tiempo, setTiempo] = useState('15 min');
  const [series, setSeries] = useState('3 x 5 min');
  const [provocacion, setProvocacion] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    if (!equipoId && equipos.length > 0) setEquipoId(equipos[0].id);
  }, [equipos, equipoId]);

  const selElem = useMemo(() => elementos.find((e) => e.id === selId) || null, [elementos, selId]);
  const notificar = (m) => { setAviso(m); setTimeout(() => setAviso((p) => (p === m ? '' : p)), 2400); };

  function cargarImagen(file) {
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => setFoto(String(rd.result || ''));
    rd.readAsDataURL(file);
  }

  function pegarImagen(e) {
    const items = e.clipboardData?.items || [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].type?.startsWith('image/')) {
        const b = items[i].getAsFile();
        if (b) { cargarImagen(b); notificar('Foto pegada'); }
      }
    }
  }

  async function agregarJugadorCampo(forzarLesion = false) {
    const esLes = forzarLesion || lesionado;
    const nom = nombre.trim() || `Jugador ${elementos.filter((x) => x.tipo === 'jugador').length + 1}`;
    const dor = String(dorsal || '').trim();
    if (equipoId && typeof onSaveJugador === 'function') {
      try { await onSaveJugador({ equipo_id: equipoId, nombre: nom, dorsal: dor ? Number(dor) || dor : null, lesionado: esLes, foto_url: foto || null }); }
      catch { notificar('Agregado al campo'); }
    }
    const n = nuevoElemento('jugador', 420, 220, { color: colorActivo, nombre: nom, dorsal: dor, lesionado: esLes, foto });
    setElementos((p) => [...p, n]);
    setSelId(n.id);
    setNombre('');
    notificar(esLes ? 'Jugador lesionado agregado' : 'Jugador agregado al campo');
  }

  function insertarFigura(tipo) {
    if (tipo === 'flecha') { setModoTrazo(true); setSelId(null); notificar('Arrastra sobre el campo para trazar'); return; }
    if (tipo === 'jugador_lesionado') { return agregarJugadorCampo(true); }
    const n = nuevoElemento(tipo, tipo === 'porteria' ? 145 : 410, 225, { color: colorActivo, punteada: tipo === 'flecha' });
    setElementos((p) => [...p, n]);
    setSelId(n.id);
  }

  function aplicarColorSeleccion(col) {
    setColorActivo(col);
    if (selId) setElementos((p) => p.map((x) => (x.id === selId ? { ...x, color: col } : x)));
  }

  function alternarPonchillo() {
    if (!selId) return;
    setElementos((p) => p.map((x) => (x.id === selId && x.tipo === 'jugador' ? { ...x, ponchillo: !x.ponchillo, color: !x.ponchillo ? '#16A34A' : colorActivo } : x)));
  }

  function alternarLesionado() {
    if (!selId) return;
    setElementos((p) => p.map((x) => (x.id === selId && x.tipo === 'jugador' ? { ...x, lesionado: !x.lesionado } : x)));
  }

  function borrarTrazo() {
    const id = selElem?.tipo === 'flecha' ? selElem.id : [...elementos].reverse().find((x) => x.tipo === 'flecha')?.id;
    if (!id) { notificar('Selecciona o traza una flecha/línea'); return; }
    setElementos((p) => p.filter((x) => x.id !== id));
    if (selId === id) setSelId(null);
    notificar('Trazo borrado');
  }

  function eliminarSeleccionado() {
    if (!selId) return;
    setElementos((p) => p.filter((x) => x.id !== selId));
    setSelId(null);
  }

  function ptCanvas(e) {
    const c = canvasRef.current;
    if (!c) return { x: 0, y: 0 };
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  }

  function onDown(e) {
    const pt = ptCanvas(e);
    if (modoTrazo) { setTrazoTemp({ x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y }); return; }
    const hit = [...elementos].reverse().find((x) => {
      if (x.tipo === 'flecha') return pt.x >= Math.min(x.x, x.x2) - 14 && pt.x <= Math.max(x.x, x.x2) + 14 && pt.y >= Math.min(x.y, x.y2) - 14 && pt.y <= Math.max(x.y, x.y2) + 14;
      if (x.tipo === 'jugador' || x.tipo === 'balon' || x.tipo === 'circulo') return Math.hypot(pt.x - x.x, pt.y - x.y) <= (x.tipo === 'jugador' ? 25 : x.tipo === 'balon' ? 15 : x.r) + 6;
      return pt.x >= x.x - 6 && pt.x <= x.x + x.w + 6 && pt.y >= x.y - 6 && pt.y <= x.y + x.h + 6;
    });
    if (hit) { setSelId(hit.id); setDrag({ id: hit.id, ox: pt.x - hit.x, oy: pt.y - hit.y, ox2: (hit.x2 ?? hit.x) - pt.x, oy2: (hit.y2 ?? hit.y) - pt.y }); }
    else setSelId(null);
  }

  function onMove(e) {
    const pt = ptCanvas(e);
    if (modoTrazo && trazoTemp) { setTrazoTemp((p) => ({ ...p, x2: pt.x, y2: pt.y })); return; }
    if (!drag) return;
    setElementos((p) => p.map((x) => (x.id !== drag.id ? x : x.tipo === 'flecha' ? { ...x, x: pt.x - drag.ox, y: pt.y - drag.oy, x2: pt.x + drag.ox2, y2: pt.y + drag.oy2 } : { ...x, x: pt.x - drag.ox, y: pt.y - drag.oy })));
  }

  function onUp() {
    if (modoTrazo && trazoTemp) {
      if (Math.hypot(trazoTemp.x2 - trazoTemp.x1, trazoTemp.y2 - trazoTemp.y1) > 8) {
        const n = { id: `fl-${Date.now()}`, tipo: 'flecha', x: trazoTemp.x1, y: trazoTemp.y1, x2: trazoTemp.x2, y2: trazoTemp.y2, color: colorActivo, punteada: false };
        setElementos((p) => [...p, n]); setSelId(n.id);
      }
      setTrazoTemp(null); setModoTrazo(false);
    }
    setDrag(null);
  }

  useEffect(() => {
    const c = canvasRef.current; const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const W = c.width, H = c.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#F7F3E8';
    ctx.fillRect(0, 0, W, H);

    const mx = 46, my = 24, pw = W - mx * 2, ph = H - my * 2;
    const midX = mx + pw / 2, cy = my + ph / 2;
    ctx.strokeStyle = '#6B7280'; ctx.lineWidth = 2;
    ctx.strokeRect(mx, my, pw, ph);

    ctx.beginPath(); ctx.moveTo(midX, my); ctx.lineTo(midX, my + ph); ctx.stroke();
    ctx.beginPath(); ctx.arc(midX, cy, 62, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#6B7280'; ctx.beginPath(); ctx.arc(midX, cy, 3.5, 0, Math.PI * 2); ctx.fill();

    const agW = pw * 0.145, agH = ph * 0.62, agY = cy - agH / 2;
    const acW = pw * 0.055, acH = ph * 0.3, acY = cy - acH / 2;
    ctx.strokeRect(mx, agY, agW, agH);
    ctx.strokeRect(mx, acY, acW, acH);
    ctx.strokeRect(mx + pw - agW, agY, agW, agH);
    ctx.strokeRect(mx + pw - acW, acY, acW, acH);

    ctx.strokeRect(mx - 18, cy - acH * 0.36, 18, acH * 0.72);
    ctx.strokeRect(mx + pw, cy - acH * 0.36, 18, acH * 0.72);

    ctx.beginPath(); ctx.arc(mx + agW * 0.68, cy, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + pw - agW * 0.68, cy, 2.8, 0, Math.PI * 2); ctx.fill();

    const flecha = (x1, y1, x2, y2, col, act, dash) => {
      ctx.save(); ctx.strokeStyle = act ? '#E11D48' : col; ctx.fillStyle = act ? '#E11D48' : col;
      ctx.lineWidth = act ? 3 : 2.2;
      if (dash) ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.setLineDash([]);
      const a = Math.atan2(y2 - y1, x2 - x1);
      ctx.beginPath(); ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 10 * Math.cos(a - 0.5), y2 - 10 * Math.sin(a - 0.5));
      ctx.lineTo(x2 - 10 * Math.cos(a + 0.5), y2 - 10 * Math.sin(a + 0.5));
      ctx.closePath(); ctx.fill(); ctx.restore();
    };

    elementos.forEach((el) => {
      const act = el.id === selId;
      if (el.tipo === 'flecha') return flecha(el.x, el.y, el.x2, el.y2, el.color, act, el.punteada);
      if (el.tipo === 'circulo') { ctx.save(); ctx.strokeStyle = act ? '#E11D48' : el.color; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(el.x, el.y, el.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); return; }
      if (el.tipo === 'rectangulo') { ctx.save(); ctx.strokeStyle = act ? '#E11D48' : el.color; ctx.fillStyle = 'rgba(37,99,235,0.08)'; ctx.lineWidth = 2.2; ctx.fillRect(el.x, el.y, el.w, el.h); ctx.strokeRect(el.x, el.y, el.w, el.h); ctx.restore(); return; }
      if (el.tipo === 'porteria') { ctx.save(); ctx.strokeStyle = act ? '#E11D48' : '#374151'; ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 2.4; ctx.fillRect(el.x, el.y, 24, 62); ctx.strokeRect(el.x, el.y, 24, 62); ctx.restore(); return; }
      if (el.tipo === 'balon') { ctx.save(); ctx.fillStyle = '#FFF'; ctx.strokeStyle = act ? '#E11D48' : '#111827'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(el.x, el.y, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); return; }
      if (el.tipo === 'jugador') {
        ctx.save(); ctx.beginPath(); ctx.arc(el.x, el.y, 19, 0, Math.PI * 2);
        ctx.fillStyle = el.ponchillo ? '#16A34A' : el.color; ctx.fill();
        ctx.lineWidth = act ? 3 : 2; ctx.strokeStyle = act ? '#E11D48' : '#FFF'; ctx.stroke();
        ctx.fillStyle = '#FFF'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(el.dorsal || '•', el.x, el.y);
        if (el.nombre) {
          ctx.fillStyle = '#2563EB'; ctx.fillRect(el.x - 36, el.y + 22, 72, 16);
          ctx.fillStyle = '#FFF'; ctx.font = '600 10px sans-serif'; ctx.fillText(el.nombre, el.x, el.y + 30);
        }
        if (el.lesionado) { ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(el.x + 10, el.y - 16); ctx.lineTo(el.x + 20, el.y - 16); ctx.moveTo(el.x + 15, el.y - 21); ctx.lineTo(el.x + 15, el.y - 11); ctx.stroke(); }
        ctx.restore();
      }
    });
    if (trazoTemp) flecha(trazoTemp.x1, trazoTemp.y1, trazoTemp.x2, trazoTemp.y2, colorActivo, false, false);
  }, [elementos, selId, colorActivo, trazoTemp]);

  async function guardarTarea(e) {
    e.preventDefault();
    await onSaveTarea?.({ titulo: tituloTarea, tipo: tipoTarea, subtipo, objetivos, tiempo, series, reglas_provocacion: provocacion, imagen_url: canvasRef.current?.toDataURL('image/png') || '', elementos_json: elementos });
    notificar('Guardada en Tareas');
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
      <div className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: '#11221E', whiteSpace: 'nowrap' }}>Título de la tarea:</span>
          <input value={tituloTarea} onChange={(e) => setTituloTarea(e.target.value)} style={{ flex: 1, padding: '6px 10px', borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 12.5 }} />
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
          <button type="button" className="tgr-btn" style={{ padding: '5px 9px', fontSize: 11.5 }} onClick={() => setEscala((s) => Math.min(1.15, +(s + 0.05).toFixed(2)))}><ZoomIn size={13} /> Agrandar</button>
          <button type="button" className="tgr-btn" style={{ padding: '5px 9px', fontSize: 11.5 }} onClick={() => setEscala((s) => Math.max(0.85, +(s - 0.05).toFixed(2)))}><ZoomOut size={13} /> Achicar</button>
          <button type="button" className="tgr-btn" style={{ padding: '5px 9px', fontSize: 11.5 }} onClick={() => { setSelId(null); setModoTrazo(false); }}><Hand size={13} /> Soltar</button>
          <button type="button" className={`tgr-btn ${selElem?.ponchillo ? 'tgr-btn-soft' : ''}`} style={{ padding: '5px 9px', fontSize: 11.5 }} disabled={!selId} onClick={alternarPonchillo}><Shirt size={13} /> Ponchillo</button>
          <button type="button" className={`tgr-btn ${selElem?.lesionado ? 'tgr-btn-soft' : ''}`} style={{ padding: '5px 9px', fontSize: 11.5 }} disabled={!selId} onClick={alternarLesionado}><HeartCrack size={13} /> Lesionado</button>
          <button type="button" className="tgr-btn" style={{ padding: '5px 9px', fontSize: 11.5 }} onClick={borrarTrazo}><Eraser size={13} /> Borrador</button>
          <button type="button" className="tgr-btn tgr-btn-danger" style={{ padding: '5px 9px', fontSize: 11.5 }} disabled={!selId} onClick={eliminarSeleccionado}><Trash2 size={13} /> Eliminar</button>
          <button type="button" className="tgr-btn" style={{ padding: '5px 9px', fontSize: 11.5 }} onClick={() => { const a = document.createElement('a'); a.download = 'pizarra-tgr.png'; a.href = canvasRef.current?.toDataURL('image/png') || ''; a.click(); notificar('PNG descargado'); }}><Download size={13} /> PNG</button>
          <button type="button" className="tgr-btn" style={{ padding: '5px 9px', fontSize: 11.5 }} onClick={() => { setElementos([]); setSelId(null); notificar('Cancha reiniciada'); }}><RefreshCw size={13} /> Cambiar can</button>
          {PALETA.map((c) => <button key={c} type="button" onClick={() => aplicarColorSeleccion(c)} style={{ width: 16, height: 16, borderRadius: 3, background: c, border: colorActivo === c ? '2px solid #11221E' : '1px solid #CBD5E1', cursor: 'pointer' }} />)}
        </div>
      </div>

      {aviso && <div style={{ padding: '6px 12px', borderRadius: 8, background: '#E5F1EC', color: '#1F5143', fontSize: 12, fontWeight: 700 }}>{aviso}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 295px', gap: 12, alignItems: 'start' }}>
        <div className="tgr-card" style={{ padding: 10, overflow: 'hidden' }}>
          <canvas ref={canvasRef} width={820} height={470} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 8, transform: `scale(${escala})`, touchAction: 'none', cursor: 'crosshair' }} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="tgr-card" onPaste={pegarImagen} style={{ display: 'flex', flexDirection: 'column', gap: 7, padding: 11 }}>
            <strong style={{ fontSize: 13 }}>Agregar jugador y equipo</strong>
            <div style={{ fontSize: 11, color: '#46635B' }}>Equipo</div>
            <select value={equipoId} onChange={(e) => setEquipoId(e.target.value)} style={{ padding: '6px 8px', borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 12 }}>
              {equipos.length === 0 ? <option value="">Bolivia sub-20</option> : equipos.map((eq) => <option key={eq.id} value={eq.id}>{eq.nombre}</option>)}
            </select>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <div style={{ width: 42, height: 42, borderRadius: '50%', border: '1px solid #C4D6D0', overflow: 'hidden', display: 'grid', placeItems: 'center', background: '#F4F8F6' }}>
                {foto ? <img src={foto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 11, fontWeight: 700, color: '#46635B' }}>Foto</span>}
              </div>
              <button type="button" className="tgr-btn" style={{ padding: '5px 10px', fontSize: 11.5 }} onClick={() => fileRef.current?.click()}>Cargar foto</button>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => cargarImagen(e.target.files?.[0])} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 64px', gap: 6 }}>
              <div><div style={{ fontSize: 10.5, color: '#46635B' }}>Nombre</div><input placeholder="10" value={nombre} onChange={(e) => setNombre(e.target.value)} style={{ width: '100%', padding: '5px 8px', borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 12 }} /></div>
              <div><div style={{ fontSize: 10.5, color: '#46635B' }}>Dorsal / Nombre</div><input value={dorsal} onChange={(e) => setDorsal(e.target.value)} style={{ width: '100%', padding: '5px 8px', borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 12 }} /></div>
            </div>
            <button type="button" className="tgr-btn tgr-btn-primary" style={{ padding: '7px 10px', fontSize: 12, justifyContent: 'center' }} onClick={() => agregarJugadorCampo(false)}><UserPlus size={13} /> + Agregar jugador al campo</button>
          </div>

          <div className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 7, padding: 11 }}>
            <strong style={{ fontSize: 13 }}>Elementos y figuras</strong>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <button type="button" className="tgr-btn" style={{ padding: '5px 8px', fontSize: 11.5, justifyContent: 'center' }} onClick={() => insertarFigura('balon')}><CircleDot size={13} /> + Balón</button>
              <button type="button" className="tgr-btn" style={{ padding: '5px 8px', fontSize: 11.5, justifyContent: 'center' }} onClick={() => insertarFigura('porteria')}><Goal size={13} /> + Portería</button>
              <button type="button" className="tgr-btn" style={{ padding: '5px 8px', fontSize: 11.5, justifyContent: 'center' }} onClick={() => insertarFigura('flecha')}><MoveUpRight size={13} /> + Flecha / Línea</button>
              <button type="button" className="tgr-btn" style={{ padding: '5px 8px', fontSize: 11.5, justifyContent: 'center' }} onClick={() => insertarFigura('circulo')}><Circle size={13} /> + Círculo</button>
              <button type="button" className="tgr-btn" style={{ padding: '5px 8px', fontSize: 11.5, justifyContent: 'center' }} onClick={() => insertarFigura('rectangulo')}><Square size={13} /> + Espacio / Rect.</button>
              <button type="button" className="tgr-btn" style={{ padding: '5px 8px', fontSize: 11.5, justifyContent: 'center' }} onClick={() => insertarFigura('jugador_lesionado')}><HeartCrack size={13} /> + Jugador lesionado</button>
            </div>
          </div>

          <form onSubmit={guardarTarea} className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 7, padding: 11 }}>
            <strong style={{ fontSize: 13 }}>Guardar en Tareas</strong>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <select value={tipoTarea} onChange={(e) => setTipoTarea(e.target.value)} style={{ padding: '5px 7px', borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 11.5 }}><option>Juego posición</option><option>Rondo / Posesión</option><option>Transición</option><option>ABP</option></select>
              <select value={subtipo} onChange={(e) => setSubtipo(e.target.value)} style={{ padding: '5px 7px', borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 11.5 }}><option>Ataque organizado</option><option>Presión tras pérdida</option><option>Bloque bajo</option></select>
            </div>
            <input placeholder="Objetivos" value={objetivos} onChange={(e) => setObjetivos(e.target.value)} style={{ padding: '6px 8px', borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 11.5 }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <input value={tiempo} onChange={(e) => setTiempo(e.target.value)} style={{ padding: '6px 8px', borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 11.5 }} />
              <input value={series} onChange={(e) => setSeries(e.target.value)} style={{ padding: '6px 8px', borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 11.5 }} />
            </div>
            <input placeholder="Reglas de provocación" value={provocacion} onChange={(e) => setProvocacion(e.target.value)} style={{ padding: '6px 8px', borderRadius: 7, border: '1px solid #C4D6D0', fontSize: 11.5 }} />
            <button type="submit" className="tgr-btn tgr-btn-primary" style={{ padding: '7px 10px', fontSize: 12, justifyContent: 'center' }}><BookmarkCheck size={13} /> Guardar en Tareas</button>
          </form>
        </div>
      </div>
    </div>
  );
}

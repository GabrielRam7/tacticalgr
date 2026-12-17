import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ZoomIn, ZoomOut, Shirt, HeartCrack, Eraser, Trash2, Download,
  CircleDot, Goal, MoveUpRight, Circle, Square, Crop, BookmarkCheck,
} from 'lucide-react';

const COLORES = ['#1F5143', '#0F766E', '#1D4ED8', '#C2410C', '#B91C1C', '#11221E'];

function makeItem(tipo, x, y, extra = {}) {
  return {
    id: `${tipo}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    tipo, x, y, x2: x + 90, y2: y - 30, w: 110, h: 70, r: 34,
    color: extra.color || '#1F5143', nombre: extra.nombre || '',
    dorsal: extra.dorsal || '', lesionado: Boolean(extra.lesionado),
    ponchillo: false, foto: extra.foto || '',
  };
}

export default function PizarraModule({ equipos = [], onSaveJugador, onSaveTarea }) {
  const canvasRef = useRef(null);
  const fileRef = useRef(null);
  const [titulo, setTitulo] = useState('Tarea Táctica');
  const [modoCancha, setModoCancha] = useState('menta');
  const [escala, setEscala] = useState(1);
  const [color, setColor] = useState('#1F5143');
  const [modoTrazo, setModoTrazo] = useState(false);
  const [trazoTemp, setTrazoTemp] = useState(null);
  const [items, setItems] = useState([]);
  const [selId, setSelId] = useState(null);
  const [drag, setDrag] = useState(null);
  const [equipoId, setEquipoId] = useState(equipos[0]?.id || '');
  const [nombre, setNombre] = useState('');
  const [dorsal, setDorsal] = useState('10');
  const [lesionado, setLesionado] = useState(false);
  const [foto, setFoto] = useState('');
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

  const selItem = useMemo(() => items.find((i) => i.id === selId) || null, [items, selId]);
  const ping = (m) => { setAviso(m); setTimeout(() => setAviso((p) => (p === m ? '' : p)), 2400); };

  function leerFoto(file) {
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => setFoto(String(rd.result || ''));
    rd.readAsDataURL(file);
  }

  function pegarFoto(e) {
    const list = e.clipboardData?.items || [];
    for (let i = 0; i < list.length; i++) {
      if (list[i].type?.startsWith('image/')) {
        const b = list[i].getAsFile();
        if (b) { leerFoto(b); ping('Foto pegada'); }
      }
    }
  }

  async function agregarJugador() {
    const nom = nombre.trim() || `Jugador ${items.filter((x) => x.tipo === 'jugador').length + 1}`;
    const dor = String(dorsal || '').trim();
    if (equipoId && typeof onSaveJugador === 'function') {
      try { await onSaveJugador({ equipo_id: equipoId, nombre: nom, dorsal: dor ? Number(dor) || dor : null, lesionado, foto_url: foto || null }); }
      catch { ping('Colocado en cancha'); }
    }
    const nuevo = makeItem('jugador', 250, 220, { color, nombre: nom, dorsal: dor, lesionado, foto });
    setItems((p) => [...p, nuevo]);
    setSelId(nuevo.id);
    setNombre('');
    ping('Jugador agregado al campo');
  }

  function addFigura(tipo) {
    if (tipo === 'flecha') { setModoTrazo(true); setSelId(null); ping('Arrastra en la cancha para trazar'); return; }
    const n = makeItem(tipo, tipo === 'porteria' ? 110 : 340, 225, { color });
    setItems((p) => [...p, n]);
    setSelId(n.id);
  }

  function aplicarPonchillo() {
    if (!selId) return;
    setItems((p) => p.map((x) => (x.id === selId && x.tipo === 'jugador' ? { ...x, ponchillo: !x.ponchillo, color: !x.ponchillo ? '#C2410C' : color } : x)));
  }

  function aplicarLesion() {
    if (!selId) return;
    setItems((p) => p.map((x) => (x.id === selId && x.tipo === 'jugador' ? { ...x, lesionado: !x.lesionado } : x)));
  }

  function usarBorrador() {
    const obj = selItem?.tipo === 'flecha' ? selItem.id : [...items].reverse().find((x) => x.tipo === 'flecha')?.id;
    if (!obj) { ping('Selecciona o traza una flecha/línea'); return; }
    setItems((p) => p.filter((x) => x.id !== obj));
    if (selId === obj) setSelId(null);
    ping('Trazo borrado');
  }

  function borrarSeleccion() {
    if (!selId) return;
    setItems((p) => p.filter((x) => x.id !== selId));
    setSelId(null);
  }

  function coords(e) {
    const c = canvasRef.current;
    if (!c) return { x: 0, y: 0 };
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  }

  function down(e) {
    const pt = coords(e);
    if (modoTrazo) { setTrazoTemp({ x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y }); return; }
    const hit = [...items].reverse().find((x) => {
      if (x.tipo === 'flecha') return pt.x >= Math.min(x.x, x.x2) - 14 && pt.x <= Math.max(x.x, x.x2) + 14 && pt.y >= Math.min(x.y, x.y2) - 14 && pt.y <= Math.max(x.y, x.y2) + 14;
      if (x.tipo === 'jugador' || x.tipo === 'balon' || x.tipo === 'circulo') return Math.hypot(pt.x - x.x, pt.y - x.y) <= (x.tipo === 'jugador' ? 24 : x.tipo === 'balon' ? 14 : x.r) + 6;
      return pt.x >= x.x - 6 && pt.x <= x.x + x.w + 6 && pt.y >= x.y - 6 && pt.y <= x.y + x.h + 6;
    });
    if (hit) { setSelId(hit.id); setDrag({ id: hit.id, ox: pt.x - hit.x, oy: pt.y - hit.y, ox2: x2Or(hit) - pt.x, oy2: y2Or(hit) - pt.y }); }
    else setSelId(null);
  }

  function x2Or(x) { return x.x2 ?? x.x; }
  function y2Or(x) { return x.y2 ?? x.y; }

  function move(e) {
    const pt = coords(e);
    if (modoTrazo && trazoTemp) { setTrazoTemp((p) => ({ ...p, x2: pt.x, y2: pt.y })); return; }
    if (!drag) return;
    setItems((p) => p.map((x) => (x.id !== drag.id ? x : x.tipo === 'flecha' ? { ...x, x: pt.x - drag.ox, y: pt.y - drag.oy, x2: pt.x + drag.ox2, y2: pt.y + drag.oy2 } : { ...x, x: pt.x - drag.ox, y: pt.y - drag.oy })));
  }

  function up() {
    if (modoTrazo && trazoTemp) {
      if (Math.hypot(trazoTemp.x2 - trazoTemp.x1, trazoTemp.y2 - trazoTemp.y1) > 8) {
        const n = { id: `fl-${Date.now()}`, tipo: 'flecha', x: trazoTemp.x1, y: trazoTemp.y1, x2: trazoTemp.x2, y2: trazoTemp.y2, color };
        setItems((p) => [...p, n]); setSelId(n.id);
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
    const esMenta = modoCancha === 'menta';
    const esBlanco = modoCancha === 'blanco';
    ctx.fillStyle = esMenta ? '#E8F3EE' : esBlanco ? '#FFFFFF' : '#132A23';
    ctx.fillRect(0, 0, W, H);
    const mx = 38, my = 26, pw = W - mx * 2, ph = H - my * 2, cy = my + ph / 2, midX = mx + pw * 0.72;
    const lineC = esBlanco ? '#111827' : esMenta ? '#1F5143' : '#D1E7DF';
    ctx.strokeStyle = lineC; ctx.lineWidth = 2.2;
    ctx.strokeRect(mx, my, pw, ph);
    ctx.beginPath(); ctx.moveTo(midX, my); ctx.lineTo(midX, my + ph); ctx.stroke();
    ctx.beginPath(); ctx.arc(midX, cy, Math.min(ph * 0.21, 76), 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = lineC; ctx.beginPath(); ctx.arc(midX, cy, 3.5, 0, Math.PI * 2); ctx.fill();
    const agW = pw * 0.24, agH = ph * 0.62; ctx.strokeRect(mx, cy - agH / 2, agW, agH);
    const acW = pw * 0.095, acH = ph * 0.31; ctx.strokeRect(mx, cy - acH / 2, acW, acH);
    const penX = mx + agW * 0.66; ctx.beginPath(); ctx.arc(penX, cy, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(penX, cy, 58, -0.75, 0.75); ctx.stroke();
    ctx.strokeRect(mx - 18, cy - acH * 0.38, 18, acH * 0.76);

    const drawArrow = (x1, y1, x2, y2, col, active) => {
      ctx.save(); ctx.strokeStyle = active ? '#E11D48' : col; ctx.fillStyle = active ? '#E11D48' : col; ctx.lineWidth = active ? 3.5 : 2.5;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      const a = Math.atan2(y2 - y1, x2 - x1);
      ctx.beginPath(); ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 11 * Math.cos(a - 0.5), y2 - 11 * Math.sin(a - 0.5));
      ctx.lineTo(x2 - 11 * Math.cos(a + 0.5), y2 - 11 * Math.sin(a + 0.5));
      ctx.closePath(); ctx.fill(); ctx.restore();
    };

    items.forEach((el) => {
      const act = el.id === selId;
      if (el.tipo === 'flecha') return drawArrow(el.x, el.y, el.x2, el.y2, el.color, act);
      if (el.tipo === 'circulo') { ctx.save(); ctx.strokeStyle = act ? '#E11D48' : el.color; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(el.x, el.y, el.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); return; }
      if (el.tipo === 'rectangulo') { ctx.save(); ctx.strokeStyle = act ? '#E11D48' : el.color; ctx.fillStyle = 'rgba(31,81,67,0.08)'; ctx.lineWidth = 2.2; ctx.fillRect(el.x, el.y, el.w, el.h); ctx.strokeRect(el.x, el.y, el.w, el.h); ctx.restore(); return; }
      if (el.tipo === 'porteria') { ctx.save(); ctx.strokeStyle = act ? '#E11D48' : '#11221E'; ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.5; ctx.fillRect(el.x, el.y, 26, 66); ctx.strokeRect(el.x, el.y, 26, 66); ctx.restore(); return; }
      if (el.tipo === 'balon') { ctx.save(); ctx.fillStyle = '#FFF'; ctx.strokeStyle = act ? '#E11D48' : '#11221E'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(el.x, el.y, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); return; }
      if (el.tipo === 'jugador') {
        ctx.save(); ctx.beginPath(); ctx.arc(el.x, el.y, 21, 0, Math.PI * 2);
        ctx.fillStyle = el.ponchillo ? '#EA580C' : el.color; ctx.fill();
        ctx.lineWidth = act ? 3 : 2; ctx.strokeStyle = act ? '#E11D48' : '#FFF'; ctx.stroke();
        ctx.fillStyle = '#FFF'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(el.dorsal || '•', el.x, el.y);
        if (el.nombre) { ctx.fillStyle = modoCancha === 'oscuro' ? '#E6F2EE' : '#11221E'; ctx.font = 'bold 11px sans-serif'; ctx.fillText(el.nombre, el.x, el.y + 32); }
        if (el.lesionado) { ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(el.x + 10, el.y - 15); ctx.lineTo(el.x + 20, el.y - 15); ctx.moveTo(el.x + 15, el.y - 20); ctx.lineTo(el.x + 15, el.y - 10); ctx.stroke(); }
        ctx.restore();
      }
    });
    if (trazoTemp) drawArrow(trazoTemp.x1, trazoTemp.y1, trazoTemp.x2, trazoTemp.y2, color, false);
  }, [items, selId, modoCancha, color, trazoTemp]);

  async function guardarTarea(e) {
    e.preventDefault();
    await onSaveTarea?.({ titulo: `${tipoTarea} — ${titulo}`, tipo: tipoTarea, subtipo, objetivos, tiempo, series, reglas_provocacion: provocacion, imagen_url: canvasRef.current?.toDataURL('image/png') || '', elementos_json: items });
    ping('Guardada en Tareas');
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
      <div className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <input value={titulo} onChange={(e) => setTitulo(e.target.value)} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #C4D6D0', fontWeight: 600, minWidth: 180 }} />
          <button type="button" className={`tgr-btn ${modoCancha === 'menta' ? 'tgr-btn-soft' : ''}`} onClick={() => setModoCancha(modoCancha === 'menta' ? 'oscuro' : 'menta')}>{modoCancha === 'menta' ? 'Menta / Oscuro' : 'Verde Oscuro'}</button>
          <button type="button" className={`tgr-btn ${modoCancha === 'blanco' ? 'tgr-btn-soft' : ''}`} onClick={() => setModoCancha('blanco')}>Blanco líneas negras</button>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#46635B' }}>Color:</span>
            {COLORES.map((c) => <button key={c} type="button" onClick={() => setColor(c)} style={{ width: 20, height: 20, borderRadius: 5, background: c, border: color === c ? '2px solid #11221E' : '1px solid #C4D6D0', cursor: 'pointer' }} />)}
            <button type="button" className="tgr-btn" onClick={() => setEscala((s) => Math.min(1.15, +(s + 0.05).toFixed(2)))}><ZoomIn size={14} /> Agrandar</button>
            <button type="button" className="tgr-btn" onClick={() => setEscala((s) => Math.max(0.85, +(s - 0.05).toFixed(2)))}><ZoomOut size={14} /> Achicar</button>
            <button type="button" className="tgr-btn tgr-btn-soft" disabled={!selId} onClick={aplicarPonchillo}><Shirt size={14} /> Ponchillo</button>
            <button type="button" className="tgr-btn" disabled={!selId} onClick={aplicarLesion}><HeartCrack size={14} /> Lesionado</button>
            <button type="button" className="tgr-btn tgr-btn-soft" onClick={usarBorrador}><Eraser size={14} /> Borrador</button>
            <button type="button" className="tgr-btn tgr-btn-danger" disabled={!selId} onClick={borrarSeleccion}><Trash2 size={14} /> Eliminar</button>
          </div>
          <button type="button" className="tgr-btn" onClick={() => { const a = document.createElement('a'); a.download = 'pizarra-tgr.png'; a.href = canvasRef.current?.toDataURL('image/png') || ''; a.click(); ping('PNG descargado'); }}><Download size={14} /> PNG</button>
        </div>
      </div>
      {aviso && <div style={{ padding: '7px 12px', borderRadius: 8, background: '#E5F1EC', color: '#1F5143', fontSize: 12, fontWeight: 700 }}>{aviso}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 310px', gap: 14, alignItems: 'start' }}>
        <div className="tgr-card" style={{ padding: 12, overflow: 'hidden' }}>
          <canvas ref={canvasRef} width={820} height={450} onPointerDown={down} onPointerMove={move} onPointerUp={up} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 10, transform: `scale(${escala})`, touchAction: 'none', cursor: 'crosshair' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="tgr-card" onPaste={pegarFoto} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <strong style={{ fontSize: 14 }}>Jugador (Foto Carné + Estado)</strong>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 46, height: 46, borderRadius: '50%', border: '1px solid #C4D6D0', overflow: 'hidden', display: 'grid', placeItems: 'center', background: '#F4F8F6' }}>
                {foto ? <img src={foto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Crop size={18} color="#46635B" />}
              </div>
              <div style={{ flex: 1 }}>
                <button type="button" className="tgr-btn" style={{ padding: '5px 9px', fontSize: 12 }} onClick={() => fileRef.current?.click()}>Cargar foto (PC/iPad/iPhone)</button>
                <div style={{ fontSize: 10.5, color: '#46635B' }}>También puedes Pegar (Cmd/Ctrl+V)</div>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => leerFoto(e.target.files?.[0])} />
              </div>
            </div>
            {equipos.length > 0 && <select value={equipoId} onChange={(e) => setEquipoId(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }}>{equipos.map((eq) => <option key={eq.id} value={eq.id}>{eq.nombre}</option>)}</select>}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 64px', gap: 8 }}>
              <input placeholder="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }} />
              <input placeholder="10" value={dorsal} onChange={(e) => setDorsal(e.target.value)} style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }} />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}><input type="checkbox" checked={lesionado} onChange={(e) => setLesionado(e.target.checked)} />Jugador lesionado (mostrar cruz roja)</label>
            <button type="button" className="tgr-btn tgr-btn-primary" onClick={agregarJugador}>+ Agregar jugador al campo</button>
          </div>
          <div className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <strong style={{ fontSize: 14 }}>Elementos y figuras</strong>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
              <button type="button" className="tgr-btn" style={{ justifyContent: 'center', fontSize: 12 }} onClick={() => addFigura('balon')}><CircleDot size={14} /> + Balón</button>
              <button type="button" className="tgr-btn" style={{ justifyContent: 'center', fontSize: 12 }} onClick={() => addFigura('porteria')}><Goal size={14} /> + Porteria</button>
              <button type="button" className="tgr-btn" style={{ justifyContent: 'center', fontSize: 12 }} onClick={() => addFigura('flecha')}><MoveUpRight size={14} /> + Flecha / Línea</button>
              <button type="button" className="tgr-btn" style={{ justifyContent: 'center', fontSize: 12 }} onClick={() => addFigura('circulo')}><Circle size={14} /> + Círculo</button>
              <button type="button" className="tgr-btn" style={{ justifyContent: 'center', fontSize: 12, gridColumn: '1 / -1' }} onClick={() => addFigura('rectangulo')}><Square size={14} /> + Espacio / Rect.</button>
            </div>
          </div>
          <form onSubmit={guardarTarea} className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <strong style={{ fontSize: 14 }}>Guardar en Tareas</strong>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
              <select value={tipoTarea} onChange={(e) => setTipoTarea(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }}><option>Juego posición</option><option>Rondo / Posesión</option><option>Transición</option><option>ABP</option></select>
              <select value={subtipo} onChange={(e) => setSubtipo(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }}><option>Ataque organizado</option><option>Presión tras pérdida</option><option>Bloque bajo</option></select>
            </div>
            <input placeholder="Objetivos" value={objetivos} onChange={(e) => setObjetivos(e.target.value)} style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
              <input value={tiempo} onChange={(e) => setTiempo(e.target.value)} style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }} />
              <input value={series} onChange={(e) => setSeries(e.target.value)} style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }} />
            </div>
            <input placeholder="Reglas de provocación" value={provocacion} onChange={(e) => setProvocacion(e.target.value)} style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #C4D6D0', fontSize: 12 }} />
            <button type="submit" className="tgr-btn tgr-btn-primary"><BookmarkCheck size={14} /> Guardar en Tareas</button>
          </form>
        </div>
      </div>
    </div>
  );
}

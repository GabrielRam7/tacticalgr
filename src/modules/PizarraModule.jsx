import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ZoomIn, ZoomOut, Hand, Shirt, HeartCrack, Eraser, Trash2, Download,
  CircleDot, Goal, MoveUpRight, Circle, Square, UserPlus, BookmarkCheck, RefreshCw,
} from 'lucide-react';

const PALETA = ['#2563EB', '#0EA5E9', '#16A34A', '#EA580C', '#DC2626', '#111827'];
const ESTILOS_CAMPO = [
  { id: 'crema', fondo: '#F7F3E8', linea: '#6B7280', zona: 'rgba(37, 99, 235, 0.12)' },
  { id: 'menta', fondo: '#E8F3EE', linea: '#1F5143', zona: 'rgba(15, 118, 110, 0.14)' },
  { id: 'blanco', fondo: '#FFFFFF', linea: '#1F2937', zona: 'rgba(37, 99, 235, 0.10)' },
];

function elem(tipo, x, y, extra = {}) {
  return {
    id: `${tipo}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    tipo, x, y, x2: extra.x2 ?? x + 90, y2: extra.y2 ?? y - 35,
    w: extra.w ?? 120, h: extra.h ?? 155, r: extra.r ?? 36,
    color: extra.color || '#DC2626', nombre: extra.nombre || '',
    dorsal: extra.dorsal || '', lesionado: Boolean(extra.lesionado),
    ponchillo: Boolean(extra.ponchillo), punteada: Boolean(extra.punteada),
    foto: extra.foto || '', badgePos: extra.badgePos || 'top-right',
  };
}

const INICIAL = [
  elem('porteria', 96, 198, { color: '#4B5563' }),
  elem('porteria', 700, 198, { color: '#4B5563' }),
  elem('ficha', 186, 262, { color: '#16A34A', dorsal: '1' }),
  elem('jugador', 256, 232, { color: '#2563EB', nombre: 'S. Sagredo', dorsal: '11' }),
  elem('jugador', 268, 326, { color: '#2563EB', nombre: 'R. Tenorio', dorsal: '6' }),
  elem('jugador', 376, 152, { color: '#2563EB', nombre: 'S. Sagredo', dorsal: '11', badgePos: 'top-right' }),
  elem('balon', 416, 174, { color: '#111827' }),
  elem('ficha', 428, 224, { color: '#DC2626', dorsal: '4' }),
  elem('ficha', 412, 298, { color: '#DC2626', dorsal: '5' }),
  elem('jugador', 494, 384, { color: '#2563EB', nombre: 'R. Tenorio', dorsal: '5', badgePos: 'top-right' }),
  elem('jugador', 528, 196, { color: '#2563EB', nombre: 'R. Ramírez', dorsal: '8', badgePos: 'top-right' }),
  elem('rectangulo', 480, 182, { color: '#2563EB', w: 118, h: 168 }),
  elem('jugador', 522, 324, { color: '#2563EB', nombre: 'R. Ramírez', dorsal: '', lesionado: true }),
  elem('ficha', 584, 114, { color: '#DC2626', dorsal: '2' }),
  elem('ficha', 628, 256, { color: '#DC2626', dorsal: '5' }),
  elem('ficha', 636, 398, { color: '#DC2626', dorsal: '3' }),
  elem('ficha', 744, 260, { color: '#16A34A', dorsal: '1' }),
  elem('flecha', 392, 145, { color: '#1F2937', x2: 505, y2: 185, punteada: true }),
  elem('flecha', 552, 206, { color: '#DC2626', x2: 678, y2: 244, punteada: false }),
];

export default function PizarraModule({ equipos = [], onSaveJugador, onSaveTarea }) {
  const canvasRef = useRef(null);
  const fileRef = useRef(null);
  const [tituloTarea, setTituloTarea] = useState('Ataque posicional y Finalización — Ejercicio 1');
  const [escala, setEscala] = useState(1);
  const [idxCampo, setIdxCampo] = useState(0);
  const [colorActivo, setColorActivo] = useState('#2563EB');
  const [modoTrazo, setModoTrazo] = useState(false);
  const [trazoTemp, setTrazoTemp] = useState(null);
  const [elementos, setElementos] = useState(INICIAL);
  const [selId, setSelId] = useState('jugador-sel');
  const [drag, setDrag] = useState(null);
  const [equipoId, setEquipoId] = useState(equipos[0]?.id || '');
  const [foto, setFoto] = useState("");
  const [cropImg, setCropImg] = useState("");
  const [cropZoom, setCropZoom] = useState(1.15);
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const imgCacheRef = useRef({});
  const [jugadorExistenteId, setJugadorExistenteId] = useState('');
  const [nombre, setNombre] = useState('R. Ramírez');
  const [dorsal, setDorsal] = useState('10');
  const [lesionado, setLesionado] = useState(false);
  const [tipoTarea, setTipoTarea] = useState('Juego posición');
  const [subtipo, setSubtipo] = useState('Ataque organizado');
  const [objetivos, setObjetivos] = useState('Amplitud y finalización rápida');
  const [tiempo, setTiempo] = useState('15 min');
    const [provocacion, setProvocacion] = useState('3 pases antes de finalizar');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    if (!equipoId && equipos.length > 0) setEquipoId(equipos[0].id);
  }, [equipos, equipoId]);

  const selElem = useMemo(() => elementos.find((e) => e.id === selId) || null, [elementos, selId]);
  const ping = (m) => { setAviso(m); setTimeout(() => setAviso((p) => (p === m ? '' : p)), 2200); };

  
  const equipoActual = useMemo(() => equipos.find((eq) => String(eq.id) === String(equipoId)) || null, [equipos, equipoId]);
  const jugadoresEquipo = useMemo(() => {
    if (!equipoActual) return [];
    if (Array.isArray(equipoActual.jugadores)) return equipoActual.jugadores;
    if (Array.isArray(equipoActual.players)) return equipoActual.players;
    return [];
  }, [equipoActual]);

  function abrirRecorte(src) {
    if (!src) return;
    setCropImg(src);
    setCropZoom(1.15);
    setCropX(0);
    setCropY(0);
  }

  function confirmarRecorte() {
    if (!cropImg) return;
    const img = new Image();
    img.onload = () => {
      const out = document.createElement("canvas");
      out.width = 240;
      out.height = 240;
      const g = out.getContext("2d");
      g.fillStyle = "#FFFFFF";
      g.fillRect(0, 0, 240, 240);
      const base = Math.max(240 / img.width, 240 / img.height) * cropZoom;
      const dw = img.width * base;
      const dh = img.height * base;
      g.drawImage(img, 120 - dw / 2 + cropX, 120 - dh / 2 + cropY, dw, dh);
      setFoto(out.toDataURL("image/png"));
      setCropImg("");
      ping("Foto recortada lista");
    };
    img.src = cropImg;
  }

  function seleccionarJugadorExistente(id) {
    setJugadorExistenteId(id);
    const found = jugadoresEquipo.find((j) => String(j.id) === String(id));
    if (found) {
      setNombre(found.nombre || found.name || "");
      setDorsal(String(found.dorsal ?? found.numero ?? ""));
      if (found.foto_url || found.foto) setFoto(found.foto_url || found.foto);
      setLesionado(Boolean(found.lesionado));
    }
  }

  function abrirRecorte(src) {
    if (!src) return;
    setCropImg(src);
    setCropZoom(1.15);
    setCropX(0);
    setCropY(0);
  }

  function confirmarRecorte() {
    if (!cropImg) return;
    const img = new Image();
    img.onload = () => {
      const out = document.createElement("canvas");
      out.width = 240;
      out.height = 240;
      const g = out.getContext("2d");
      g.fillStyle = "#FFFFFF";
      g.fillRect(0, 0, 240, 240);
      const base = Math.max(240 / img.width, 240 / img.height) * cropZoom;
      const dw = img.width * base;
      const dh = img.height * base;
      g.drawImage(img, 120 - dw / 2 + cropX, 120 - dh / 2 + cropY, dw, dh);
      const dataUrl = out.toDataURL("image/png");
      setFoto(dataUrl);
      setCropImg("");
      ping("Foto recortada lista");
    };
    img.src = cropImg;
  }

  function abrirRecorte(src) {
    if (!src) return;
    setCropImg(src);
    setCropZoom(1.15);
    setCropX(0);
    setCropY(0);
  }

  function confirmarRecorte() {
    if (!cropImg) return;
    const img = new Image();
    img.onload = () => {
      const out = document.createElement("canvas");
      out.width = 240;
      out.height = 240;
      const g = out.getContext("2d");
      g.fillStyle = "#FFFFFF";
      g.fillRect(0, 0, 240, 240);
      const base = Math.max(240 / img.width, 240 / img.height) * cropZoom;
      const dw = img.width * base;
      const dh = img.height * base;
      g.drawImage(img, 120 - dw / 2 + cropX, 120 - dh / 2 + cropY, dw, dh);
      const dataUrl = out.toDataURL("image/png");
      setFoto(dataUrl);
      setCropImg("");
      ping("Foto recortada lista");
    };
    img.src = cropImg;
  }

  function abrirRecorte(src) {
    if (!src) return;
    setCropImg(String(src));
    setCropZoom(1.15);
    setCropX(0);
    setCropY(0);
  }

  function confirmarRecorte() {
    if (!cropImg) return;
    const img = new Image();
    img.onload = () => {
      const out = document.createElement("canvas");
      out.width = 240;
      out.height = 240;
      const g = out.getContext("2d");
      g.fillStyle = "#FFFFFF";
      g.fillRect(0, 0, 240, 240);
      const base = Math.max(240 / img.width, 240 / img.height) * cropZoom;
      const dw = img.width * base;
      const dh = img.height * base;
      g.drawImage(img, 120 - dw / 2 + cropX, 120 - dh / 2 + cropY, dw, dh);
      setFoto(out.toDataURL("image/png"));
      setCropImg("");
      ping("Foto recortada lista");
    };
    img.src = cropImg;
  }

  function leerFoto(file) {
    if (!file) return;
    try {
      const url = URL.createObjectURL(file);
      abrirRecorte(url);
    } catch {
      const rd = new FileReader();
      rd.onload = () => { if (rd.result) abrirRecorte(String(rd.result)); };
      rd.readAsDataURL(file);
    }
  }

  function pegarFoto(e) {
    const list = e.clipboardData?.items || [];
    for (let i = 0; i < list.length; i++) {
      if (list[i].type && list[i].type.indexOf("image/") === 0) {
        const b = list[i].getAsFile();
        if (b) { leerFoto(b); return; }
      }
    }
  }

  async function agregarJugador(forzarLesion = false) {
    if (!equipoActual) {
      notificar("Selecciona un equipo creado antes de agregar un jugador");
      return;
    }
    const esLes = forzarLesion || lesionado;
    const nom = nombre.trim() || `Jugador ${elementos.filter((x) => x.tipo === "jugador").length + 1}`;
    const dor = String(dorsal || "").trim();
    if (!jugadorExistenteId && typeof onSaveJugador === "function") {
      try {
        await onSaveJugador({
          equipo_id: equipoActual.id,
          nombre: nom,
          dorsal: dor ? Number(dor) || dor : null,
          lesionado: esLes,
          foto_url: foto || null,
        });
      } catch {
        notificar("Colocado en campo");
      }
    }
    const n = elem("jugador", 440, 230, {
      color: colorActivo,
      nombre: nom,
      dorsal: dor,
      lesionado: esLes,
      foto,
      badgePos: "top-right",
    });
    setElementos((p) => [...p, n]);
    setSelId(n.id);
    ping(jugadorExistenteId ? "Jugador del equipo colocado" : "Jugador agregado al equipo y campo");
  }

  function addFigura(tipo) {
    if (tipo === 'flecha') { setModoTrazo(true); setSelId(null); ping('Arrastra en el campo para trazar'); return; }
    if (tipo === 'jugador_lesionado') return agregarJugador(true);
    const n = elem(tipo, tipo === 'porteria' ? 140 : 420, 225, { color: colorActivo });
    setElementos((p) => [...p, n]);
    setSelId(n.id);
  }

  function aplicarColor(col) {
    setColorActivo(col);
    if (selId) setElementos((p) => p.map((x) => (x.id === selId ? { ...x, color: col } : x)));
  }

  function togglePonchillo() {
    if (!selId) return;
    setElementos((p) => p.map((x) => (x.id === selId && (x.tipo === 'jugador' || x.tipo === 'ficha') ? { ...x, ponchillo: !x.ponchillo, color: !x.ponchillo ? '#16A34A' : colorActivo } : x)));
  }

  function toggleLesion() {
    if (!selId) return;
    setElementos((p) => p.map((x) => (x.id === selId && x.tipo === 'jugador' ? { ...x, lesionado: !x.lesionado } : x)));
  }

  function borrarTrazo() {
    const id = selElem?.tipo === 'flecha' ? selElem.id : [...elementos].reverse().find((x) => x.tipo === 'flecha')?.id;
    if (!id) { ping('Selecciona o traza una flecha'); return; }
    setElementos((p) => p.filter((x) => x.id !== id));
    if (selId === id) setSelId(null);
    ping('Trazo borrado');
  }

  function eliminarSel() {
    if (!selId) return;
    setElementos((p) => p.filter((x) => x.id !== selId));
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
    const hit = [...elementos].reverse().find((x) => {
      if (x.tipo === 'flecha') return pt.x >= Math.min(x.x, x.x2) - 14 && pt.x <= Math.max(x.x, x.x2) + 14 && pt.y >= Math.min(x.y, x.y2) - 14 && pt.y <= Math.max(x.y, x.y2) + 14;
      if (x.tipo === 'rectangulo') return pt.x >= x.x - 8 && pt.x <= x.x + x.w + 8 && pt.y >= x.y - 8 && pt.y <= x.y + x.h + 8;
      if (x.tipo === 'porteria') return pt.x >= x.x - 6 && pt.x <= x.x + 36 && pt.y >= x.y - 6 && pt.y <= x.y + 82;
      const rad = x.tipo === 'jugador' ? 24 : x.tipo === 'ficha' ? 16 : x.tipo === 'balon' ? 14 : x.r;
      return Math.hypot(pt.x - x.x, pt.y - x.y) <= rad + 6;
    });
    if (hit) { setSelId(hit.id); setDrag({ id: hit.id, ox: pt.x - hit.x, oy: pt.y - hit.y, ox2: (hit.x2 ?? hit.x) - pt.x, oy2: (hit.y2 ?? hit.y) - pt.y }); }
    else setSelId(null);
  }

  function move(e) {
    const pt = coords(e);
    if (modoTrazo && trazoTemp) { setTrazoTemp((p) => ({ ...p, x2: pt.x, y2: pt.y })); return; }
    if (!drag) return;
    setElementos((p) => p.map((x) => (x.id !== drag.id ? x : x.tipo === 'flecha' ? { ...x, x: pt.x - drag.ox, y: pt.y - drag.oy, x2: pt.x + drag.ox2, y2: pt.y + drag.oy2 } : { ...x, x: pt.x - drag.ox, y: pt.y - drag.oy })));
  }

  function up() {
    if (modoTrazo && trazoTemp) {
      if (Math.hypot(trazoTemp.x2 - trazoTemp.x1, trazoTemp.y2 - trazoTemp.y1) > 8) {
        const n = elem('flecha', trazoTemp.x1, trazoTemp.y1, { color: colorActivo, x2: trazoTemp.x2, y2: trazoTemp.y2, punteada: false });
        setElementos((p) => [...p, n]); setSelId(n.id);
      }
      setTrazoTemp(null); setModoTrazo(false);
    }
    setDrag(null);
  }

  useEffect(() => {
    const c = canvasRef.current; const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const W = c.width, H = c.height, st = ESTILOS_CAMPO[idxCampo] || ESTILOS_CAMPO[0];
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = st.fondo; ctx.fillRect(0, 0, W, H);

    const mx = 42, my = 22, pw = W - mx * 2, ph = H - my * 2, midX = mx + pw / 2, cy = my + ph / 2;
    ctx.strokeStyle = st.linea; ctx.lineWidth = 1.8;
    ctx.strokeRect(mx, my, pw, ph);
    ctx.beginPath(); ctx.moveTo(midX, my); ctx.lineTo(midX, my + ph); ctx.stroke();
    ctx.beginPath(); ctx.arc(midX, cy, 62, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = st.linea; ctx.beginPath(); ctx.arc(midX, cy, 3.2, 0, Math.PI * 2); ctx.fill();

    const agW = pw * 0.145, agH = ph * 0.62, agY = cy - agH / 2;
    const acW = pw * 0.055, acH = ph * 0.3, acY = cy - acH / 2;
    ctx.strokeRect(mx, agY, agW, agH); ctx.strokeRect(mx, acY, acW, acH);
    ctx.strokeRect(mx + pw - agW, agY, agW, agH); ctx.strokeRect(mx + pw - acW, acY, acW, acH);
    ctx.strokeRect(mx - 16, cy - acH * 0.36, 16, acH * 0.72);
    ctx.strokeRect(mx + pw, cy - acH * 0.36, 16, acH * 0.72);

    ctx.beginPath(); ctx.arc(mx + agW * 0.68, cy, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + pw - agW * 0.68, cy, 2.5, 0, Math.PI * 2); ctx.fill();

    [[mx, my, 0, Math.PI / 2], [mx + pw, my, Math.PI / 2, Math.PI], [mx + pw, my + ph, Math.PI, Math.PI * 1.5], [mx, my + ph, Math.PI * 1.5, Math.PI * 2]].forEach(([x, y, a1, a2]) => {
      ctx.beginPath(); ctx.arc(x, y, 11, a1, a2); ctx.stroke();
    });

    const flecha = (x1, y1, x2, y2, col, act, dash) => {
      ctx.save(); ctx.strokeStyle = act ? '#2563EB' : col; ctx.fillStyle = act ? '#2563EB' : col;
      ctx.lineWidth = act ? 2.4 : 1.9;
      if (dash) ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.setLineDash([]);
      const a = Math.atan2(y2 - y1, x2 - x1);
      ctx.beginPath(); ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 9 * Math.cos(a - 0.5), y2 - 9 * Math.sin(a - 0.5));
      ctx.lineTo(x2 - 9 * Math.cos(a + 0.5), y2 - 9 * Math.sin(a + 0.5));
      ctx.closePath(); ctx.fill(); ctx.restore();
    };

    elementos.forEach((el) => {
      const act = el.id === selId;
      if (el.tipo === 'flecha') return flecha(el.x, el.y, el.x2, el.y2, el.color, act, el.punteada);
      if (el.tipo === 'rectangulo') {
        ctx.save(); ctx.fillStyle = st.zona; ctx.strokeStyle = act ? '#2563EB' : el.color; ctx.lineWidth = act ? 2 : 1.5;
        ctx.fillRect(el.x, el.y, el.w, el.h); ctx.strokeRect(el.x, el.y, el.w, el.h);
        if (act) {
          ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 1.5;
          [[el.x, el.y], [el.x + el.w, el.y], [el.x, el.y + el.h], [el.x + el.w, el.y + el.h], [el.x + el.w / 2, el.y - 18]].forEach(([hx, hy], idx) => {
            ctx.beginPath(); ctx.arc(hx, hy, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            if (idx === 4) { ctx.beginPath(); ctx.moveTo(el.x + el.w / 2, el.y); ctx.lineTo(hx, hy); ctx.stroke(); }
          });
        }
        ctx.restore(); return;
      }
      if (el.tipo === 'porteria') {
        ctx.save(); ctx.strokeStyle = act ? '#2563EB' : '#4B5563'; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.8;
        ctx.fillRect(el.x, el.y, 28, 76); ctx.strokeRect(el.x, el.y, 28, 76);
        for (let gy = el.y + 12; gy < el.y + 76; gy += 12) { ctx.beginPath(); ctx.moveTo(el.x, gy); ctx.lineTo(el.x + 28, gy); ctx.stroke(); }
        ctx.restore(); return;
      }
      if (el.tipo === 'balon') {
        ctx.save(); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#111827'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(el.x, el.y, 10.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(el.x, el.y, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore(); return;
      }
      if (el.tipo === 'ficha') {
        ctx.save(); ctx.beginPath(); ctx.arc(el.x, el.y, 13.5, 0, Math.PI * 2);
        ctx.fillStyle = el.ponchillo ? '#16A34A' : el.color; ctx.fill();
        ctx.lineWidth = act ? 2.5 : 1.5; ctx.strokeStyle = act ? '#2563EB' : '#FFFFFF'; ctx.stroke();
        if (el.dorsal) { ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(el.dorsal, el.x, el.y); }
        ctx.restore(); return;
      }
      if (el.tipo === 'jugador') {
        ctx.save();
        if (act) {
          ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 1.5; ctx.strokeRect(el.x - 22, el.y - 22, 44, 44);
          ctx.beginPath(); ctx.moveTo(el.x, el.y - 22); ctx.lineTo(el.x, el.y - 34); ctx.stroke();
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(el.x, el.y - 36, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(el.x, el.y, 19, 0, Math.PI * 2);
        if (el.foto) {
          let cached = imgCacheRef.current[el.foto];
          if (!cached) {
            cached = new Image();
            cached.onload = () => setElementos((prev) => [...prev]);
            cached.src = el.foto;
            imgCacheRef.current[el.foto] = cached;
          }
          if (cached.complete && cached.naturalWidth > 0) {
            ctx.save();
            ctx.clip();
            ctx.drawImage(cached, el.x - 19, el.y - 19, 38, 38);
            ctx.restore();
          }
        }
        ctx.fillStyle = el.ponchillo ? '#16A34A' : '#DBEAFE'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = el.ponchillo ? '#15803D' : '#2563EB'; ctx.stroke();
        if (el.dorsal) {
          const bx = el.badgePos === 'top-right' ? el.x + 15 : el.x + 14;
          const by = el.badgePos === 'top-right' ? el.y - 14 : el.y - 12;
          ctx.fillStyle = '#2563EB'; ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 8.5px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(el.dorsal, bx, by);
        }
        if (el.nombre) {
          ctx.fillStyle = '#2563EB'; ctx.fillRect(el.x - 36, el.y + 21, 72, 15);
          ctx.fillStyle = '#FFFFFF'; ctx.font = '600 9.5px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(el.nombre, el.x, el.y + 28.5);
        }
        if (el.lesionado) {
          ctx.fillStyle = '#DC2626'; ctx.beginPath(); ctx.arc(el.x + 15, el.y - 14, 7.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(el.x + 11.5, el.y - 14); ctx.lineTo(el.x + 18.5, el.y - 14); ctx.moveTo(el.x + 15, el.y - 17.5); ctx.lineTo(el.x + 15, el.y - 10.5); ctx.stroke();
        }
        ctx.restore();
      }
    });
    if (trazoTemp) flecha(trazoTemp.x1, trazoTemp.y1, trazoTemp.x2, trazoTemp.y2, colorActivo, false, false);
  }, [elementos, selId, idxCampo, colorActivo, trazoTemp]);

  async function guardarTarea(e) {
    e.preventDefault();
    await onSaveTarea?.({ titulo: tituloTarea, tipo: tipoTarea, subtipo, objetivos, tiempo, reglas_provocacion: provocacion, imagen_url: canvasRef.current?.toDataURL('image/png') || '', elementos_json: elementos });
    ping('Guardada en Tareas');
  }

  
  const [modoDibujoTGR, setModoDibujoTGR] = useState(null);
  const trazoRefTGR = React.useRef(null);

  const dibujarElementoTGR = (ctx, el, esPreview = false) => {
    if (!ctx || !el) return;
    ctx.save();
    if (esPreview) {
      ctx.globalAlpha = 0.72;
      ctx.setLineDash([6, 4]);
    }
    const strokeMain = el.color || "#2C3532";

    if (el.tipo === "balon") {
      const r = el.radius || el.r || 12;
      ctx.beginPath();
      ctx.arc(el.x, el.y, r, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = strokeMain;
      ctx.stroke();

      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const ang = (i * Math.PI * 2) / 5 - Math.PI / 2;
        const px = el.x + Math.cos(ang) * (r * 0.42);
        const py = el.y + Math.sin(ang) * (r * 0.42);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = strokeMain;
      ctx.fill();

      for (let i = 0; i < 5; i++) {
        const ang = (i * Math.PI * 2) / 5 - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(el.x + Math.cos(ang) * (r * 0.42), el.y + Math.sin(ang) * (r * 0.42));
        ctx.lineTo(el.x + Math.cos(ang) * r, el.y + Math.sin(ang) * r);
        ctx.strokeStyle = strokeMain;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    } else if (el.tipo === "porteria") {
      const w = el.width || el.w || 34;
      const h = el.height || el.h || 24;
      const x = el.x - w / 2;
      const y = el.y - h / 2;
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.strokeStyle = strokeMain;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.25, y);
      ctx.lineTo(x + w, y + h * 0.16);
      ctx.lineTo(x + w, y + h * 0.84);
      ctx.lineTo(x + w * 0.25, y + h);
      ctx.lineTo(x, y + h * 0.78);
      ctx.lineTo(x, y + h * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.lineWidth = 0.9;
      ctx.strokeStyle = "rgba(44, 53, 50, 0.55)";
      for (let i = 1; i <= 3; i++) {
        const lx = x + (w * i) / 4;
        ctx.beginPath();
        ctx.moveTo(lx, y + h * 0.1);
        ctx.lineTo(lx, y + h * 0.9);
        ctx.stroke();
      }
      for (let j = 1; j <= 3; j++) {
        const ly = y + (h * j) / 4;
        ctx.beginPath();
        ctx.moveTo(x, ly);
        ctx.lineTo(x + w, ly);
        ctx.stroke();
      }
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = strokeMain;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.25, y);
      ctx.lineTo(x + w * 0.25, y + h);
      ctx.stroke();
    } else if (el.tipo === "flecha") {
      const x1 = el.x1 ?? el.x;
      const y1 = el.y1 ?? el.y;
      const x2 = el.x2 ?? (x1 + 95);
      const y2 = el.y2 ?? (y1 - 35);
      const cx = el.cx ?? ((x1 + x2) / 2 - (y2 - y1) * 0.12);
      const cy = el.cy ?? ((y1 + y2) / 2 + (x2 - x1) * 0.12);
      const colorFlecha = el.color || "#1E5F63";
      ctx.strokeStyle = colorFlecha;
      ctx.fillStyle = colorFlecha;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx, cy, x2, y2);
      ctx.stroke();

      const ang = Math.atan2(y2 - cy, x2 - cx);
      const headLen = 10;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - headLen * Math.cos(ang - Math.PI / 6), y2 - headLen * Math.sin(ang - Math.PI / 6));
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - headLen * Math.cos(ang + Math.PI / 6), y2 - headLen * Math.sin(ang + Math.PI / 6));
      ctx.stroke();
    } else if (el.tipo === "circulo") {
      const r = el.radius || el.r || 36;
      ctx.beginPath();
      ctx.arc(el.x, el.y, r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(168, 206, 214, 0.28)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = el.color || "#7EA4B0";
      ctx.setLineDash(esPreview ? [6, 4] : [6, 5]);
      ctx.stroke();
    } else if (el.tipo === "rectangulo") {
      const w = el.width || el.w || 130;
      const h = el.height || el.h || 82;
      ctx.beginPath();
      ctx.rect(el.x, el.y, w, h);
      ctx.fillStyle = "rgba(176, 208, 216, 0.25)";
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = el.color || "#8BAAB4";
      ctx.stroke();
    } else if (el.tipo === "silueta") {
      ctx.strokeStyle = strokeMain;
      ctx.fillStyle = "#F4F6F4";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(el.x, el.y - 22, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(el.x - 10, el.y - 13);
      ctx.quadraticCurveTo(el.x, el.y - 17, el.x + 10, el.y - 13);
      ctx.lineTo(el.x + 12, el.y + 14);
      ctx.lineTo(el.x - 12, el.y + 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(el.x, el.y - 14);
      ctx.lineTo(el.x, el.y + 14);
      ctx.moveTo(el.x - 11, el.y + 1);
      ctx.lineTo(el.x + 11, el.y + 1);
      ctx.stroke();

      ctx.fillStyle = strokeMain;
      ctx.fillRect(el.x - 11, el.y + 14, 22, 4);
      ctx.beginPath();
      ctx.moveTo(el.x - 6, el.y + 18);
      ctx.lineTo(el.x - 6, el.y + 22);
      ctx.moveTo(el.x + 6, el.y + 18);
      ctx.lineTo(el.x + 6, el.y + 22);
      ctx.stroke();
    } else if (el.tipo === "plato") {
      const naranja = el.color || "#E87A24";
      ctx.beginPath();
      ctx.ellipse(el.x, el.y + 3, 18, 9, 0, 0, Math.PI * 2);
      ctx.fillStyle = naranja;
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = strokeMain;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(el.x, el.y + 1, 6, 3, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#F7F3EA";
      ctx.fill();
      ctx.stroke();
    } else if (el.tipo === "picas") {
      const sep = 14;
      [-sep, sep].forEach((dx) => {
        const px = el.x + dx;
        ctx.beginPath();
        ctx.moveTo(px, el.y - 22);
        ctx.lineTo(px, el.y + 15);
        ctx.strokeStyle = strokeMain;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(px, el.y + 16, 6.5, 3, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#EEF2EF";
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = strokeMain;
        ctx.stroke();
      });
    }
    ctx.restore();
  };

  
  React.useEffect(() => {
    if (!modoDibujoTGR) return;
    const canvas = typeof canvasRef !== "undefined" && canvasRef && canvasRef.current
      ? canvasRef.current
      : document.querySelector("canvas");
    if (!canvas) return;

    const getPt = (e) => {
      const rect = canvas.getBoundingClientRect();
      const sx = canvas.width && rect.width ? canvas.width / rect.width : 1;
      const sy = canvas.height && rect.height ? canvas.height / rect.height : 1;
      return {
        x: (e.clientX - rect.left) * sx,
        y: (e.clientY - rect.top) * sy
      };
    };

    const onDown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const pt = getPt(e);
      trazoRefTGR.current = { tipo: modoDibujoTGR, x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y };
    };

    const onMove = (e) => {
      if (!trazoRefTGR.current) return;
      const pt = getPt(e);
      trazoRefTGR.current = { ...trazoRefTGR.current, x2: pt.x, y2: pt.y };
      const ctx = canvas.getContext("2d");
      if (ctx) {
        if (typeof dibujarEscena === "function") dibujarEscena();
        dibujarElementoTGR(ctx, {
          tipo: trazoRefTGR.current.tipo,
          x: trazoRefTGR.current.x1,
          y: trazoRefTGR.current.y1,
          x1: trazoRefTGR.current.x1,
          y1: trazoRefTGR.current.y1,
          x2: trazoRefTGR.current.x2,
          y2: trazoRefTGR.current.y2,
          radius: Math.max(12, Math.hypot(trazoRefTGR.current.x2 - trazoRefTGR.current.x1, trazoRefTGR.current.y2 - trazoRefTGR.current.y1) / 2),
          width: Math.abs(trazoRefTGR.current.x2 - trazoRefTGR.current.x1),
          height: Math.abs(trazoRefTGR.current.y2 - trazoRefTGR.current.y1)
        }, true);
      }
    };

    const onUp = (e) => {
      const cur = trazoRefTGR.current;
      trazoRefTGR.current = null;
      if (!cur) return;
      const pt = e && typeof e.clientX === "number" ? getPt(e) : { x: cur.x2, y: cur.y2 };
      const dx = pt.x - cur.x1;
      const dy = pt.y - cur.y1;
      const dist = Math.hypot(dx, dy);
      const colorActual = typeof colorTrazo !== "undefined" ? colorTrazo : undefined;

      let nueva = null;
      if (cur.tipo === "flecha") {
        nueva = dist < 12
          ? { id: Date.now() + Math.random(), tipo: "flecha", x: cur.x1, y: cur.y1, x1: cur.x1, y1: cur.y1, x2: cur.x1 + 95, y2: cur.y1 - 35, color: colorActual }
          : { id: Date.now() + Math.random(), tipo: "flecha", x: cur.x1, y: cur.y1, x1: cur.x1, y1: cur.y1, x2: pt.x, y2: pt.y, color: colorActual };
      } else if (cur.tipo === "circulo") {
        const r = dist < 10 ? 38 : Math.max(16, dist / 2);
        nueva = { id: Date.now() + Math.random(), tipo: "circulo", x: dist < 10 ? cur.x1 : (cur.x1 + pt.x) / 2, y: dist < 10 ? cur.y1 : (cur.y1 + pt.y) / 2, radius: r, r, color: colorActual };
      } else if (cur.tipo === "rectangulo") {
        const w = Math.abs(dx) < 12 ? 130 : Math.abs(dx);
        const h = Math.abs(dy) < 12 ? 82 : Math.abs(dy);
        nueva = { id: Date.now() + Math.random(), tipo: "rectangulo", x: Math.abs(dx) < 12 ? cur.x1 : Math.min(cur.x1, pt.x), y: Math.abs(dy) < 12 ? cur.y1 : Math.min(cur.y1, pt.y), width: w, height: h, w, h, color: colorActual };
      }

      if (nueva) {
        if (typeof setFiguras === "function") setFiguras((prev) => [...prev, nueva]);
        else if (typeof setElementos === "function") setElementos((prev) => [...prev, nueva]);
      }
      setModoDibujoTGR(null);
    };

    canvas.addEventListener("pointerdown", onDown, { capture: true });
    window.addEventListener("pointermove", onMove, { capture: true });
    window.addEventListener("pointerup", onUp, { capture: true });
    return () => {
      canvas.removeEventListener("pointerdown", onDown, { capture: true });
      window.removeEventListener("pointermove", onMove, { capture: true });
      window.removeEventListener("pointerup", onUp, { capture: true });
    };
  }, [modoDibujoTGR]);

  
  const crearElementoEnCanchaTGR = (tipo) => {
    const canvas = typeof canvasRef !== "undefined" && canvasRef && canvasRef.current
      ? canvasRef.current
      : document.querySelector("canvas");
    const cx = canvas && canvas.width ? canvas.width * 0.5 : 420;
    const cy = canvas && canvas.height ? canvas.height * 0.5 : 240;
    const offset = Math.round((Math.random() - 0.5) * 60);
    const x = cx + offset;
    const y = cy + offset;
    const colorActual = typeof colorTrazo !== "undefined" ? colorTrazo : undefined;

    let item = null;
    if (tipo === "circulo") {
      item = { id: Date.now() + Math.random(), tipo: "circulo", x, y, radius: 40, r: 40, color: colorActual };
    } else if (tipo === "silueta") {
      item = { id: Date.now() + Math.random(), tipo: "silueta", x, y, color: colorActual };
    } else if (tipo === "plato") {
      item = { id: Date.now() + Math.random(), tipo: "plato", x, y, color: "#E87A24" };
    } else if (tipo === "picas") {
      item = { id: Date.now() + Math.random(), tipo: "picas", x, y, color: colorActual };
    }

    if (item) {
      if (typeof setFiguras === "function") setFiguras((prev) => [...prev, item]);
      else if (typeof setElementos === "function") setElementos((prev) => [...prev, item]);
      return true;
    }
    return false;
  };

  const manejarBotonElementoTGR = (tipo) => {
    if (["flecha", "rectangulo"].includes(tipo)) {
      setModoDibujoTGR((prev) => (prev === tipo ? null : tipo));
      trazoRefTGR.current = null;
      return;
    }
    setModoDibujoTGR(null);
    trazoRefTGR.current = null;
    if (["circulo", "silueta", "plato", "picas"].includes(tipo)) {
      crearElementoEnCanchaTGR(tipo);
      return;
    }
    if (typeof addFigura === "function") addFigura(tipo);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
      <div className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '10px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: '#11221E', whiteSpace: 'nowrap' }}>Título de la tarea:</span>
          <input value={tituloTarea} onChange={(e) => setTituloTarea(e.target.value)} style={{ flex: 1, padding: '5px 10px', borderRadius: 6, border: '1px solid #C4D6D0', fontSize: 12 }} />
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 5 }}>
          <button type="button" className="tgr-btn" style={{ padding: '4px 8px', fontSize: 11 }} onClick={() => setEscala((s) => Math.min(1.15, +(s + 0.05).toFixed(2)))}><ZoomIn size={12.5} /> Agrandar</button>
          <button type="button" className="tgr-btn" style={{ padding: '4px 8px', fontSize: 11 }} onClick={() => setEscala((s) => Math.max(0.85, +(s - 0.05).toFixed(2)))}><ZoomOut size={12.5} /> Achicar</button>
          <button type="button" className="tgr-btn" style={{ padding: '4px 8px', fontSize: 11 }} onClick={() => { setSelId(null); setModoTrazo(false); }}><Hand size={12.5} /> Soltar</button>
          <button type="button" className={`tgr-btn ${selElem?.ponchillo ? 'tgr-btn-soft' : ''}`} style={{ padding: '4px 8px', fontSize: 11 }} disabled={!selId} onClick={togglePonchillo}><Shirt size={12.5} /> Ponchillo</button>
          <button type="button" className={`tgr-btn ${selElem?.lesionado ? 'tgr-btn-soft' : ''}`} style={{ padding: '4px 8px', fontSize: 11 }} disabled={!selId} onClick={toggleLesion}><HeartCrack size={12.5} /> Lesionado</button>
          <button type="button" className="tgr-btn" style={{ padding: '4px 8px', fontSize: 11 }} onClick={borrarTrazo}><Eraser size={12.5} /> Borrador</button>
          <button type="button" className="tgr-btn tgr-btn-danger" style={{ padding: '4px 8px', fontSize: 11 }} disabled={!selId} onClick={eliminarSel}><Trash2 size={12.5} /> Eliminar</button>
          <button type="button" className="tgr-btn" style={{ padding: '4px 8px', fontSize: 11 }} onClick={() => { const a = document.createElement('a'); a.download = 'pizarra-tgr.png'; a.href = canvasRef.current?.toDataURL('image/png') || ''; a.click(); ping('PNG descargado'); }}><Download size={12.5} /> PNG</button>
          <button type="button" className="tgr-btn" style={{ padding: '4px 8px', fontSize: 11 }} onClick={() => { setIdxCampo((i) => (i + 1) % ESTILOS_CAMPO.length); ping('Estilo de campo cambiado'); }}><RefreshCw size={12.5} /> Cambiar campo</button>
          {PALETA.map((c) => <button key={c} type="button" onClick={() => aplicarColor(c)} style={{ width: 14, height: 14, borderRadius: 3, background: c, border: colorActivo === c ? '2px solid #11221E' : '1px solid #CBD5E1', cursor: 'pointer' }} />)}
        </div>
      </div>

      {aviso && <div style={{ padding: '6px 12px', borderRadius: 8, background: '#E5F1EC', color: '#1F5143', fontSize: 12, fontWeight: 700 }}>{aviso}</div>}

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(270px, 310px)", gap: 12, alignItems: "start" }}>
        <div className="tgr-card" style={{ padding: 10, overflow: 'hidden' }}>
          <canvas ref={canvasRef} width={820} height={470} onPointerDown={down} onPointerMove={move} onPointerUp={up} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 8, transform: `scale(${escala})`, touchAction: 'none', cursor: 'crosshair' }} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="tgr-card" onPaste={pegarFoto} style={{ display: "flex", flexDirection: "column", gap: 6, padding: 10 }}>
            <strong style={{ fontSize: 12.5 }}>Agregar jugador y equipo</strong>
            <div style={{ fontSize: 10.5, color: "#46635B" }}>Equipo</div>
            <select value={equipoId} onChange={(e) => { setEquipoId(e.target.value); setJugadorExistenteId(""); }} style={{ padding: "5px 8px", borderRadius: 6, border: "1px solid #C4D6D0", fontSize: 11.5 }}>
              {equipos.length === 0 ? <option value="">Sin equipos creados</option> : equipos.map((eq) => <option key={eq.id} value={eq.id}>{eq.nombre}</option>)}
            </select>
            {jugadoresEquipo.length > 0 && (
              <>
                <div style={{ fontSize: 10.5, color: "#46635B" }}>Jugador del equipo (opcional)</div>
                <select value={jugadorExistenteId} onChange={(e) => seleccionarJugadorExistente(e.target.value)} style={{ padding: "5px 8px", borderRadius: 6, border: "1px solid #C4D6D0", fontSize: 11.5 }}>
                  <option value="">Crear nuevo jugador...</option>
                  {jugadoresEquipo.map((j) => <option key={j.id} value={j.id}>{j.nombre || j.name} {j.dorsal ? `#${j.dorsal}` : ""}</option>)}
                </select>
              </>
            )}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 38, height: 38, borderRadius: "50%", border: "1px solid #C4D6D0", overflow: "hidden", display: "grid", placeItems: "center", background: "#DBEAFE", flexShrink: 0 }}>
                {foto ? <img src={foto} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: 10, fontWeight: 700, color: "#1E3A8A" }}>GR</span>}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <button type="button" className="tgr-btn" style={{ padding: "4px 9px", fontSize: 11 }} onClick={() => fileRef.current?.click()}>Cargar foto</button>
                <span style={{ fontSize: 9.5, color: "#46635B" }}>También puedes pegar (Cmd/Ctrl+V)</span>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => { const f = e.target.files && e.target.files[0]; leerFoto(f); e.target.value = ""; }} />
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 62px", gap: 6 }}>
              <div><div style={{ fontSize: 10, color: "#46635B" }}>Nombre</div><input value={nombre} onChange={(e) => setNombre(e.target.value)} style={{ width: "100%", minWidth: 0, boxSizing: "border-box", padding: "5px 7px", borderRadius: 6, border: "1px solid #C4D6D0", fontSize: 11.5 }} /></div>
              <div><div style={{ fontSize: 10, color: "#46635B" }}>Dorsal</div><input value={dorsal} onChange={(e) => setDorsal(e.target.value)} style={{ width: "100%", minWidth: 0, boxSizing: "border-box", padding: "5px 7px", borderRadius: 6, border: "1px solid #C4D6D0", fontSize: 11.5 }} /></div>
            </div>
            <button type="button" className="tgr-btn tgr-btn-primary" style={{ padding: "6px 10px", fontSize: 11.5, justifyContent: "center" }} onClick={() => agregarJugador(false)}><UserPlus size={12.5} /> + Agregar jugador al campo</button>
          </div>

          <div style={{ background: "#F1F6F3", border: "1.5px solid #C6D6CE", borderRadius: 20, padding: "14px 14px 16px", display: "flex", flexDirection: "column", gap: 11 }}>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#18231F", letterSpacing: "-0.01em" }}>Elementos y figuras</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 9 }}>
                <button type="button" className="tgr-btn" style={{ padding: "8px 10px", minHeight: 38, borderRadius: 11, border: "1.5px solid #8EA299", background: "#FFFFFF", color: "#18231F", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, width: "100%", minWidth: 0, whiteSpace: "nowrap", cursor: "pointer", boxSizing: "border-box" }} onClick={() => manejarBotonElementoTGR('balon')}><svg width="15" height="15" viewBox="0 0 18 18" fill="none" stroke="#18231F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="9" r="7.2"/><polygon points="9,6.2 11.6,8.1 10.6,11.2 7.4,11.2 6.4,8.1" fill="#18231F"/><path d="M9 1.8v4.4M16.2 9l-4.6-.9M13.4 14.8l-2.8-3.6M4.6 14.8l2.8-3.6M1.8 9l4.6-.9"/></svg> + Balón</button>
                <button type="button" className="tgr-btn" style={{ padding: "8px 10px", minHeight: 38, borderRadius: 11, border: "1.5px solid #8EA299", background: "#FFFFFF", color: "#18231F", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, width: "100%", minWidth: 0, whiteSpace: "nowrap", cursor: "pointer", boxSizing: "border-box" }} onClick={() => manejarBotonElementoTGR('porteria')}><svg width="16" height="15" viewBox="0 0 20 16" fill="none" stroke="#18231F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 13.5V4.5l3-2h11v11H3z"/><path d="M6 2.5v11M11.5 2.5v11M3 7h14M3 10.5h14"/></svg> + Portería</button>
                <button type="button" className="tgr-btn" style={{ padding: "8px 10px", minHeight: 38, borderRadius: 11, border: modoDibujoTGR === 'flecha' ? "2px solid #0F766E" : "1.5px solid #8EA299", background: modoDibujoTGR === 'flecha' ? "#E6F4F1" : "#FFFFFF", color: "#18231F", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, width: "100%", minWidth: 0, whiteSpace: "nowrap", cursor: "pointer", boxSizing: "border-box" }} onClick={() => manejarBotonElementoTGR('flecha')}><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#18231F" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12L12 4M6.5 4H12v5.5"/></svg> + Flecha / Línea</button>
                <button type="button" className="tgr-btn" style={{ padding: "8px 10px", minHeight: 38, borderRadius: 11, border: modoDibujoTGR === 'circulo' ? "2px solid #0F766E" : "1.5px solid #8EA299", background: modoDibujoTGR === 'circulo' ? "#E6F4F1" : "#FFFFFF", color: "#18231F", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, width: "100%", minWidth: 0, whiteSpace: "nowrap", cursor: "pointer", boxSizing: "border-box" }} onClick={() => manejarBotonElementoTGR('circulo')}><svg width="15" height="15" viewBox="0 0 18 18" fill="none" stroke="#18231F" strokeWidth="1.6"><circle cx="9" cy="9" r="6.8"/></svg> + Círculo</button>
                <button type="button" className="tgr-btn" style={{ padding: "8px 10px", minHeight: 38, borderRadius: 11, border: modoDibujoTGR === 'rectangulo' ? "2px solid #0F766E" : "1.5px solid #8EA299", background: modoDibujoTGR === 'rectangulo' ? "#E6F4F1" : "#FFFFFF", color: "#18231F", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, width: "100%", minWidth: 0, whiteSpace: "nowrap", cursor: "pointer", boxSizing: "border-box" }} onClick={() => manejarBotonElementoTGR('rectangulo')}><svg width="16" height="14" viewBox="0 0 20 16" fill="none" stroke="#18231F" strokeWidth="1.6" strokeLinejoin="round"><rect x="2.5" y="2.5" width="15" height="11" rx="1.5"/></svg> + Espacio / Rect.</button>
                <button type="button" className="tgr-btn" style={{ padding: "8px 10px", minHeight: 38, borderRadius: 11, border: "1.5px solid #8EA299", background: "#FFFFFF", color: "#18231F", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, width: "100%", minWidth: 0, whiteSpace: "nowrap", cursor: "pointer", boxSizing: "border-box" }} onClick={() => manejarBotonElementoTGR('silueta')}><svg width="15" height="16" viewBox="0 0 18 20" fill="none" stroke="#18231F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="4.2" r="2.2"/><path d="M5 17.5v-5.2c0-1.6 1.5-2.8 4-2.8s4 1.2 4 2.8v5.2H5z"/></svg> + Silueta</button>
                <button type="button" className="tgr-btn" style={{ padding: "8px 10px", minHeight: 38, borderRadius: 11, border: "1.5px solid #8EA299", background: "#FFFFFF", color: "#18231F", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, width: "100%", minWidth: 0, whiteSpace: "nowrap", cursor: "pointer", boxSizing: "border-box" }} onClick={() => manejarBotonElementoTGR('plato')}><svg width="17" height="14" viewBox="0 0 22 16" fill="none" stroke="#18231F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="11" cy="11.5" rx="8.5" ry="2.6"/><path d="M5.5 10.8L11 4.2l5.5 6.6"/></svg> + Plato</button>
                <button type="button" className="tgr-btn" style={{ padding: "8px 10px", minHeight: 38, borderRadius: 11, border: "1.5px solid #8EA299", background: "#FFFFFF", color: "#18231F", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, width: "100%", minWidth: 0, whiteSpace: "nowrap", cursor: "pointer", boxSizing: "border-box" }} onClick={() => manejarBotonElementoTGR('picas')}><svg width="15" height="16" viewBox="0 0 18 20" fill="none" stroke="#18231F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 2.5v13M12.5 2.5v13"/><ellipse cx="5.5" cy="16.2" rx="2.3" ry="1.2"/><ellipse cx="12.5" cy="16.2" rx="2.3" ry="1.2"/></svg> + Picas</button>
              </div>
            </div>

          <form onSubmit={guardarTarea} className="tgr-card" style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 10 }}>
            <strong style={{ fontSize: 12.5 }}>Guardar en Tareas</strong>
            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: 6 }}>
              <select value={tipoTarea} onChange={(e) => setTipoTarea(e.target.value)} style={{ width: "100%", minWidth: 0, boxSizing: "border-box", padding: "5px 6px", borderRadius: 6, border: "1px solid #C4D6D0", fontSize: 11 }}><option>Juego posición</option><option>Rondo / Posesión</option><option>Transición</option><option>ABP</option></select>
              <select value={subtipo} onChange={(e) => setSubtipo(e.target.value)} style={{ width: "100%", minWidth: 0, boxSizing: "border-box", padding: "5px 6px", borderRadius: 6, border: "1px solid #C4D6D0", fontSize: 11 }}><option>Ataque organizado</option><option>Presión tras pérdida</option><option>Bloque bajo</option></select>
            </div>
            <input value={objetivos} onChange={(e) => setObjetivos(e.target.value)} style={{ width: "100%", minWidth: 0, boxSizing: "border-box", padding: "5px 8px", borderRadius: 6, border: "1px solid #C4D6D0", fontSize: 11.5 }} />
            <input value={tiempo} onChange={(e) => setTiempo(e.target.value)} style={{ width: "100%", minWidth: 0, boxSizing: "border-box", padding: "5px 8px", borderRadius: 6, border: "1px solid #C4D6D0", fontSize: 11.5 }} />
            <input value={provocacion} onChange={(e) => setProvocacion(e.target.value)} style={{ width: "100%", minWidth: 0, boxSizing: "border-box", padding: "5px 8px", borderRadius: 6, border: "1px solid #C4D6D0", fontSize: 11.5 }} />
            <button type="submit" className="tgr-btn tgr-btn-primary" style={{ padding: '6px 10px', fontSize: 11.5, justifyContent: 'center' }}><BookmarkCheck size={12.5} /> Guardar en Tareas</button>
          </form>
        </div>
      </div>
      {cropImg && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(17,34,30,0.58)", display: "grid", placeItems: "center", zIndex: 999, padding: 16 }}>
          <div className="tgr-card" style={{ width: "100%", maxWidth: 340, display: "flex", flexDirection: "column", gap: 10, padding: 14 }}>
            <strong style={{ fontSize: 14 }}>Recortar foto del jugador</strong>
            <div style={{ width: 200, height: 200, margin: "0 auto", borderRadius: "50%", overflow: "hidden", border: "2px solid #1F5143", position: "relative", background: "#F4F8F6" }}>
              <img src={cropImg} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", transform: `translate(${cropX}px, ${cropY}px) scale(${cropZoom})` }} />
            </div>
            <label style={{ fontSize: 11 }}>Zoom: <input type="range" min="1" max="2.5" step="0.05" value={cropZoom} onChange={(e) => setCropZoom(Number(e.target.value))} style={{ width: "100%" }} /></label>
            <label style={{ fontSize: 11 }}>Horizontal: <input type="range" min="-80" max="80" step="2" value={cropX} onChange={(e) => setCropX(Number(e.target.value))} style={{ width: "100%" }} /></label>
            <label style={{ fontSize: 11 }}>Vertical: <input type="range" min="-80" max="80" step="2" value={cropY} onChange={(e) => setCropY(Number(e.target.value))} style={{ width: "100%" }} /></label>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" className="tgr-btn" onClick={() => setCropImg("")}>Cancelar</button>
              <button type="button" className="tgr-btn tgr-btn-primary" onClick={confirmarRecorte}>Aplicar recorte</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

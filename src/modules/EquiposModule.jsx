import React, { useMemo, useState } from 'react';
import { Shield, Users, Plus, Edit3, Trash2 } from 'lucide-react';

const POSICIONES_PREDETERMINADAS = [
  { code: 'POR', label: 'POR — Portero' },
  { code: 'DFC', label: 'DFC — Defensa central' },
  { code: 'LD', label: 'LD — Lateral derecho' },
  { code: 'LI', label: 'LI — Lateral izquierdo' },
  { code: 'MCD', label: 'MCD — Medio centro defensivo' },
  { code: 'MC', label: 'MC — Medio mixto' },
  { code: 'MCO', label: 'MCO — Medio ofensivo' },
  { code: 'EXT', label: 'EXT — Extremo' },
  { code: 'DC', label: 'DC — Centro delantero' },
];

export default function EquiposModule({
  equipos = [],
  jugadores = [],
  onSaveEquipo,
  onDeleteEquipo,
  onSaveJugador,
  onDeleteJugador,
}) {
  const [selectedEquipoId, setSelectedEquipoId] = useState('todos');

  const [equipoModalOpen, setEquipoModalOpen] = useState(false);
  const [editingEquipoId, setEditingEquipoId] = useState(null);
  const [equipoForm, setEquipoForm] = useState({
    escudo_url: '',
    nombre: '',
    categoria: '',
    competicion: '',
    color_equipo: '#2C5E53',
  });

  const [jugadorModalOpen, setJugadorModalOpen] = useState(false);
  const [editingJugadorId, setEditingJugadorId] = useState(null);
  const [jugadorForm, setJugadorForm] = useState({
    nombre: '',
    foto_url: '',
    posicion: '',
    dorsal: '',
    equipo_id: '',
  });

  const jugadoresVisibles = useMemo(() => {
    if (selectedEquipoId === 'todos') return jugadores;
    if (selectedEquipoId === 'sin_equipo') return jugadores.filter((j) => !j.equipo_id);
    return jugadores.filter((j) => j.equipo_id === selectedEquipoId);
  }, [jugadores, selectedEquipoId]);

  function openNewEquipo() {
    setEditingEquipoId(null);
    setEquipoForm({
      escudo_url: '',
      nombre: '',
      categoria: '',
      competicion: '',
      color_equipo: '#2C5E53',
    });
    setEquipoModalOpen(true);
  }

  function openEditEquipo(eq) {
    setEditingEquipoId(eq.id);
    setEquipoForm({
      escudo_url: eq.escudo_url || '',
      nombre: eq.nombre || '',
      categoria: eq.categoria || '',
      competicion: eq.competicion || '',
      color_equipo: eq.color_equipo || '#2C5E53',
    });
    setEquipoModalOpen(true);
  }

  async function handleSubmitEquipo(e) {
    e.preventDefault();
    await onSaveEquipo?.({
      id: editingEquipoId || undefined,
      escudo_url: equipoForm.escudo_url.trim() || null,
      nombre: equipoForm.nombre.trim() || null,
      categoria: equipoForm.categoria.trim() || null,
      competicion: equipoForm.competicion.trim() || null,
      color_equipo: equipoForm.color_equipo || '#2C5E53',
    });
    setEquipoModalOpen(false);
  }

  function openNewJugador(preselectedEquipoId = '') {
    setEditingJugadorId(null);
    const defaultEq =
      preselectedEquipoId ||
      (selectedEquipoId !== 'todos' && selectedEquipoId !== 'sin_equipo' ? selectedEquipoId : '');
    setJugadorForm({
      nombre: '',
      foto_url: '',
      posicion: '',
      dorsal: '',
      equipo_id: defaultEq,
    });
    setJugadorModalOpen(true);
  }

  function openEditJugador(jug) {
    setEditingJugadorId(jug.id);
    setJugadorForm({
      nombre: (jug.nombre || '').toUpperCase(),
      foto_url: jug.foto_url || '',
      posicion: jug.posicion || '',
      dorsal: jug.dorsal !== null && jug.dorsal !== undefined ? String(jug.dorsal) : '',
      equipo_id: jug.equipo_id || '',
    });
    setJugadorModalOpen(true);
  }

  async function handleSubmitJugador(e) {
    e.preventDefault();
    const cleanName = (jugadorForm.nombre || '').toUpperCase().trim() || 'SIN NOMBRE';
    const parsedDorsal =
      jugadorForm.dorsal !== '' && !Number.isNaN(Number(jugadorForm.dorsal))
        ? Number(jugadorForm.dorsal)
        : null;

    await onSaveJugador?.({
      id: editingJugadorId || undefined,
      nombre: cleanName,
      foto_url: jugadorForm.foto_url.trim() || null,
      posicion: jugadorForm.posicion || null,
      dorsal: parsedDorsal,
      equipo_id: jugadorForm.equipo_id || null,
    });
    setJugadorModalOpen(false);
  }

  function findEquipo(id) {
    return equipos.find((eq) => eq.id === id);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Cabecera */}
      <div
        className="tgr-card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Shield size={20} color="#2C5E53" />
          <div>
            <h1 style={{ margin: 0, fontSize: 18 }}>Equipos y Jugadores</h1>
            <p style={{ margin: 0, fontSize: 12, color: '#5D8E82' }}>
              Crea, revisa, edita y elimina equipos o jugadores con campos opcionales y nombres en mayúscula
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" className="tgr-btn tgr-btn-primary" onClick={openNewEquipo}>
            <Plus size={15} /> Nuevo equipo
          </button>
          <button type="button" className="tgr-btn tgr-btn-soft" onClick={() => openNewJugador()}>
            <Plus size={15} /> Nuevo jugador
          </button>
        </div>
      </div>

      {/* Listado de Equipos */}
      <div className="tgr-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 style={{ margin: 0, fontSize: 16 }}>Equipos ({equipos.length})</h2>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`tgr-btn ${selectedEquipoId === 'todos' ? 'tgr-btn-primary' : ''}`}
              onClick={() => setSelectedEquipoId('todos')}
            >
              Todos
            </button>
            <button
              type="button"
              className={`tgr-btn ${selectedEquipoId === 'sin_equipo' ? 'tgr-btn-primary' : ''}`}
              onClick={() => setSelectedEquipoId('sin_equipo')}
            >
              Sin equipo
            </button>
          </div>
        </div>

        {equipos.length === 0 ? (
          <p style={{ margin: 0, color: '#5D8E82', fontSize: 13 }}>
            Aún no hay equipos creados. Puedes crear uno dejando datos en blanco y completarlos después.
          </p>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 12,
            }}
          >
            {equipos.map((eq) => {
              const countJug = jugadores.filter((j) => j.equipo_id === eq.id).length;
              const isSelected = selectedEquipoId === eq.id;
              return (
                <div
                  key={eq.id}
                  onClick={() => setSelectedEquipoId(eq.id)}
                  style={{
                    border: isSelected ? '2px solid #2C5E53' : '1px solid #DCE4E0',
                    borderRadius: 12,
                    padding: 12,
                    background: '#F5F7F6',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      {eq.escudo_url ? (
                        <img
                          src={eq.escudo_url}
                          alt={eq.nombre || 'Escudo'}
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 8,
                            objectFit: 'contain',
                            background: '#FFFFFF',
                            border: '1px solid #DCE4E0',
                            flexShrink: 0,
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 8,
                            background: eq.color_equipo || '#2C5E53',
                            color: '#FFFFFF',
                            display: 'grid',
                            placeItems: 'center',
                            fontWeight: 700,
                            fontSize: 12,
                            flexShrink: 0,
                          }}
                        >
                          {(eq.nombre || 'EQ').slice(0, 2).toUpperCase()}
                        </div>
                      )}

                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {eq.nombre || 'Equipo sin nombre'}
                        </div>
                        <div style={{ fontSize: 11, color: '#5D8E82' }}>
                          {[eq.categoria, eq.competicion].filter(Boolean).join(' · ') || 'Sin categoría / competición'}
                        </div>
                      </div>
                    </div>

                    <span
                      title={`Color: ${eq.color_equipo || '#2C5E53'}`}
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        background: eq.color_equipo || '#2C5E53',
                        border: '1px solid #182623',
                        flexShrink: 0,
                      }}
                    />
                  </div>

                  <div
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#2C5E53' }}>
                      {countJug} jugador(es)
                    </span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="tgr-btn" style={{ padding: '5px 9px', fontSize: 12 }} onClick={() => openNewJugador(eq.id)}>
                        + Jugador
                      </button>
                      <button type="button" className="tgr-btn" style={{ padding: '5px 9px', fontSize: 12 }} onClick={() => openEditEquipo(eq)}>
                        <Edit3 size={13} />
                      </button>
                      <button type="button" className="tgr-btn tgr-btn-danger" style={{ padding: '5px 9px', fontSize: 12 }} onClick={() => onDeleteEquipo?.(eq.id)}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Listado de Jugadores */}
      <div className="tgr-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 style={{ margin: 0, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={18} color="#2C5E53" />
            Jugadores ({jugadoresVisibles.length})
          </h2>
          <button type="button" className="tgr-btn tgr-btn-primary" onClick={() => openNewJugador()}>
            + Añadir jugador
          </button>
        </div>

        {jugadoresVisibles.length === 0 ? (
          <p style={{ margin: 0, color: '#5D8E82', fontSize: 13 }}>
            No hay jugadores en este filtro.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {jugadoresVisibles.map((jug) => {
              const eq = findEquipo(jug.equipo_id);
              return (
                <div
                  key={jug.id}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: '#F5F7F6',
                    border: '1px solid #DCE4E0',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {jug.foto_url ? (
                      <img
                        src={jug.foto_url}
                        alt={jug.nombre}
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          objectFit: 'cover',
                          border: '1px solid #2C5E53',
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          background: eq?.color_equipo || '#2C5E53',
                          color: '#FFFFFF',
                          display: 'grid',
                          placeItems: 'center',
                          fontWeight: 700,
                          fontSize: 12,
                        }}
                      >
                        {jug.dorsal ?? '#'}
                      </div>
                    )}

                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>
                        {jug.dorsal !== null && jug.dorsal !== undefined ? `#${jug.dorsal} · ` : ''}
                        {(jug.nombre || '').toUpperCase()}
                      </div>
                      <div style={{ fontSize: 12, color: '#5D8E82' }}>
                        Posición: <strong>{jug.posicion || '—'}</strong>
                        {eq ? ` · Equipo: ${eq.nombre || 'Sin nombre'}` : ' · Sin equipo'}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="tgr-btn" onClick={() => openEditJugador(jug)}>
                      <Edit3 size={14} /> Editar
                    </button>
                    <button type="button" className="tgr-btn tgr-btn-danger" onClick={() => onDeleteJugador?.(jug.id)}>
                      <Trash2 size={14} /> Eliminar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Crear / Editar Equipo */}
      {equipoModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(24,38,35,0.45)', display: 'grid', placeItems: 'center', padding: 16, zIndex: 60 }}>
          <form onSubmit={handleSubmitEquipo} style={{ width: '100%', maxWidth: 460, background: '#FFFFFF', borderRadius: 14, padding: 20, border: '1px solid #DCE4E0', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ margin: 0 }}>{editingEquipoId ? 'Editar equipo' : 'Nuevo equipo'}</h3>

            <label style={{ fontSize: 12, fontWeight: 600 }}>
              Nombre del equipo (opcional)
              <input
                type="text"
                placeholder="Ej. Bolivia Sub-20 o Ferroviario Sub-15"
                value={equipoForm.nombre}
                onChange={(e) => setEquipoForm({ ...equipoForm, nombre: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0' }}
              />
            </label>

            <label style={{ fontSize: 12, fontWeight: 600 }}>
              Categoría (opcional)
              <input
                type="text"
                placeholder="Ej. Sub-20, Sub-17, Primera"
                value={equipoForm.categoria}
                onChange={(e) => setEquipoForm({ ...equipoForm, categoria: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0' }}
              />
            </label>

            <label style={{ fontSize: 12, fontWeight: 600 }}>
              Competición (opcional)
              <input
                type="text"
                placeholder="Ej. Sudamericano, Primera de Ascenso"
                value={equipoForm.competicion}
                onChange={(e) => setEquipoForm({ ...equipoForm, competicion: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0' }}
              />
            </label>

            <label style={{ fontSize: 12, fontWeight: 600 }}>
              URL del escudo del equipo (opcional)
              <input
                type="text"
                placeholder="https://..."
                value={equipoForm.escudo_url}
                onChange={(e) => setEquipoForm({ ...equipoForm, escudo_url: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0' }}
              />
            </label>

            <label style={{ fontSize: 12, fontWeight: 600 }}>
              Color de equipo
              <input
                type="color"
                value={equipoForm.color_equipo}
                onChange={(e) => setEquipoForm({ ...equipoForm, color_equipo: e.target.value })}
                style={{ width: '100%', height: 38, marginTop: 4, padding: 2, borderRadius: 8, border: '1px solid #DCE4E0', background: '#FFFFFF' }}
              />
            </label>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
              <button type="button" className="tgr-btn" onClick={() => setEquipoModalOpen(false)}>
                Cancelar
              </button>
              <button type="submit" className="tgr-btn tgr-btn-primary">
                Guardar equipo
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Crear / Editar Jugador */}
      {jugadorModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(24,38,35,0.45)', display: 'grid', placeItems: 'center', padding: 16, zIndex: 60 }}>
          <form onSubmit={handleSubmitJugador} style={{ width: '100%', maxWidth: 460, background: '#FFFFFF', borderRadius: 14, padding: 20, border: '1px solid #DCE4E0', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ margin: 0 }}>{editingJugadorId ? 'Editar jugador' : 'Nuevo jugador'}</h3>

            <label style={{ fontSize: 12, fontWeight: 600 }}>
              Nombre del jugador (solo MAYÚSCULA)
              <input
                type="text"
                placeholder="NOMBRE EN MAYÚSCULA"
                value={jugadorForm.nombre}
                onChange={(e) => setJugadorForm({ ...jugadorForm, nombre: e.target.value.toUpperCase() })}
                style={{
                  width: '100%',
                  marginTop: 4,
                  padding: 8,
                  borderRadius: 8,
                  border: '1px solid #DCE4E0',
                  textTransform: 'uppercase',
                }}
              />
            </label>

            <label style={{ fontSize: 12, fontWeight: 600 }}>
              Equipo asignado (opcional)
              <select
                value={jugadorForm.equipo_id}
                onChange={(e) => setJugadorForm({ ...jugadorForm, equipo_id: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0', background: '#FFFFFF' }}
              >
                <option value="">Sin equipo (asignar luego)</option>
                {equipos.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.nombre || 'Equipo sin nombre'}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ fontSize: 12, fontWeight: 600 }}>
              Posición (lista predeterminada)
              <select
                value={jugadorForm.posicion}
                onChange={(e) => setJugadorForm({ ...jugadorForm, posicion: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0', background: '#FFFFFF' }}
              >
                <option value="">Sin posición definida</option>
                {POSICIONES_PREDETERMINADAS.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ fontSize: 12, fontWeight: 600 }}>
              Numeración / Dorsal (opcional)
              <input
                type="number"
                min="1"
                max="99"
                placeholder="Ej. 10"
                value={jugadorForm.dorsal}
                onChange={(e) => setJugadorForm({ ...jugadorForm, dorsal: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0' }}
              />
            </label>

            <label style={{ fontSize: 12, fontWeight: 600 }}>
              URL de foto del jugador (opcional)
              <input
                type="text"
                placeholder="https://..."
                value={jugadorForm.foto_url}
                onChange={(e) => setJugadorForm({ ...jugadorForm, foto_url: e.target.value })}
                style={{ width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid #DCE4E0' }}
              />
            </label>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
              <button type="button" className="tgr-btn" onClick={() => setJugadorModalOpen(false)}>
                Cancelar
              </button>
              <button type="submit" className="tgr-btn tgr-btn-primary">
                Guardar jugador
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

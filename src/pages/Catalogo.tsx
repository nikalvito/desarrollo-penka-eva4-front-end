import { type FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { agregarComentario, getComentarios } from '../services/apiService.js';
import type { Carta, Categoria, Comentario, Plato, Restaurante, Sesion } from '../types.js';

interface Props {
  restaurante: Restaurante;
  cartas: Carta[];
  categorias: Categoria[];
  platos: Plato[];
  sesion: Sesion | null;
  onAgregar: (plato: Plato) => { ok: boolean; error?: string };
}

export default function Catalogo({ restaurante, cartas, categorias, platos, sesion, onAgregar }: Props) {
  const [cartaActiva, setCartaActiva] = useState<number | null>(cartas[0]?.id ?? null);
  const [aviso, setAviso] = useState('');
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  const [usuario, setUsuario] = useState(sesion?.nombre || '');
  const [comentario, setComentario] = useState('');
  const [errorCom, setErrorCom] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    setCartaActiva(cartas[0]?.id ?? null);
    getComentarios(restaurante.id)
      .then(setComentarios)
      .catch(() => setComentarios([]));
  }, [restaurante.id, cartas]);

  useEffect(() => {
    if (sesion?.nombre) setUsuario(sesion.nombre);
  }, [sesion]);

  const categoriasDelResto = categorias.filter((cat) => cartas.some((c) => c.id === cat.cartas_id));
  const platosDelResto = platos.filter((p) => categoriasDelResto.some((cat) => cat.id === p.categorias_id));
  const destacados = platosDelResto.filter((p) => p.destacado);
  const categoriasActivas = categorias.filter((cat) => cat.cartas_id === cartaActiva);

  function seleccionarPlato(plato: Plato) {
    const res = onAgregar(plato);
    setAviso(res.ok ? `El producto "${plato.nombre}" ha sido agregado sin problemas.` : res.error || 'Error');
    setTimeout(() => setAviso(''), 2800);
  }

  async function enviarComentario(e: FormEvent) {
    e.preventDefault();
    setErrorCom('');
    setEnviando(true);
    try {
      const nuevo = await agregarComentario({ usuario, comentario }, restaurante.id);
      setComentarios((prev) => [nuevo, ...prev]);
      setComentario('');
    } catch (err) {
      setErrorCom((err as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  function rutaFotoPlato(foto: string): string {
    return foto ? `/imagenes/cod${restaurante.id}/${foto}` : '/img/carta_comodin.png';
  }

  return (
    <div className="stack-lg">
      <section className="resto-header panel">
        <div className="resto-logos">
          <img src="/img/logo.png" alt="Logo PNK" className="logo-img" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          <img
            src={restaurante.foto ? `/imagenes/cod${restaurante.id}/${restaurante.foto}` : '/img/logo_empresa_comodin.png'}
            alt={restaurante.nombre}
            className="logo-img"
            onError={(e) => { e.currentTarget.src = '/img/logo_empresa_comodin.png'; }}
          />
          <Link to="/carrito" className="btn-primary">Ver matias pizarro eri entero weko</Link>
        </div>
        <div className="resto-info">
          <h1>{restaurante.nombre}</h1>
          <p>📍 {restaurante.calle} #{restaurante.numero}, {restaurante.comuna} · 📞 {restaurante.fono} · ✉️ {restaurante.email}</p>
        </div>
      </section>

      {aviso && <div className="alert success">{aviso}</div>}

      {destacados.length > 0 && (
        <section>
          <h2 className="section-title">Menús Destacados</h2>
          <div className="grid">
            {destacados.map((plato) => (
              <article key={plato.id} className="card">
                <img className="dish-img" src={rutaFotoPlato(plato.foto)} alt={plato.nombre} onError={(e) => { e.currentTarget.src = '/img/carta_comodin.png'; }} />
                <div className="card-body">
                  <h3>{plato.nombre}</h3>
                  <p className="desc">{plato.descripcion}</p>
                  {plato.observaciones && <p className="obs">{plato.observaciones}</p>}
                  {plato.tiempo && <p className="time">⏱ {plato.tiempo}</p>}
                  <div className="card-footer">
                    <span className="stars">{'★'.repeat(plato.puntuacion)}{'☆'.repeat(5 - plato.puntuacion)}</span>
                    <strong className="price">${plato.precio.toLocaleString('es-CL')}</strong>
                  </div>
                  <button type="button" className="btn-primary full" onClick={() => seleccionarPlato(plato)}>Seleccionar</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="panel">
        <div className="tabs-bar" role="tablist">
          {cartas.map((c) => (
            <button key={c.id} type="button" role="tab" aria-selected={cartaActiva === c.id} className={cartaActiva === c.id ? 'tab active' : 'tab'} onClick={() => setCartaActiva(c.id)}>
              {c.nombre}
            </button>
          ))}
        </div>

        {categoriasActivas.length === 0 ? (
          <p className="empty">No hay información para mostrar en esta carta.</p>
        ) : (
          <div className="stack-lg">
            {categoriasActivas.map((cat) => {
              const itemsCat = platos.filter((p) => p.categorias_id === cat.id);
              return (
                <div key={cat.id}>
                  <h3 className="cat-title">{cat.nombre}</h3>
                  {itemsCat.length === 0 ? (
                    <p className="muted">No hay platos cargados en esta categoría.</p>
                  ) : (
                    <div className="food-grid">
                      {itemsCat.map((item) => (
                        <article key={item.id} className="food-card">
                          <img src={rutaFotoPlato(item.foto)} alt={item.nombre} className="food-thumb" onError={(e) => { e.currentTarget.src = '/img/carta_comodin.png'; }} />
                          <div className="food-content">
                            <div className="food-head">
                              <h4>{item.nombre}</h4>
                              <strong className="price">${item.precio.toLocaleString('es-CL')}</strong>
                            </div>
                            <p className="desc">{item.descripcion}</p>
                            {item.observaciones && <p className="obs">{item.observaciones}</p>}
                            <div className="food-meta">
                              <span>{item.tiempo ? `⏱ ${item.tiempo}` : ''}</span>
                              <span className="stars">{'★'.repeat(item.puntuacion)}</span>
                            </div>
                            <button type="button" className="btn-primary" onClick={() => seleccionarPlato(item)}>Seleccionar</button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="panel">
        <h2 className="section-title">Comentarios</h2>
        {sesion ? (
          <form onSubmit={enviarComentario} className="form comment-form">
            {errorCom && <div className="alert error">{errorCom}</div>}
            <label>Nombre<input value={usuario} onChange={(e) => setUsuario(e.target.value)} required /></label>
            <label>Comentario<textarea rows={3} value={comentario} onChange={(e) => setComentario(e.target.value)} placeholder="Escribe tu comentario sobre el restaurante..." required /></label>
            <button type="submit" className="btn-success" disabled={enviando}>{enviando ? 'Enviando...' : 'Comentar'}</button>
          </form>
        ) : (
          <p className="muted"><Link to="/auth" className="link-accent">Inicia sesión</Link> para publicar un comentario.</p>
        )}

        <div className="stack">
          {comentarios.length === 0 ? (
            <p className="muted">Aún no hay comentarios para este restaurante.</p>
          ) : (
            comentarios.map((c) => (
              <article key={c.id} className="comment-card">
                <div className="comment-head">
                  <strong>{c.usuario}</strong>
                  <small className="muted">{c.fecha}</small>
                </div>
                <p>{c.comentario}</p>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

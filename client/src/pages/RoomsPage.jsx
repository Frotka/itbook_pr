import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../store/auth.js';

export function RoomsPage() {
  const token = useAuth((s) => s.token);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [q, setQ] = useState('');
  const [capacity, setCapacity] = useState('');
  const [floor, setFloor] = useState('');

  async function applyFilters(e) {
    e?.preventDefault();
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (capacity !== '') params.set('capacity', capacity);
    if (floor !== '') params.set('floor', floor);
    try {
      const data = await api(`/api/rooms?${params.toString()}`, { token });
      setRooms(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function resetFilters() {
    setQ(''); setCapacity(''); setFloor('');
    applyFilters();
  }

  useEffect(() => { applyFilters(); /* eslint-disable-next-line */ }, [token]);

  return (
    <section>
      <h1>Аудитории и переговорные</h1>

      <form className="search-form" onSubmit={applyFilters}>
        <label>
          Поиск
          <input
            type="text" value={q} placeholder="название или описание…"
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <label>
          Мест не менее
          <input
            type="number" min="0" value={capacity} placeholder="—"
            onChange={(e) => setCapacity(e.target.value)}
          />
        </label>
        <label>
          Этаж
          <input
            type="number" min="0" value={floor} placeholder="—"
            onChange={(e) => setFloor(e.target.value)}
          />
        </label>
        <div className="search-form__actions">
          <button type="submit">Найти</button>
          <button type="button" className="btn-ghost" onClick={resetFilters}>Сбросить</button>
        </div>
      </form>

      {error && <p role="alert">{error}</p>}
      {loading && <p role="status">Загрузка аудиторий…</p>}
      {!loading && rooms.length === 0 && (
        <p role="status">По заданным условиям комнат не найдено.</p>
      )}

      <ul className="rooms">
        {rooms.map((room) => (
          <li key={room.id} className="rooms__item">
            <Link to={`/rooms/${room.id}`} className="rooms__title">{room.name}</Link>
            <div className="rooms__badges">
              <span className="rooms__badge rooms__badge--accent">этаж {room.floor}</span>
              <span className="rooms__badge">мест {room.capacity}</span>
            </div>
            {room.description && <p className="rooms__desc">{room.description}</p>}
            {room.photoUrl
              ? <img className="rooms__photo" src={room.photoUrl} alt={room.name} />
              : <div className="rooms__photo--placeholder">фото нет</div>}
            <Link to={`/rooms/${room.id}`} className="rooms__cta">Забронировать →</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
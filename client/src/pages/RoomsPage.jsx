import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../store/auth.js';

export function RoomsPage() {
  const token = useAuth((s) => s.token);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api('/api/rooms', { token })
      .then(setRooms)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <section>
      <h1>Аудитории и переговорные</h1>
      {error && <p role="alert">{error}</p>}
      {loading && <p role="status">Загрузка аудиторий…</p>}

      {!loading && rooms.length === 0 && (
        <p role="status">Комнаты не найдены.</p>
      )}

      <ul className="rooms">
        {rooms.map((room) => (
          <li key={room.id} className="rooms__item">
            <Link to={`/rooms/${room.id}`} className="rooms__title">
              {room.name}
            </Link>

            <div className="rooms__badges">
              <span className="rooms__badge rooms__badge--accent">
                этаж {room.floor}
              </span>
              <span className="rooms__badge">
                мест {room.capacity}
              </span>
            </div>

            {room.description && (
              <p className="rooms__desc">{room.description}</p>
            )}

            {room.photoUrl ? (
              <img className="rooms__photo" src={room.photoUrl} alt={room.name} />
            ) : (
              <div className="rooms__photo--placeholder">фото нет</div>
            )}

            <Link to={`/rooms/${room.id}`} className="rooms__cta">
              Забронировать →
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
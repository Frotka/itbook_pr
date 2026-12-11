import { AppError } from '../../shared/errors.js';
import { fail, asInt, asText } from '../../shared/validate.js';
import * as repo from './repo.js';
import * as roomsRepo from '../rooms/repo.js';

// Хелперы работы с датами
const pad = (n) => String(n).padStart(2, '0');
const fmtDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Проверка формата YYYY-MM-DD + что дата реальная
const validDate = (s) => {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
};

// Границы окна бронирования
const windowStrs = () => {
  const now = new Date();
  const max = new Date(now);
  max.setDate(max.getDate() + 14);
  return { todayStr: fmtDate(now), maxStr: fmtDate(max) };
};

// GET /api/rooms/:id/slots?date=
export async function getSlots(roomId, date, user) {
  if (!validDate(date)) fail('Некорректный формат даты (YYYY-MM-DD)');
  const { todayStr, maxStr } = windowStrs();
  if (date < todayStr || date > maxStr) fail('Дата вне окна бронирования (сегодня + 14 дней)');

  const room = await roomsRepo.findById(roomId);
  if (!room || !room.isActive) throw new AppError(404, 'NOT_FOUND', 'Комната не найдена');

  const active = await repo.findActiveByRoomDate(roomId, date);
  const bySlot = Object.fromEntries(active.map((a) => [a.slot, a]));

  const slots = [];
  for (let h = 8; h <= 19; h++) {
    const rec = bySlot[h];
    slots.push({
      slot: h,
      label: `${pad(h)}:00-${pad(h + 1)}:00`,
      status: rec ? 'busy' : 'free',
      isMine: rec ? rec.userId === user.id : false,
    });
  }
  return slots;
}

// POST /api/bookings
export async function create(user, body) {
  const roomId = asInt(body.roomId, 'roomId', { min: 1 });
  if (!validDate(body.date)) fail('Некорректный формат даты (YYYY-MM-DD)');
  const date = body.date;
  const { todayStr, maxStr } = windowStrs();
  if (date < todayStr || date > maxStr) fail('Дата вне окна бронирования (сегодня + 14 дней)');
  const slot = asInt(body.slot, 'slot', { min: 8, max: 19 });
  const purpose = body.purpose === undefined ? '' : asText(body.purpose, 'purpose', { min: 0, max: 200 });

  if (date === todayStr && slot <= new Date().getHours()) fail('Слот уже начался или прошёл');

  const room = await roomsRepo.findById(roomId);
  if (!room || !room.isActive) throw new AppError(404, 'NOT_FOUND', 'Комната не найдена');

  if (await repo.existsActive(roomId, date, slot)) {
    throw new AppError(409, 'SLOT_TAKEN', 'Слот уже занят');
  }

  try {
    return await repo.insert({ userId: user.id, roomId, date, slot, purpose });
  } catch (err) {
    if (err.code === '23505') throw new AppError(409, 'SLOT_TAKEN', 'Слот уже занят');
    throw err;
  }
}

// GET /api/bookings/my?status=
export async function listMy(user, status) {
  if (status && !['active', 'cancelled'].includes(status)) {
    fail("status должен быть 'active' или 'cancelled'");
  }
  return repo.findByUser(user.id, status || null);
}

// POST /api/bookings/:id/cancel
export async function cancel(user, id) {
  if (!Number.isInteger(id)) fail('Некорректный id брони');
  const booking = await repo.findById(id);
  if (!booking) throw new AppError(404, 'NOT_FOUND', 'Бронь не найдена');
  if (booking.status === 'cancelled') fail('Бронь уже отменена');
  if (booking.userId !== user.id && user.role !== 'admin') {
    throw new AppError(403, 'FORBIDDEN', 'Отменить может только владелец или админ');
  }
  return repo.setStatus(id, 'cancelled');
}

// GET /api/bookings?date=&roomId= (админ)
export async function listAll(filters) {
  const { date, roomId } = filters;
  if (date && !validDate(date)) fail('Некорректный формат даты (YYYY-MM-DD)');
  const parsedRoomId = roomId ? asInt(roomId, 'roomId', { min: 1 }) : undefined;
  return repo.findAllWithNames({ date: date || undefined, roomId: parsedRoomId });
}
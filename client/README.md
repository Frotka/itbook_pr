# ITBook — клиентская часть

SPA на Vite + React + Zustand. Общается с API сервера (`server/`, :3000)
через относительные пути `/api/...` и `/uploads/...`.

## Технологии
- **Vite 8** — dev-сервер и сборщик
- **React 19** — компонентный UI
- **react-router-dom 7** — маршрутизация и защита ролей на клиенте
- **Zustand 5** — стор аутентификации (токен в localStorage)

## Запуск в разработке
    npm install
    npm run dev        # http://localhost:5173

Vite проксирует `/api` и `/uploads` на `http://localhost:3000`
(см. vite.config.js, host 0.0.0.0 для доступа с хоста Windows).

## Сборка
    npm run build      # артефакт в dist/
    npm run preview    # локальная проверка собранной версии

## Развёртывание (nginx)
Собранные статики из `dist/` кладутся в корень nginx. Пример конфига:

    server {
        listen 80;
        root /var/www/itbook/dist;
        index index.html;
        location / { try_files $uri $uri/ /index.html; }  # SPA-fallback
        location /api/    { proxy_pass http://server:3000; }
        location /uploads/{ proxy_pass http://server:3000; }
    }

`try_files ... /index.html` обязателен: иначе прямые заходы на
/rooms/1, /my, /admin/* вернут 404 (роутинг живёт в React).

## Демо-учётки
- user:  user@ithub.local / user123
- admin: admin@ithub.local / admin123

## Структура
    src/
      api/client.js        # fetch-обёртка + ApiError
      store/auth.js        # Zustand: login/logout, токен
      components/          # Layout, RequireAuth, RequireRole, Icon, FloorPlan
      pages/               # Login, Rooms, RoomSlots, MyBookings, Admin*
      assets/              # logo.svg
      index.css            # дизайн-токены + стили (ПК 8.1)

## Карта задач недели 2 (grep -rn "TODO(нед 2" src)
- дни 3-4: всё стилевое оформление (CSS), состояния сетки слотов
- день 5: RequireRole, скрытие админ-пунктов, поиск/фильтры на странице комнат, сценарии

На неделе 1 клиент не трогаем. Если открыть его во время недели 1 -
бронирование вернёт 501, пока не реализован bookings/service.js: это твой
прогресс по серверу, видимый в браузере.
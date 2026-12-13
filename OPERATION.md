# Руководство по эксплуатации ITBook

## 1. Назначение системы
ITBook — веб-сервис бронирования аудиторий и переговорных комнат
Центра «ИТ ХАБ». Модульный монолит: API на Node.js/Express + PostgreSQL,
развёртывание через Docker Compose

## 2. Требования к окружению
- ОС: Windows 11 / Linux (Ubuntu 22.04+)
- Docker Desktop 4.x (или Docker Engine + Compose v2) с включённым WSL2
- Свободные порты 3000 (API) и 5432 (БД)
- ОЗУ ≥ 4 ГБ

## 3. Развёртывание
### 3.1. Автоматически
    bash scripts/provision.sh
Скрипт проверяет/устанавливает git, Docker, Compose, создаёт .env,
собирает контейнеры и ждёт готовности API.

### 3.2. Вручную
    git clone <репозиторий> && cd itbook_pr
    cp .env.example .env
    docker compose up -d --build

## 4. Конфигурация (.env)
| Переменная | Назначение | По умолчанию |
|---|---|---|
| PORT | Порт API | 3000 |
| DATABASE_URL | Строка подключения к БД | postgres://itbook:itbook@db:5432/itbook |
| JWT_SECRET | Ключ подписи токенов | dev-secret-change-me |
| JWT_EXPIRES | Срок жизни токена | 7d |
| UPLOAD_DIR | Каталог загрузки фото | uploads |
| MAX_PHOTO_MB | Лимит размера фото | 2 |
| TZ | Таймзона сервера | Asia/Novosibirsk |

## 5. Управление сервисами
    docker compose ps                 # статус контейнеров
    docker compose logs -f server     # логи сервера
    docker compose restart server     # перезапуск сервера
    docker compose down               # остановка (данные БД сохраняются)
    docker compose down -v            # остановка + УДАЛЕНИЕ данных

## 6. База данных
    docker compose exec db psql -U itbook itbook   # SQL-консоль
    docker compose exec server npm run migrate     # применить миграции
    docker compose exec server npm run seed        # загрузить демо-данные

## 7. Резервное копирование и восстановление
### Бэкап
    docker compose exec db pg_dump -U itbook itbook > backup.sql
### Восстановление (на чистой БД)
    docker compose exec -T db psql -U itbook itbook < backup.sql

## 8. Учётные записи (демо)
- Администратор: admin@ithub.local / admin123
- Пользователь:  user@ithub.local  / user123
В окружении сменить пароли и JWT_SECRET.

## 9. Мониторинг
- GET /api/health → {"status":"ok"} — проба живости
- Коды ошибок API: 400 валидация, 401 не авторизован,
  403 недостаточно прав, 404 не найдено, 409 конфликт (слот/email занят).

## 10. Типовые проблемы
| Симптом | Причина / решение |
|---|---|
| Порт 3000 занят | сменить PORT в .env или освободить порт |
| Контейнер server в статусе Restarting | смотреть `docker compose logs server`; ошибка подключения к БД или синтаксис в коде |
| Изменил код, ничего не поменялось | `node --watch` перезапускает сам; менял package.json/Dockerfile — нужен `docker compose up -d --build` |
| 401 при запросе | заголовок ровно `Authorization: Bearer <token>` |
| Снёс БД через `down -v` | `docker compose up -d` заново применит миграции и seed |
#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════════
# Подготовка системы для ITBook (Ubuntu 22.04 / 24.04)
# Идемпотентный запуск: bash scripts/provision.sh
# ═══════════════════════════════════════════════════════════════════
set -euo pipefail

cd "$(dirname "$0")/.."

if [ "${EUID:-$(id -u)}" -eq 0 ]; then
  SUDO=""
else
  SUDO="sudo"
fi
TARGET_USER="${SUDO_USER:-${USER:-$(id -un)}}"

APT_UPDATED=0
apt_update_once() {
  if [ "$APT_UPDATED" -eq 0 ]; then
    echo ">>> Обновление индекса пакетов apt..."
    $SUDO apt-get update -y
    APT_UPDATED=1
  fi
}

echo "=== 1. Проверка базовых утилит (git, curl) ==="
for pkg in git curl ca-certificates; do
  if ! dpkg -s "$pkg" >/dev/null 2>&1; then
    apt_update_once
    echo ">>> Устанавливаю $pkg..."
    $SUDO apt-get install -y "$pkg"
  else
    echo "✓ $pkg уже установлен"
  fi
done

echo "=== 2. Проверка Docker ==="
if ! command -v docker >/dev/null 2>&1; then
  echo ">>> Docker не найден. Устанавливаю Docker..."
  curl -fsSL https://get.docker.com | $SUDO sh
else
  echo "✓ Docker уже установлен: $(docker --version)"
fi

echo "=== 3. Проверка Docker Compose (v2) ==="
if ! docker compose version >/dev/null 2>&1; then
  apt_update_once
  echo ">>> Плагин docker compose не найден. Устанавливаю..."
  $SUDO apt-get install -y docker-compose-plugin || $SUDO apt-get install -y docker-compose-v2
else
  echo "✓ Docker Compose уже установлен: $(docker compose version)"
fi

echo "=== 4. Запуск службы Docker и настройка прав ==="
if command -v systemctl >/dev/null 2>&1; then
  $SUDO systemctl enable --now docker
  echo "✓ Служба docker активна и добавлена в автозагрузку"
fi

if ! id -nG "$TARGET_USER" | grep -qw docker; then
  $SUDO usermod -aG docker "$TARGET_USER"
  echo ">>> Пользователь $TARGET_USER добавлен в группу docker (вступит в силу после перелогина)"
else
  echo "✓ Пользователь $TARGET_USER уже в группе docker"
fi

echo "=== 5. Проверка файла окружения .env ==="
if [ ! -f ".env" ]; then
  cp .env.example .env
  echo ">>> Создан .env из .env.example"
else
  echo "✓ Файл .env уже существует (не перезаписываю)"
fi

echo "=== 6. Сборка и запуск контейнеров ==="
if docker info >/dev/null 2>&1; then
  DOCKER_CMD="docker"
else
  DOCKER_CMD="$SUDO docker"
fi

$DOCKER_CMD compose up -d --build

echo "=== 7. Ожидание готовности API (healthcheck) ==="
HEALTH_URL="http://localhost:3000/api/health"
MAX_ATTEMPTS=30
SLEEP_SEC=2

for ((i = 1; i <= MAX_ATTEMPTS; i++)); do
  RESPONSE=$(curl -fsS "$HEALTH_URL" 2>/dev/null || true)
  if echo "$RESPONSE" | grep -q '"status":"ok"'; then
    echo "✓ Сервис готов: $RESPONSE"
    exit 0
  fi
  echo "Ждём запуска сервера... попытка $i/$MAX_ATTEMPTS"
  sleep "$SLEEP_SEC"
done

echo "✗ Ошибка: сервер не ответил статусом ok за $((MAX_ATTEMPTS * SLEEP_SEC)) сек." >&2
$DOCKER_CMD compose logs --tail=30 server >&2 || true
exit 1

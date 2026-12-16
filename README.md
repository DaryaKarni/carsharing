# Car-Sharing REST API

REST API для управления автопарком, водителями и жизненным циклом поездок каршеринга.

## Стек технологий

- **Runtime:** Node.js 22 (ESM)
- **Framework:** Express 5.3.0
- **Database:** MongoDB 7 + Mongoose
- **Documentation:** OpenAPI 3.0 + Swagger UI (`swagger-ui-express`, `yamljs`)
- **Containerization:** Docker, Docker Compose

## Архитектура проекта

Проект организован по принципу модульного монолита:

```text
src/
├── config/                  # Конфигурация и переменные окружения
├── docs/                    # OpenAPI спецификация (openapi.yaml) и загрузчик Swagger
├── infrastructure/
│   └── database/            # Подключение к MongoDB
├── modules/
│   ├── cars/                # CRUD автомобилей, статусы и модель Car (GeoJSON + 2dsphere)
│   ├── drivers/             # CRUD водителей и модель Driver
│   └── trips/               # Бронирование, старт, завершение, отмена и история поездок
├── shared/
│   ├── errors/              # AppError и глобальный errorHandler
│   └── middleware/          # Обработчик 404 (notFound)
├── app.js                   # Сборка Express-приложения
└── server.js                # Точка входа и graceful shutdown (SIGINT/SIGTERM)
```

## Переменные окружения

Шаблон находится в файле `.env.example`:

| Переменная  | Описание                                 | Значение по умолчанию (локально)        |
| ----------- | ---------------------------------------- | --------------------------------------- |
| `NODE_ENV`  | Режим работы приложения                  | `development` (`production` в Docker)   |
| `PORT`      | Порт HTTP-сервера                        | `3000`                                  |
| `MONGO_URI` | Строка подключения к базе данных MongoDB | `mongodb://127.0.0.1:27017/car-sharing` |

## Запуск приложения

### 1. Через Docker Compose (рекомендуемый способ)

Поднимает API и MongoDB 7 с сохранением данных в Docker volume (`mongo_data`):

```bash
docker compose up --build
```

Запуск в фоновом режиме:

```bash
docker compose up --build -d
```

Остановка контейнеров (данные в volume сохраняются):

```bash
docker compose down
```

Полная остановка с удалением данных БД:

```bash
docker compose down -v
```

### 2. Локальный запуск (без контейнера для API)

1. Установите зависимости:
   ```bash
   npm install
   ```
2. Создайте файл `.env` на основе `.env.example` и укажите `MONGO_URI` для локальной MongoDB.
3. Запустите сервер:
   ```bash
   node src/server.js
   ```
   Для разработки с автоперезапуском:
   ```bash
   node --watch src/server.js
   ```

## Swagger / OpenAPI документация

После запуска приложения интерактивная документация доступна по адресу:

- **Swagger UI:** `http://localhost:3000/api-docs`
- **Healthcheck:** `http://localhost:3000/health`

## Основные API Endpoints

### Health

- `GET /health` — проверка работоспособности сервиса.

### Cars (`/api/cars`)

- `GET /api/cars` — список автомобилей (поддерживает query-параметры `status`, `page`, `limit`).
- `GET /api/cars/:id` — получение автомобиля по ID.
- `POST /api/cars` — добавление нового автомобиля.
- `PATCH /api/cars/:id` — обновление данных автомобиля (перевод в `Reserved`/`In Use` через CRUD запрещён).
- `DELETE /api/cars/:id` — удаление автомобиля (нельзя удалить, если статус `Reserved` или `In Use`).

### Drivers (`/api/drivers`)

- `GET /api/drivers` — список водителей (`page`, `limit`).
- `GET /api/drivers/:id` — получение водителя по ID.
- `POST /api/drivers` — создание водителя.
- `PATCH /api/drivers/:id` — обновление данных водителя.
- `DELETE /api/drivers/:id` — удаление водителя (нельзя удалить при наличии активной брони/поездки).

### Trips (`/api/trips`)

Реализует конечный автомат состояний автомобиля: `Free -> Reserved -> In Use -> Free` (с атомарными обновлениями в MongoDB для защиты от race condition).

- `POST /api/trips/:carId/reserve` — бронирование свободного автомобиля (`Free -> Reserved`).
- `POST /api/trips/:carId/start` — начало поездки (`Reserved -> In Use`).
- `POST /api/trips/:carId/finish` — завершение поездки (`In Use -> Free`), обновление пробега/топлива/координат и сохранение записи в `tripsHistory`.
- `POST /api/trips/:carId/cancel` — отмена активной брони (`Reserved -> Free`).
- `GET /api/trips/:carId/history` — история завершённых поездок автомобиля.
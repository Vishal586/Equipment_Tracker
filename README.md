# Equipment Tracker

Track equipment (name, type, status) with changes synced live across every open tab.
Stack: MongoDB, Express, React (Vite, Tailwind), Node.js, Socket.IO.

## Run with Docker

```bash
cp .env.example .env      # set JWT_SECRET (command is in the file)
docker compose up --build
```

Open http://localhost:4000 and create an account. Data persists in the `mongo-data` volume.

## Run locally

Needs Node.js 22+ and MongoDB on port 27017.

```bash
cp .env.example .env                  # set JWT_SECRET
cd server && npm ci && npm run dev    # API on :4000
cd client && npm ci && npm run dev    # second terminal, UI on http://localhost:5173
```

## Configuration

| Variable | Purpose | Default |
|---|---|---|
| `JWT_SECRET` | Signs login tokens, at least 32 characters | required |
| `MONGO_URI` | Database (Compose sets its own) | `mongodb://127.0.0.1:27017/equipment` |
| `PORT` | Server port for local runs (Compose publishes 4000) | `4000` |

## API

JSON throughout. Equipment routes need `Authorization: Bearer <token>`. Errors look like `{ "error": "message" }`.

| Method | Path | Body | Success |
|---|---|---|---|
| POST | `/api/auth/register` | `username`, `password` | 201 `{ username, token }` |
| POST | `/api/auth/login` | `username`, `password` | 200 `{ username, token }` |
| GET | `/api/equipment` | | 200 array, newest first |
| POST | `/api/equipment` | `name`, `type`, `status?` | 201 item |
| PUT | `/api/equipment/:id` | any of `name`, `type`, `status` | 200 item |
| DELETE | `/api/equipment/:id` | | 204 |

Error codes: 400 invalid input, 401 not logged in, 404 not found, 409 username taken, 429 too many login attempts.

**WebSocket:** connect with `auth: { token }`. The server emits `equipment:saved` (item) and `equipment:deleted` (id).

## Database design

- `users`: `username` (unique), `passwordHash` (bcrypt), timestamps.
- `equipment`: `name` (80 max), `type` (50 max), `status` (`Available`, `In use`, `Maintenance`, `Retired`), timestamps; indexed on `createdAt`.

## Structure

```
server/  config, models, controllers (business logic), routes, middleware, tests
client/  src/components (views), src/hooks (data and live sync), src/api.js
```

In this MVC layout the React client is the view.

## Tests

With MongoDB running: `cd server && npm ci && npm test`. This drops the `equipment_test` database (override with `TEST_MONGO_URI`).

## Security and limits

Hashed passwords, 8-hour tokens, rate-limited login, Helmet headers, field whitelisting and type checks.

- Inventory is shared: anyone who can register can edit it. Add invitations or roles before public deployment.
- The token is kept in `localStorage`; HttpOnly cookies would be safer against XSS.
- Use HTTPS in production, and set Express `trust proxy` if behind a reverse proxy.

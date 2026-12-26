# DevTinder

Swipe, match and connect with other developers.

- **Backend:** Node.js, Express 5, MongoDB with Mongoose, TypeScript
- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS, React Router, TanStack Query, Motion

![Discover page](docs/screenshots/feed-desktop.png)

## Try it without a database

You need [Node.js](https://nodejs.org) 22.18 or newer.

```bash
npm run setup      # installs the backend and the frontend
npm run dev:demo   # starts both, with sample developers
```

Open http://localhost:5173 and log in as `demo@devtinder.dev` with the password `Demo#1234`.

Demo mode uses a temporary database in memory. Everything you change is gone when you stop it.
The first run downloads MongoDB, so it takes longer.

## Run it with your own MongoDB

1. Run `npm run setup`.
2. Copy `.env.example` to `.env` and fill in:
   - `MONGODB_URI`: your connection string. On MongoDB Atlas, also add your IP address under **Network Access**.
   - `JWT_SECRET`: a random value. The command to make one is in the file.
3. Run `npm run dev` and open http://localhost:5173.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Backend and frontend together, using your `.env` |
| `npm run dev:demo` | Backend and frontend together, with sample data |
| `npm test` | Backend tests, on a temporary database |
| `npm run typecheck` | TypeScript checks for both apps |
| `npm run lint` | Lints the frontend |
| `npm run build` | Builds the frontend into `frontend/dist` |

## Folders

```
src/         Express backend: routes, models, middlewares, utils
tests/       Backend tests
scripts/     Demo mode
frontend/    React app: pages, components, hooks, lib
```

Node runs the backend's `.ts` files directly, so the backend has no build step.

## API

| Method | Route | Login | What it does |
|---|---|---|---|
| POST | `/signup` | no | Creates an account |
| POST | `/login` | no | Logs in and sets the cookie |
| POST | `/logout` | no | Clears the cookie |
| GET | `/profile` | yes | My profile |
| PATCH | `/profile/edit` | yes | Edits my profile |
| PATCH | `/profile/password` | yes | Changes my password |
| GET | `/user/feed?limit=10&cursor=<id>` | yes | People I haven't swiped on |
| GET | `/user/requests/received` | yes | Requests waiting for my answer |
| GET | `/user/connections` | yes | My matches |
| POST | `/request/send/:status/:toUserId` | yes | `interested` or `ignored` |
| POST | `/request/review/:status/:requestId` | yes | `accepted` or `rejected` |

## How login works

The backend puts the login token in an `httpOnly` cookie, which JavaScript in the browser can't read.
In development, Vite forwards every `/api` call to the backend, so the browser sees one site and CORS isn't needed.
In production, the server that hosts the frontend must forward `/api` in the same way.

Changing your password logs out your other devices.
After 10 failed logins from one IP address, login is blocked for 15 minutes. Behind a proxy in production, set Express's
[`trust proxy`](https://expressjs.com/en/guide/behind-proxies.html), or all visitors count as one address.

## Screenshots

| Log in | Requests |
|---|---|
| ![Log in](docs/screenshots/login-desktop.png) | ![Requests](docs/screenshots/requests-desktop.png) |

| Connections | Profile |
|---|---|
| ![Connections](docs/screenshots/connections-desktop.png) | ![Profile](docs/screenshots/profile-desktop.png) |

| Discover on a phone | Sign up on a phone |
|---|---|
| ![Discover on a phone](docs/screenshots/feed-mobile.png) | ![Sign up on a phone](docs/screenshots/signup-mobile.png) |

Avatars come from [DiceBear](https://www.dicebear.com) (Notionists style, CC0). Icons are from [Lucide](https://lucide.dev).

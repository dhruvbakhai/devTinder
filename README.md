# devTinder

The backend for an app where developers find and connect with each other. Built with Node.js, Express 5 and MongoDB.

A developer signs up, fills in a profile, browses a feed of other developers, and sends connection requests. When the other person accepts, both see each other in their connections.

## Run it

You need Node.js 20.19 or newer, and a MongoDB database (a free Atlas cluster works).

```bash
git clone https://github.com/dhruvbakhai/devTinder.git
cd devTinder
npm install
cp .env.example .env
npm run dev
```

Before `npm run dev`, fill in `MONGODB_URI` and `JWT_SECRET` in `.env`. The file says how to make a secret.

## Test it

```bash
npm test
```

The tests start their own temporary MongoDB, which is downloaded the first time. To use one that is already running, set `TEST_MONGODB_URI`. The tests use a separate `devtinder-tests` database and empty it on every run.

## API

Every route except signup, login and logout needs the login cookie.

| Method | Route | What it does |
| --- | --- | --- |
| POST | `/signup` | Create an account |
| POST | `/login` | Log in and get the cookie |
| POST | `/logout` | Remove the cookie |
| GET | `/profile` | See my profile |
| PATCH | `/profile` | Edit my profile |
| PATCH | `/profile/password` | Change my password and log out my other devices |
| GET | `/feed?limit=10&after=<id>` | Developers I haven't dealt with yet |
| POST | `/requests/:userId` | Send `interested` or `ignored` |
| GET | `/requests/received` | Requests waiting for my answer |
| PATCH | `/requests/:requestId` | Answer `accepted` or `rejected` |
| GET | `/connections` | People I'm connected with |

Errors always look like `{ "message": "..." }`.

## Choices worth knowing

- **One request between two people.** If two developers send each other a request at the same moment, checking first and saving after would create two. Each request stores both ids in sorted order, and a unique index on that value lets MongoDB refuse the second one.
- **Feed pages continue from the last person seen.** People leave the feed when you act on them, so page numbers would skip someone.
- **Accepting is one database step.** The update matches only an open request sent to the logged-in user, so nobody can accept their own request or answer twice.
- **Changing the password ends other logins.** The token holds a version number, and the server compares it with the one saved on the user.
- **The login token is in an `httpOnly` cookie**, so JavaScript in the browser can't read it. Password hashes and other people's emails are never returned.

## Limits

- Logout removes the cookie from that browser. A copied token would still work until it expires or the password changes.
- The feed loads the ids of everyone you have dealt with. That is fine for thousands of people, but a very large app would need another design.
- Failed logins are counted in memory, so running several servers would need a shared store such as Redis.
- There is no email check or password reset yet.

## Folders

```
src/
  server.js      connects to the database and starts listening
  app.js         puts the routes and middleware together
  routes/        one file for each part of the API
  models/        User and ConnectionRequest
  middlewares/   login check, login limit and error handling
  utils/         input checks and the login cookie
tests/
```

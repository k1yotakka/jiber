# Jiber - MERN 2 Final Project (Real-Time Messenger + Feed)

Jiber is a secure real-time messenger + mini social feed (Threads-like) built for the MERN 2 final project requirements.  
Users can register/login, create DMs/groups/channels, send messages in real time (GraphQL Subscriptions), publish posts, like, and comment.

---

## Goals and Domain

**Domain:** communication platform (messenger + community feed) for users in Kazakhstan (posts/messages are seeded in Russian 🇰🇿).  
**Main goal:** demonstrate a full MERN stack app with GraphQL API, JWT auth, realtime subscriptions, tests, seeding, and Docker Compose single-command startup.

---

## User Roles & Permissions

### Authentication
Users register and login via **email + password**
Passwords are stored **hashed** (bcrypt)
API access is protected using **JWT access token** (15 minutes)

### Chat Roles (Membership)
**OWNER**
**ADMIN**
**MEMBER**

### Permissions
In **DM / GROUP**: any member can send messages
In **CHANNEL**: only **OWNER / ADMIN** can post messages (MEMBER is forbidden)

---

## Tech Stack

### Frontend (client/)
**Next.js (App Router)**
**TypeScript**
**TailwindCSS**
**Zustand** (auth state persistence + hydration)
**Apollo Client**
**graphql-ws** (subscriptions)
**UploadThing** (image uploads)

### Backend (server/)
**Node.js + Express**
**TypeScript**
**Apollo Server (GraphQL)**
**graphql-ws** (WebSocket subscriptions)
**MongoDB + Mongoose**
**Zod** (auth validation)
**JWT** (jsonwebtoken)
**Jest** (unit + integration tests)

### DevOps
**Docker + Docker Compose**
Services: `client`, `api`, `mongo`
Mongo healthcheck included

---

## Data Models (Schema Overview)

Soft delete is used where appropriate (`isDeleted`).

### User
`username`, `email`, `passwordHash`, `avatar`, `isDeleted`
**Relations:** has many `Post`, `Message`, `Membership`

### Chat
`type (DM/GROUP/CHANNEL)`, `title`, `ownerId`, `isPrivate`, `isDeleted`
**Relations:** has many `Message`, many users via `Membership`

### Membership (Many-to-Many)
`userId`, `chatId`, `role`, `isMuted`, `joinedAt`
unique index: `(userId, chatId)`

### Message
`chatId`, `senderId`, `type (TEXT/IMAGE/MIXED)`, `text`, `imageUrl`, `isDeleted`
indexed by: `chatId + createdAt`

### Post
`authorId`, `text`, `imageUrl`, `likesCount`, `isDeleted`
**Relations:** has many `Comment`, many likes via `Like`

### Comment
`postId`, `authorId`, `text`, `isDeleted`

### Like
`userId`, `targetType (POST/COMMENT)`, `targetId`
unique index: `(userId, targetType, targetId)`

---

## GraphQL API

### Queries (examples)
`me`
`myProfile`
`searchUsers(query)`
`myChats`
`messages(chatId, limit)`
`feed(limit, offset)`
`comments(postId)`

### Mutations (examples)
`register`
`login`
`createChat`
`sendMessage`
`createPost`
`addComment`
`toggleLike`
`updateProfile`
`changePassword`

### Subscriptions
`messageAdded(chatId)` - realtime messaging

---

## Run Locally (Docker) — 1 Command

### Requirements
Docker Desktop / Docker Engine
Docker Compose

### Start
```bash
docker-compose up --build
```
## After Startup

**Frontend:** http://localhost:3000
**GraphQL HTTP:** http://localhost:4000/graphql
**GraphQL WS:** ws://localhost:4000/graphql

---

## Production Demo

Frontend (prod):
https://jiber.vercel.app

GraphQL endpoint (prod):
https://jiber-1.onrender.com/graphql

WS endpoint (subscriptions):
wss://jiber-1.onrender.com/graphql

## Environment Variables

### Backend (server/.env.example)
**Required:**
`MONGO_URI`
`JWT_SECRET`
`PORT`
`CORS_ORIGIN`
`NODE_ENV`

### Frontend (client/.env.example)
**Required:**
`NEXT_PUBLIC_GRAPHQL_HTTP`
`NEXT_PUBLIC_GRAPHQL_WS`

---

## Database Seeding

**Seeding inserts:**
**Multiple users**
A **personal channel** for each user
**Group chats**
**DM chats**
**Messages** (Russian, Kazakhstan context)
**Feed posts** + **comments** + **likes** (Russian, Kazakhstan context)

### Run seed (inside Docker)
1. **Ensure containers are running:**
```bash
docker-compose up -d
```
2. **Run seed script in API container:**
```bash
docker compose exec api npm run seed
```

**FULL RESET: ensure old seed data is gone**
```bash
docker-compose down -v
docker-compose up -d --build
docker exec -it jiber-api npm run seed
```
This guarantees the database is wiped and seeded from scratch.

## Tests (Jest)
```bash
npm run tests
```
Included:

**Unit tests** (10+) for resolvers

**Integration test** using mongodb-memory-server

## Realtime Verification
This project supports end-to-end realtime messaging via GraphQL Subscriptions.

**Steps to verify realtime chat:**

Open the app in two separate browsers

Login with two different users

Open the same DM / group chat in both windows

Send a message in window A

Window B receives it instantly (no refresh)

Realtime transport: graphql-ws

Subscription used: **messageAdded(chatId)**

**Seed Accounts (Test Users)**
Password for all seeded users: **123456**

### Users:

ayazhan@test.com

timur@test.com

meruyert@test.com

eziz@test.com

azamat@test.com

aidana@test.com

askar@test.com

## Scripts
### server/
```bash
npm run dev — run server in dev mode

npm run build — build TypeScript to dist

npm run start — run built server

npm test — run tests (Jest)

npm run seed — reset + seed database data
```
### client/
```bash
npm run dev — Next dev

npm run build — Next build

npm run start — Next start
```
### Docker Services
docker-compose.yml runs:

mongo (MongoDB 7 + healthcheck)

api (Express + Apollo GraphQL + WS)

client (Next.js)

Single entry point:
```bash
docker-compose up
```

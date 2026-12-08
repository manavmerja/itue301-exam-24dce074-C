# MediSlot - Clinic Appointment Booking System

ITUE301 Open-Book Practical Exam, Set B | Roll No: 24DCE074 | Batch: C

Stack: React (Vite) + Express.js + MongoDB (Mongoose), JWT, bcrypt, node-cache, Node.js EventEmitter.

## How to run

### MongoDB setup
1. Install MongoDB Community and make sure the service is running (default `mongodb://127.0.0.1:27017`).
2. Copy `backend/.env.example` to `backend/.env` and fill `MONGO_URI`, `JWT_SECRET`, `PORT`.
3. Seed data (3 doctors, one unavailable, plus a doctor login): `cd backend && npm run seed`
   - Doctor login: `doctor@medislot.com` / `doctor123` (role set directly in the DB; register always creates patients).

### Backend
```
cd backend
npm install
npm start        # same as: node server.js  (runs on http://localhost:5000)
```

### Frontend
```
cd frontend
npm install
cp .env.example .env    # VITE_API_URL=http://localhost:5000/api/v1
npm run dev
```

## Richardson Maturity Model: Level 2
The API uses resource URLs (`/doctors`, `/appointments`) and HTTP verbs with proper status codes (GET/POST/PATCH, 200/201/400/401/403/404/409).
It does not reach Level 3 because responses carry no hypermedia links (HATEOAS) telling the client what it can do next.

## Task 2 - Bundle size (npm run build)

| Version | Main JS bundle (index-*.js) | gzip |
|---|---|---|
| Before lazy loading (DoctorPanel imported normally) | 266.42 kB | 84.58 kB |
| After lazy loading (React.lazy + Suspense) | 268.03 kB | 85.23 kB |

(The before/after pair was measured on the same code. After the later UI redesign the final build is 268.94 kB with a 0.32 kB DoctorPanel chunk; the growth is just the redesign's extra UI code.)

After lazy loading, a separate chunk `DoctorPanel-*.js` (0.25 kB) is created and downloaded only when `/doctor` is opened.
The main bundle is not smaller here because DoctorPanel is only a small placeholder, so there is almost nothing to split out, and the `lazy`/`Suspense` code adds a few bytes. The benefit appears when the lazy page is large (charts, tables, status tools).

## Task 5 - Cache timing for GET /api/v1/doctors

Measured with curl on localhost (3 MISS right after a doctor PATCH invalidated the cache, 3 HIT straight after).

| Request | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | 3.79 | 2.11 |
| 2 | 3.17 | 2.48 |
| 3 | 3.18 | 1.98 |
| **Average** | **3.38** | **2.19** |

Interpretation: HIT responses were about 35% faster because they are served from memory without a MongoDB query; the gap is small here only because the collection has 3 documents and the server is on localhost, and it grows with a larger collection or a remote database.

The cache key is `doctors:all` (TTL 60 s). A doctor PATCH calls `cache.del`, so the next GET is a MISS with fresh availability.

## Task 5 - Scaling analysis (3 backend instances behind a load balancer)
- **node-cache:** each instance has its own memory, so one instance can serve stale doctor availability after another instance invalidated its own copy. Replace with a shared cache such as Redis.
- **EventEmitter:** it only works inside one process; the event is lost if that instance crashes and cannot be seen by other instances. Replace with a message queue (RabbitMQ, BullMQ/Redis) so a worker processes reminders.
- **Slot-clash check:** two instances can both run `findOne`, find nothing, and both save, causing a double booking. Add a unique partial index on `{doctorId, date, timeSlot}` for non-cancelled appointments so the database rejects the second write (E11000 -> 409).
- All three break because state lives inside one process. A stateless service keeps no state in memory, and shared state lives in the database, Redis or a queue, so any instance can handle any request.

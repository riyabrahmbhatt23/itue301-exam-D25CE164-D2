<<<<<<< HEAD
# SwiftParcel Courier Booking & Tracking System

ITUE301 Set A · D25CE164 · Batch D2

## Run locally

Requires Node.js 22+ and MongoDB Community Server or Atlas. From the repository root, copy the examples in PowerShell.

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Start MongoDB. For a local instance, the example URI uses the `swiftparcel` database. For Atlas, set `MONGO_URI` to your connection string and allow your current IP in Atlas. Set `JWT_SECRET` to a long randomly generated value. Keep the real `.env` files local.

In the backend terminal:

```powershell
cd backend
npm install
npm run seed
npm start
```

The API starts at `http://localhost:5000/api/v1`. You can also start it with `node server.js` from `backend`. The seed provides three hubs, including one closed hub.

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL. Register two customer accounts. Leave one as a customer, and promote the other directly in MongoDB using Compass or this mongosh command. Sign in again after the role change so the new JWT contains the agent role.

```js
use swiftparcel
db.customers.updateOne({ email: 'agent@example.com' }, { $set: { role: 'agent' } })
```

## API

All paths below start with `/api/v1`. For protected calls, use `Authorization: Bearer <token>`.

| Method | Path | Access | JSON body |
| --- | --- | --- | --- |
| POST | /auth/register | Public | name, email, password, optional phone |
| POST | /auth/login | Public | email, password |
| GET | /hubs | Public | |
| PATCH | /hubs/:id | Agent | |
| POST | /parcels | Customer | originHubId, destinationCity, weightKg, serviceType |
| GET | /parcels/my | Customer | |
| PATCH | /parcels/:id/cancel | Owning customer | |
| PATCH | /parcels/:id/status | Agent | status |

### Richardson Maturity Model

Level 2. Resource-specific URLs use HTTP methods and status codes to express operations and outcomes.<br>
Clients discover available operations from the API documentation. Responses contain no hypermedia controls.

A 2 kg express booking returns a charge of ₹135. Use an open hub's MongoDB ID in `originHubId`. Send the parcel's tracking ID or MongoDB ID in parcel URLs. Transition order is booked → in-transit → out-for-delivery → delivered. To demonstrate a database error, submit the same valid registration twice and capture the JSON 409 response.

## Bundle size measurement

From `frontend`, run `npm run build:eager` to build the static-import baseline and `npm run build` to build the lazy version. Compare the raw main `index-*.js` size in the Vite output.

| Agent Panel import | Main JS (raw kB) |
| --- | ---: |
| Eager | 274.04 |
| Lazy | 274.12 |

Vite 6.4.6 emitted a separate 1.25 kB agent chunk. The main file grew by 0.08 kB in this build, so the measurement shows deferred loading without a reduction in main bundle size.

Start `npm run preview` with the lazy build. For the Slow 3G screenshot, open DevTools Network on the sign-in page, disable cache, select Slow 3G, and filter for `AgentPanel`. Sign in as an agent to navigate to `/agent` and trigger the chunk request.

## Hub cache timings

Import SwiftParcel.postman_collection.json and set its password and demo email variables locally. Use Postman to request `GET /api/v1/hubs` twice in succession. Record the response times and `X-Cache` headers. For another pair, wait for the 60-second TTL or send an agent `PATCH /api/v1/hubs/:id` between pairs. That PATCH toggles the hub's state. Use a hub other than the one needed for booking.

| Request | MISS (ms) | HIT (ms) |
| --- | ---: | ---: |
| 1 | 4.95 | 1.23 |
| 2 | 6.16 | 1.92 |
| 3 | 3.99 | 3.26 |
| Average | 5.03 | 2.14 |

These measurements are from a local Node HTTP integration check and include reading the response body. The cache HIT averaged 2.14 ms versus 5.03 ms for the MISS. The exam also requires collecting Postman timings and screenshots.

### Scaling to three instances

Each instance has its own hub cache, so a PATCH on one instance can leave stale hub data on the others.<br>
A shared Redis cache gives all instances one cache key and a common place to expire or invalidate it.<br>
EventEmitter work exists only inside the API process. A crash or restart after HTTP 201 can lose a notification.<br>
A durable queue with separate workers and idempotent jobs lets any stateless API instance accept a booking. For durable handoff from MongoDB, write an outbox record with the booking.

## Viva and report evidence

- In `ParcelCard`, props render the parcel. The parent owns cancellation and updates its array from the PATCH response.
- `BookParcelPage` computes the estimate during render. The Express route recomputes the actual charge.
- `authGuard` verifies the JWT before `authorize` checks roles. Cancellation and status changes match the current MongoDB status in the update to protect against concurrent writes.
- `server.js` registers the listener once. The listener yields during its two-second delay, allowing the 201 response to finish first.
- Capture My Parcels with badges and the status filter, Postman booking 201 and duplicate-registration 409, Vite chunk output and Slow 3G Network, Postman MISS/HIT headers, the backend request and notification log lines, and a stored parcel in Compass or Atlas.
- Submit the public repo `itue301-exam-D25CE164-D2`, the final commit SHA and `D25CE164_SetA_Report.pdf` through the faculty Google Form.
=======
# itue301-exam-D25CE164-D2
>>>>>>> origin/main

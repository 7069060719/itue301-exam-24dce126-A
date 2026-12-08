# SwiftParcel Courier Booking & Tracking System

## ITUE301 - Advanced Web Development Frameworks
Set A | Roll Number: 24DCE126

## Technology Stack
React, Vite, Axios, React Router, Express.js, MongoDB,
Mongoose, JWT, bcrypt, node-cache and EventEmitter.

## Backend Setup
1. Open the backend directory.
2. Run npm install.
3. Copy .env.example to .env.
4. Configure MONGO_URI, JWT_SECRET and PORT=5000.
5. Run node seed.js.
6. Run node server.js.

## Frontend Setup
1. Open the frontend directory.
2. Run npm install.
3. Set VITE_API_URL=/api/v1 in .env.
4. Run npm run dev.
5. Open localhost:5173.

## MongoDB Setup
Create a MongoDB Atlas database named swiftparcel.
Configure database access and network access.
Add the connection string to backend/.env.

## Task 1: React Architecture
Reusable ParcelCard, controlled forms, AuthContext,
protected routes, conditional rendering and derived charges.

## Task 2: Performance Measurements

| Build | Main JS | Gzip | AgentPanel Chunk |
|---|---:|---:|---:|
| Before lazy loading | 323.57 kB | 105.33 kB | None |
| After lazy loading | 325.15 kB | 106.00 kB | 0.31 kB |

Lazy loading creates a separate AgentPanel chunk.
The main bundle increased slightly due to loading infrastructure.

## Task 3: Richardson Maturity Model
Level 2: The API uses resource-based URLs, HTTP methods
and meaningful HTTP status codes.
Level 3 is not implemented because hypermedia links are absent.

## Task 4: Database and Business Rules
Customer, Hub and Parcel collections use Mongoose validation.
Charges are calculated on the server.
Standard charge = 50 + 20 * weight.
Express charge = Standard charge * 1.5, rounded.

## Task 5: Cache Measurements

| Request | Cache Header |
|---|---|
| First request | MISS |
| Second request | HIT |

Cache headers verified using PowerShell.
Three-trial response-time measurements are pending.

## Scaling Analysis
With three backend instances, each node-cache instance has
independent data, causing inconsistent cached responses.
Replace local caching with shared Redis.
Replace in-process EventEmitter with a durable message queue
such as RabbitMQ or AWS SQS.
This supports stateless backend instances behind a load balancer.

## Security
JWT authentication, bcrypt password hashing and role-based
authorization are implemented.
Real environment credentials must never be committed.

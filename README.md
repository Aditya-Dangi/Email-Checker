# Email Checker

Production-grade fullstack Email Triage application that authenticates with Google OAuth, fetches Gmail messages, analyzes and prioritizes them with Gemini AI, and exports results to CSV and DOCX.

## Features
- Google OAuth login and callback flow
- Session-based authentication status and logout endpoints
- Gmail message fetch with pagination and metadata extraction
- Gemini AI triage with strict JSON schema validation
- Graceful fallback scoring when AI fails or is unavailable
- CSV export and DOCX export
- HTML triage dashboard endpoint
- Request tracing with request IDs and structured logging
- Health and version endpoints

## Tech Stack
- Backend: Node.js, Express
- AI: Gemini API
- Auth/API: Google OAuth + Gmail API
- Validation: Zod
- Logging: Pino + pino-http
- Resilience: retry + circuit breaker (opossum)
- Security: Helmet, CORS, express-session, rate limiting, compression
- Testing: Jest + Supertest
- Frontend: Angular app in `app/`

## Architecture
```mermaid
flowchart TD
  Client[Frontend / Browser] --> Routes[Express Routes]
  Routes --> Controllers[Controllers]
  Controllers --> Services[Services]
  Services --> Gmail[(Gmail API)]
  Services --> Gemini[(Gemini API)]
  Services --> Utils[Utilities]
  Controllers --> Exports[CSV/DOCX Generators]
  Routes --> Middleware[Auth/Validation/RateLimit/Logger]
```

### Backend Folder Layout
- `backend/src/app.js`: Express app composition and middleware stack
- `backend/src/server.js`: Server bootstrap
- `backend/src/config/*`: Environment, session, provider configuration
- `backend/src/routes/*`: Route declarations only
- `backend/src/controllers/*`: Request/response orchestration
- `backend/src/services/*`: Business logic and external API integrations
- `backend/src/middleware/*`: Cross-cutting concerns
- `backend/src/utils/*`: Reusable helpers and generators
- `backend/src/schemas/*`: Zod schemas
- `backend/src/tests/*`: Unit/integration tests

## API Endpoints
- `GET /login`
- `GET /auth/callback`
- `GET /api/auth/status`
- `POST /api/auth/logout`
- `GET /api/process?after=YYYY-MM-DD&before=YYYY-MM-DD&max=500`
- `GET /process`
- `GET /download`
- `POST /api/download-docx`
- `GET /health`
- `GET /version`

## Setup
1. Install dependencies:
   - `npm install`
2. Configure environment variables in `.env`:
   - `PORT=3000`
   - `FRONTEND_ORIGIN=http://localhost:4200`
   - `SESSION_SECRET=replace-with-strong-secret`
   - `CLIENT_ID=...`
   - `CLIENT_SECRET=...`
   - `REDIRECT_URI=http://localhost:3000/auth/callback`
   - `GEMINI_API_KEY=...`
3. Start backend:
   - `npm start`
4. Start frontend from `app/` as needed.

## Testing
- Run unit/integration tests: `npm test`
- Run lint: `npm run lint`
- Format code: `npm run format`

## Docker
- Build and run:
  - `docker compose up --build`

## Deployment Notes
- Use persistent session storage (Redis or database store) in production.
- Configure strict `FRONTEND_ORIGIN` and HTTPS-only cookies.
- Set secure secrets via your cloud secret manager.

## Future Improvements
- Add OpenAPI docs and Swagger UI
- Add Redis caching for Gmail profile and token metadata
- Add queue-based async processing for large mailboxes
- Raise test coverage to 80%+ with more service and route tests

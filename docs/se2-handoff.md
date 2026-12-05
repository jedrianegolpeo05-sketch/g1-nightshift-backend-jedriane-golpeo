# SE2 Handoff: building the NightShift.exe frontend

## Connection
| Item | Value |
|---|---|
| Base URL (production) | https://g1-nightshift-backend-jedriane-golpeo.onrender.com/api/v1 |
| Base URL (local) | http://localhost:3001/api/v1 |
| Contract | Hub Contract v1.3; Swagger UI at `/docs/`, `src/docs/openapi.yaml` |
| CORS | Add the SE2 frontend origin to CORS_ORIGINS in Render, e.g. the Vercel or Netlify URL of the frontend. Local is http://localhost:3000. |
| Login | Send school_id and password to login, keep the token in memory, send it in Authorization header. On 401, clear the token and go back to login. Hub uses X-Hub-Key header. |
| First request | The free server on Render sleeps after inactivity, so the first request can take 30 to 60 seconds to wake up. Show a loading screen and retry once. |

## Screens and the endpoints they use
| Screen | Endpoints |
|---|---|
| Login Screen | POST /auth/login with school_id and password |
| Lobby / Join Game Screen | POST /game-sessions, GET /game-info |
| Game Screen - Night Shift 00:00 to 06:00 | GET /game-info, camera events, NIGHT and CAMERA_EVENT_LOG |
| Camera Screen | Camera viewed, corrupted, fixed events |
| Results / Leaderboard Screen | GET /results with X-Hub-Key, shows top 3 and every player |
| Host Dashboard - Question Sets | POST, GET, GET by id, PATCH, DELETE /question-sets |

## Known limits and the SE2 backlog
1. Free Render plan sleeps after inactivity, so first load is slow. Add loading state in SE2.
2. Demo auth only in SE1, SE2 must add real JWT login and token refresh.
3. No frontend game UI yet in SE1, SE2 must build camera view, DAEMON jumpscare, and 00:00 to 06:00 timer.
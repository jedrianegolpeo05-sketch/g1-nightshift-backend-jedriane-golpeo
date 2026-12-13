# API reference: G1 Nightshift API 1.0.0

Generated from `src/docs/openapi.yaml` by `npm run docs:api`. Base URL: `/api/v1`. Try every endpoint in Swagger UI at `/api/v1/docs/`.

Every error answers `{ "error": { "code": "...", "message": "..." } }`. "Login" means the header `Authorization: Bearer <token>`.

## Hub Contract

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/health` | Check API and database health | nothing | 200 |
| GET | `/game-info` | Describe this game build | nothing | 200 |
| GET | `/results` | List finished games for the Hub | X-Hub-Key | 200, 400, 401 |

## Accounts

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/auth/register` | Register a new PLAYER account | nothing | 201, 400, 409 |
| POST | `/auth/login` | Log in and receive a JWT | nothing | 200, 401 |
| GET | `/auth/me` | Get the current logged-in account | login | 200, 401 |

## Users

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/users` | List all users (ADMIN only) | login | 200, 401, 403 |
| GET | `/users/{id}` | Get one user by id | login | 200, 401, 404 |
| DELETE | `/users/{id}` | Delete a user (ADMIN only) | login | 200, 401 |
| PATCH | `/users/{id}/role` | Update a user role (ADMIN only) | login | 200, 400, 401 |

## Question Sets

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets` | List question sets (HOST or ADMIN) | login | 200, 401 |
| POST | `/question-sets` | Create a question set (HOST or ADMIN) | login | 201, 400, 401 |
| GET | `/question-sets/{id}` | Get one question set | login | 200, 401, 404 |
| PUT | `/question-sets/{id}` | Replace a question set | login | 200, 400, 401 |
| PATCH | `/question-sets/{id}` | Update a question set | login | 200, 400, 401 |
| DELETE | `/question-sets/{id}` | Delete a question set | login | 204, 401, 404 |
| POST | `/question-sets/{id}/questions` | Add a question to a set | login | 201, 400, 401 |

## Sessions

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/sessions` | List sessions (HOST or ADMIN) | login | 200, 401 |
| POST | `/sessions` | Create a session (HOST or ADMIN) | login | 201, 400, 401 |
| GET | `/sessions/{code}` | Get one session by code | login | 200, 401, 404 |
| PUT | `/sessions/{code}` | Replace a session | login | 200, 400, 401 |
| PATCH | `/sessions/{code}` | Update a session status | login | 200, 400, 401 |
| GET | `/sessions/{code}/players` | List players in a session | login | 200, 401, 404 |
| POST | `/sessions/{code}/players` | Join a session as a player | nothing | 201, 400, 404 |
| POST | `/sessions/{code}/start` | Start a session | login | 200, 401, 404 |
| POST | `/sessions/{code}/close` | Close a session | login | 200, 401, 404 |


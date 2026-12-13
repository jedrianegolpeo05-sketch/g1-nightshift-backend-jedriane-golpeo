# Technical Specification: NightShift.exe API Version 1.2, SE1 final build.
Developer: Jedriane Golpeo (jedrianegolpeo05-sketch), BSCS 3-2. Group: g1-nightshift.

## 1. Purpose and scope
NightShift.exe is a tournament game for the SorSU Bulan Campus library. Players survive a night shift from 00:00 to 06:00 while watching cameras and avoiding DAEMON. Hosts create question sets and manage games. The Library Game Hub reads finished games, every player, and the top 3 through GET /results. SE1 covers the backend API. SE2 will add the frontend game UI.

## 2. Architecture
![Architecture](diagrams/architecture.png)
One request goes: Client (Library Game Hub or browser) -> Express 5 app -> Routes -> Validators -> Controllers -> Services -> Repositories -> Sequelize 6 Models -> PostgreSQL 16. Response goes back the same way as JSON.

| Layer | Folder | Responsibility | Never |
|---|---|---|---|
| Routes | `src/routes` | Defines paths like /health, /game-info, /results, /question-sets | Contains business logic |
| Validators | `src/validators` | Checks body, params, and headers like X-Hub-Key | Talks to the database |
| Controllers | `src/controllers` | Calls services and sends HTTP status and JSON | Builds SQL |
| Services | `src/services` | Business rules like completed means survived 00:00 to 06:00 or jumpscare by DAEMON | Handles HTTP |
| Repositories | `src/repositories` | Database queries through Sequelize | Decides game rules |
| Models | `src/models` | Defines tables PLAYER, GAME_SESSION, NIGHT, CAMERA_EVENT_LOG, SCORE | Handles requests |

## 3. Data
There are 5 main game tables plus auth and question tables. Full fields are in data-dictionary.md.
![ERD](diagrams/erd.png)
The database enforces UNIQUE on school_id and email, NOT NULL on required fields, foreign keys from GAME_SESSION to PLAYER, NIGHT to GAME_SESSION, CAMERA_EVENT_LOG to NIGHT, SCORE to PLAYER. These become constraints in constraint-map.js.

## 4. Security
| Concern | Decision |
|---|---|
| Passwords | Hashed with bcrypt, never stored as plain text. Demo password is nightshift123. |
| Login and tokens | Demo login for SE1, JWT planned for SE2. Hub uses X-Hub-Key header. |
| Roles | HOST can create question sets, PLAYER can play. Host can only edit own question sets. |
| Input | Validated in validators, Sequelize prevents SQL injection. |
| Your game's trust boundary | Server decides completed, score, and results. Client never decides score. |
| Browsers (CORS) | CORS allows the Library Game Hub origin only. |
| The Hub | Hub must send correct X-Hub-Key or gets 401. |

## 5. Quality
Jest tests for unit and HTTP, automatic check with npm run check, Postman run for health, game-info, results, and question sets. Coverage is checked with npm test.

## 6. Deployment
Render web service and PostgreSQL database. Start command is npm start. Live address is https://g1-nightshift-backend-jedriane-golpeo.onrender.com/api/v1. Free plan sleeps after inactivity and has limited database storage.

## 7. Decisions and their reasons
| Decision | Reason | Alternative not taken |
|---|---|---|
| Express 5 + Sequelize 6 | Required by CS 313 and stable for PostgreSQL | Raw SQL only |
| PostgreSQL 16 on Render | Library uses PostgreSQL and Render hosts it free | SQLite local only |
| Completed means survived or jumpscare | Both end the night and count as a finished game | Only survived counts |

# API Reference - NightShift.exe
Live API: https://g1-nightshift-backend-jedriane-golpeo.onrender.com/api/v1
Local: http://localhost:3001/api/v1
Developer: Jedriane Golpeo, BSCS 3-1, g1-nightshift

## Auth
Hub endpoints need header X-Hub-Key.
Demo password for all demo users: nightshift123

## GET /health
Returns status, service, version, database, uptime. 200, 503 when database is down.

## GET /game-info
Returns slug, name, group g1-nightshift, developer Jedriane Golpeo, description, player limits, version. 200.

## GET /results?since=
Returns finished games, every player, and top 3. Needs X-Hub-Key. 200, 401 without key.

## Question Sets
- POST /question-sets - Host only
- GET /question-sets - Host only
- GET /question-sets/:id - Host owner only
- PATCH /question-sets/:id - Host owner only
- DELETE /question-sets/:id - Host owner only

## Journey Entry
Completed means survived 00:00 to 06:00 or got jumpscare by DAEMON. Both end the night and count as completed.
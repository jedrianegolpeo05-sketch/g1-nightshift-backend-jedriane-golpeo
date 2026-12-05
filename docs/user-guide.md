# User Guide: NightShift.exe API
How each kind of user works with the API. Base URL: https://g1-nightshift-backend-jedriane-golpeo.onrender.com/api/v1. Every endpoint can be tried in Swagger UI at `/docs/`.

## Players
1. Create an account with your school_id, full_name, email, and password. Demo accounts already exist.
2. Log in with your school_id and password nightshift123 for demo accounts and keep the token.
3. Join a game by starting a new GAME_SESSION. If you rejoin, a new session is created.
4. Play by watching cameras, fixing corrupted cameras, and surviving from 00:00 to 06:00 while avoiding DAEMON.
5. Check your progress in SCORE which stores best night reached and total survival time, and in GET /results for top 3.

A player counts as having completed a game when they survived from 00:00 to 06:00 or got a jumpscare by DAEMON. Both outcomes end the night and count as completed.

## Hosts
1. Prepare the content of a game by creating a question set in POST /question-sets.
2. Start a game and show the code to players so they can join with their school_id.
3. Run the game to the end by letting players finish the night, then check GET /results for finished games.

## Admins
Admins manage accounts and roles in the PLAYER and users tables. On a new server, the first admin is created by seed data as Host One with SCHOOL001 and role HOST. Admins can change roles and reset passwords.

## The Library Game Hub
The Hub reads GET /results with header X-Hub-Key and optional ?since= filter. Each game lists finished games, every player, and the top 3. Without the key, it returns 401.

## When something goes wrong
Error format is JSON with message and code. Common codes: 400 for bad input, 401 for missing or wrong X-Hub-Key, 403 for wrong role or not the owner, 404 for question set not found, 500 for server error, 503 when the database is down in GET /health.
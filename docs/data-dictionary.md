# Data Dictionary - NightShift.exe

## users
- id: INT, PK, AUTO_INCREMENT - Unique user
- username: VARCHAR(50), NOT NULL, UNIQUE - Login name
- email: VARCHAR(120), NOT NULL, UNIQUE - User email
- password_hash: VARCHAR(255), NOT NULL - Hashed password
- role: VARCHAR(20), DEFAULT 'player' - player / host
- created_at: TIMESTAMP, DEFAULT NOW()

## question_sets
- id: INT, PK, AUTO_INCREMENT
- host_id: INT, FK -> users.id - Owner host
- title: VARCHAR(100), NOT NULL - Set title
- description: TEXT - Set description
- created_at: TIMESTAMP, DEFAULT NOW()

## questions
- id: INT, PK, AUTO_INCREMENT
- question_set_id: INT, FK -> question_sets.id
- question_text: TEXT, NOT NULL - Question content
- correct_answer: VARCHAR(255), NOT NULL
- created_at: TIMESTAMP, DEFAULT NOW()

## game_sessions
- id: INT, PK, AUTO_INCREMENT
- question_set_id: INT, FK -> question_sets.id, NULLABLE
- host_id: INT, FK -> users.id
- status: VARCHAR(20), DEFAULT 'waiting' - waiting / active / finished
- started_at: TIMESTAMP, NULLABLE
- ended_at: TIMESTAMP, NULLABLE
- created_at: TIMESTAMP, DEFAULT NOW()

## game_players
- id: INT, PK, AUTO_INCREMENT
- game_session_id: INT, FK -> game_sessions.id
- user_id: INT, FK -> users.id
- score: INT, DEFAULT 0 - Player score
- result: VARCHAR(20), NULLABLE - survived / jumpscared
- joined_at: TIMESTAMP, DEFAULT NOW()

## seat
- id: INT, PK, AUTO_INCREMENT
- game_session_id: INT, FK -> game_sessions.id
- game_player_id: INT, FK -> game_players.id, NULLABLE
- seat_number: INT, NOT NULL - Seat 1-12
- status: VARCHAR(20), DEFAULT 'empty' - empty / occupied
- created_at: TIMESTAMP, DEFAULT NOW()

## Relationships
- users 1:N question_sets, game_sessions, game_players
- question_sets 1:N questions, game_sessions
- game_sessions 1:N game_players, seat
- game_players 1:1 seat
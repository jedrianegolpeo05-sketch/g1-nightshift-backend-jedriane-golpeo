# Data Dictionary - NightShift.exe

## PLAYER
- player_id: INT, PK, AUTO_INCREMENT
- username: VARCHAR(50), NOT NULL, UNIQUE
- email: VARCHAR(120), NOT NULL, UNIQUE
- created_at: TIMESTAMP, DEFAULT NOW()

## GAME_SESSION
- session_id: INT, PK, AUTO_INCREMENT
- player_id: INT, FK -> PLAYER.player_id
- night_number: INT, NOT NULL
- start_time: TIMESTAMP, NOT NULL
- end_time: TIMESTAMP, NULLABLE
- result: VARCHAR(20) - survived / jumpscared

## users
- id: INT, PK, AUTO_INCREMENT
- username: VARCHAR(50), NOT NULL, UNIQUE
- email: VARCHAR(120), NOT NULL, UNIQUE
- password_hash: VARCHAR(255), NOT NULL
- role: VARCHAR(20), DEFAULT 'player'
- created_at: TIMESTAMP, DEFAULT NOW()

## question_sets
- id: INT, PK, AUTO_INCREMENT
- host_id: INT, FK -> users.id
- title: VARCHAR(100), NOT NULL
- description: TEXT
- created_at: TIMESTAMP, DEFAULT NOW()

## questions
- id: INT, PK, AUTO_INCREMENT
- question_set_id: INT, FK -> question_sets.id
- question_text: TEXT, NOT NULL
- correct_answer: VARCHAR(255), NOT NULL
- created_at: TIMESTAMP, DEFAULT NOW()

## game_sessions
- id: INT, PK, AUTO_INCREMENT
- question_set_id: INT, FK -> question_sets.id, NULLABLE
- host_id: INT, FK -> users.id
- status: VARCHAR(20), DEFAULT 'waiting'
- started_at: TIMESTAMP, NULLABLE
- ended_at: TIMESTAMP, NULLABLE
- created_at: TIMESTAMP, DEFAULT NOW()

## game_players
- id: INT, PK, AUTO_INCREMENT
- game_session_id: INT, FK -> game_sessions.id
- user_id: INT, FK -> users.id
- score: INT, DEFAULT 0
- result: VARCHAR(20), NULLABLE - survived / jumpscared
- joined_at: TIMESTAMP, DEFAULT NOW()

## seat
- id: INT, PK, AUTO_INCREMENT
- game_session_id: INT, FK -> game_sessions.id
- game_player_id: INT, FK -> game_players.id, NULLABLE
- seat_number: INT, NOT NULL
- status: VARCHAR(20), DEFAULT 'empty'
- created_at: TIMESTAMP, DEFAULT NOW()
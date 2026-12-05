# Data Dictionary - NightShift.exe

Database: nightshift_exe (PostgreSQL 16)
ORM: Sequelize 6
Developer: Jedriane Golpeo, BSCS 3-1, g1-nightshift

## PLAYER
Stores player profiles.
- id (INTEGER, PK)
- school_id (STRING, UNIQUE, NOT NULL) - e.g. SCHOOL001
- full_name (STRING, NOT NULL) - e.g. Host One
- email (STRING, UNIQUE, NOT NULL)
- password_hash (STRING, NOT NULL)
- role (ENUM HOST, PLAYER, NOT NULL)
- created_at, updated_at (TIMESTAMP)

## GAME_SESSION
Stores each played session.
- id (INTEGER, PK)
- player_id (INTEGER, FK to PLAYER.id, NOT NULL)
- started_at (TIMESTAMP, NOT NULL)
- ended_at (TIMESTAMP)
- completed (BOOLEAN, NOT NULL) - true if survived 00:00 to 06:00 or got jumpscare by DAEMON
- created_at, updated_at

## NIGHT
Stores one DAEMON cycle within a session.
- id (INTEGER, PK)
- session_id (INTEGER, FK to GAME_SESSION.id, NOT NULL)
- night_number (INTEGER, NOT NULL)
- started_at, ended_at (TIMESTAMP)
- outcome (STRING) - SURVIVED, JUMPSCARE, QUIT
- created_at, updated_at

## CAMERA_EVENT_LOG
Stores camera viewed, corrupted, fixed events.
- id (INTEGER, PK)
- night_id (INTEGER, FK to NIGHT.id, NOT NULL)
- camera_name (STRING, NOT NULL)
- event_type (ENUM VIEWED, CORRUPTED, FIXED, NOT NULL)
- occurred_at (TIMESTAMP, NOT NULL)
- created_at, updated_at

## SCORE
Stores best night reached and total survival time.
- id (INTEGER, PK)
- player_id (INTEGER, FK to PLAYER.id, UNIQUE, NOT NULL)
- best_night (INTEGER, NOT NULL)
- total_survival_seconds (INTEGER, NOT NULL)
- games_played (INTEGER, NOT NULL)
- updated_at
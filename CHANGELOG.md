# Changelog
All notable changes, newest first.

## [1.4.0] (Weeks 15 to 16): Portfolio and API docs
- Added Week 16 portfolio docs: data dictionary, API reference, technical spec, user guide, and SE2 handoff
- Added `docs:dictionary` and `docs:api` scripts to regenerate docs from DB and OpenAPI
- Added `answers` table migration to record player answers, correctness, points, and response time
- Exported six diagrams to `docs/diagrams/`: architecture, ERD, use-case, class, sequence, and activity
- Fixed data dictionary generation to use the real database schema

## [1.3.0] (Week 14): Game sessions and scoring
- Added game session flow: create session, join with PIN, start game, and track current question
- Added scoring and leaderboard via `game_players.score` and `answers.points_awarded`

## [1.2.0] (Week 13): Question sets and questions
- Added question sets with category, difficulty, total items, and time limit
- Added questions with options, correct answer, points, and order

## [1.1.0] (Week 12): Accounts and roles
- Added user accounts with school ID, email, full name, and role (PLAYER / HOST / ADMIN)
- Added password hashing for login

## 1.0.0 (Weeks 10 to 11): Foundation
- Initial backend setup with Express, PostgreSQL, and migrations
- Added base tables: users, question_sets, questions, game_sessions, game_players, and seat



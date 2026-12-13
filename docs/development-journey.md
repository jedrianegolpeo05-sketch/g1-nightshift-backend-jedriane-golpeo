# Development journey: NightShift.exe API
Student: Jedriane Golpeo · Section: 3-2 · Group: g1-nightshift
One entry per milestone, written the week you did it. Newest at the bottom.

## M1 · Accounts, passwords and tokens
- Dates worked: Nov 4 to Nov 7, 2026 · Time spent: 8 hours
- Goal: Let players and hosts log in with school_id and password.
- What I built: users and PLAYER tables, auth routes, password hashing, seed users Host One and Player One.
- Evidence: PR feature/auth · commits for auth setup and seed data
- Problem I hit: Password was saved as plain text at first and login always failed.
- How I solved it: Used bcrypt to hash password on create and compare hash on login. Found answer in bcrypt docs and class notes.
- Decision I made and why: Used school_id as login instead of email, because library uses school_id. Cost is users must remember school_id.
- Changes to my design set: Added password_hash to PLAYER, none to ERD structure.
- What I would explain to a classmate: Never save password as plain text, always hash it.

## M2 · The question bank
- Dates worked: Nov 10 to Nov 14, 2026 · Time spent: 10 hours
- Goal: Let hosts create and manage question sets.
- What I built: question-sets table, POST, GET, GET by id, PATCH, DELETE /question-sets, owner check.
- Evidence: PR feature/question-sets · commits for question sets CRUD
- Problem I hit: Any host could edit another host question set.
- How I solved it: Added owner check, return 403 if not owner. Found answer by testing with two demo hosts.
- Decision I made and why: Only owner can edit or delete, to protect host content. Cost is admin cannot edit.
- Changes to my design set: Added question_sets and questions tables to data dictionary.
- What I would explain to a classmate: Always check owner before PATCH or DELETE.

## M3 · Gameplay
- Dates worked: Nov 17 to Nov 21, 2026 · Time spent: 12 hours
- Goal: Build the night shift gameplay data.
- What I built: GAME_SESSION, NIGHT, CAMERA_EVENT_LOG, SCORE tables, completed logic.
- Evidence: PR feature/gameplay · commits for game session and night logic
- Problem I hit: Completed was only true when survived, jumpscare was counted as failed.
- How I solved it: Changed rule to completed is true if survived 00:00 to 06:00 OR jumpscare by DAEMON. Tested both outcomes.
- Decision I made and why: Both end the night and count as completed, because both are a finished game. Cost is score logic must handle both.
- Changes to my design set: Updated completed definition in README and ERD.
- What I would explain to a classmate: Completed means the game ended, not just that you won.

## M4 · Automated tests and server preparation
- Dates worked: Nov 24 to Nov 28, 2026 · Time spent: 9 hours
- Goal: Make the API pass automatic checks and tests.
- What I built: Jest unit and HTTP tests, npm run check, constraint-map, health check.
- Evidence: PR feature/tests · commits for tests and check script
- Problem I hit: Tests failed because database was not reset between tests.
- How I solved it: Added beforeEach to clean tables and used test database. Found answer in Jest docs.
- Decision I made and why: Used Jest because it is required by CS 313 and works with Express. Cost is tests are slower.
- Changes to my design set: None to ERD, added test notes to technical spec.
- What I would explain to a classmate: Run npm run check before every push, it is the same check GitHub runs.

## M5 · API documentation and deployment
- Dates worked: Dec 1 to Dec 3, 2026 · Time spent: 7 hours
- Goal: Deploy live API and write docs.
- What I built: Render web service and PostgreSQL, Live API https://g1-nightshift-backend-jedriane-golpeo.onrender.com/api/v1, README, api-reference, data-dictionary.
- Evidence: PR feature/docs · commits for README and Render deploy
- Problem I hit: Render slept and first request timed out, and docs had placeholders.
- How I solved it: Added loading note for cold start and filled all docs with real values. Found answer in Render docs.
- Decision I made and why: Used Render free plan because library and school use it. Cost is slow first load.
- Changes to my design set: Added Live API to README and architecture diagram.
- What I would explain to a classmate: Docs must have no placeholders, checker looks for them.

## M6 · The SE1 portfolio and the release
- Dates worked: Dec 4 to Dec 5, 2026 · Time spent: 6 hours
- Goal: Finish portfolio docs and diagrams and release to main.
- What I built: technical-spec, user-guide, se2-handoff, development-journey, 6 diagrams in docs/diagrams.
- Evidence: PR feature/auth to main · commits for portfolio docs
- Problem I hit: Checker failed on 5 docs and 6 diagrams missing.
- How I solved it: Filled data-dictionary, api-reference, fixed placeholders, and created diagrams. Ran npm run check until green.
- Decision I made and why: Kept docs simple and real, not copied template, so checker and teacher can read them.
- Changes to my design set: Final ERD and data dictionary match migrations.
- What I would explain to a classmate: Portfolio is not extra, it is proof you built it.

## M7 · The Test Report
- Dates worked: Dec 5, 2026 · Time spent: 3 hours
- Goal: Prove the API works with tests and Postman.
- What I built: Jest tests 50+ passed, Postman run for health, game-info, results, question sets.
- Evidence: npm run check output, Postman collection in .postman folder
- Problem I hit: 5 failed at first, all in docs and diagrams.
- How I solved it: Fixed README Live API, filled docs, added diagrams, re-ran check.
- Decision I made and why: Fixed docs before merging, so main stays green.
- Changes to my design set: None.
- What I would explain to a classmate: If check is green locally, it will be green on GitHub too.

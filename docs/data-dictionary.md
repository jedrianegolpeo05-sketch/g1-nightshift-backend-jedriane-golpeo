# Data dictionary

Generated from the database by `npm run docs:dictionary` on 2026-12-13, then described by hand.

### `answers`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | integer | no | auto number | PK | Unique ID of the answer record |
| `session_id` | integer | no |  | FK REFERENCES game_sessions(id) ON DELETE CASCADE | Game session where the answer was submitted |
| `player_id` | integer | no |  | FK REFERENCES game_players(id) ON DELETE CASCADE | Player who submitted the answer |
| `question_id` | integer | no |  | FK REFERENCES questions(id) ON DELETE CASCADE | Question that was answered |
| `choice_id` | integer | no |  |  | ID of the choice selected by the player |
| `selected_text` | character varying(255) | yes |  |  | Text of the answer selected by the player |
| `is_correct` | boolean | no | `false` |  | Whether the answer was correct |
| `points_awarded` | integer | no | `0` |  | Points given for this answer |
| `elapsed_ms` | integer | no | `0` |  | Time taken to answer in milliseconds |
| `created_at` | timestamp with time zone | no | `now()` |  | When the answer was created |
| `updated_at` | timestamp with time zone | no | `now()` |  | When the answer was last updated |

### `game_players`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | integer | no | auto number | PK | Unique ID of the player in the session |
| `session_id` | integer | no |  |  | Game session the player joined |
| `user_id` | character varying(255) | yes |  |  | User account of the player, if logged in |
| `display_name` | character varying(255) | no |  |  | Name shown in the game lobby and leaderboard |
| `avatar` | character varying(255) | yes |  |  | Avatar image or identifier of the player |
| `joined_at` | timestamp with time zone | no | `now()` |  | When the player joined the session |
| `created_at` | timestamp with time zone | no | `now()` |  | When the player record was created |
| `updated_at` | timestamp with time zone | no | `now()` |  | When the player record was last updated |
| `score` | integer | no | `0` |  | Total score of the player in this session |

### `game_sessions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | integer | no | auto number | PK | Unique ID of the game session |
| `set_id` | integer | no |  |  | Question set used in this session |
| `host_id` | character varying(255) | no |  |  | User who hosts the session |
| `join_pin` | character varying(6) | no |  | UNIQUE (game_sessions_join_pin_key) | 6-digit code players use to join |
| `status` | USER-DEFINED | no | `'LOBBY'` |  | Current status of the session, e.g. LOBBY, PLAYING, FINISHED |
| `max_players` | integer | no | `10` |  | Maximum number of players allowed |
| `started_at` | timestamp with time zone | yes |  |  | When the game started |
| `ended_at` | timestamp with time zone | yes |  |  | When the game ended |
| `created_at` | timestamp with time zone | no | `now()` |  | When the session was created |
| `updated_at` | timestamp with time zone | no | `now()` |  | When the session was last updated |
| `question_started_at` | timestamp with time zone | yes |  |  | When the current question started |
| `current_position` | integer | no | `1` |  | Index of the current question |

### `question_sets`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | integer | no | auto number | PK | Unique ID of the question set |
| `title` | character varying(255) | no |  |  | Title of the question set |
| `description` | text | yes |  |  | Description of the question set |
| `category` | character varying(255) | no |  |  | Category or subject of the set |
| `difficulty_level` | USER-DEFINED | no |  |  | Difficulty level of the set |
| `total_items` | integer | yes | `10` |  | Total number of questions in the set |
| `time_limit_minutes` | integer | yes | `15` |  | Time limit per game in minutes |
| `is_active` | boolean | yes | `true` |  | Whether the set is available to play |
| `created_by` | integer | yes |  |  | User who created the set |
| `school_id` | integer | yes |  |  | School that owns the set |
| `created_at` | timestamp with time zone | no | `CURRENT_TIMESTAMP` |  | When the set was created |
| `updated_at` | timestamp with time zone | no | `CURRENT_TIMESTAMP` |  | When the set was last updated |

### `questions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | integer | no | auto number | PK | Unique ID of the question |
| `question_set_id` | integer | no |  |  | Question set this question belongs to |
| `question_text` | text | no |  |  | The question text shown to players |
| `question_type` | character varying(255) | yes | `'MULTIPLE_CHOICE'` |  | Type of question, default MULTIPLE_CHOICE |
| `options` | json | yes |  |  | JSON list of answer options |
| `correct_answer` | character varying(255) | no |  |  | Correct answer for the question |
| `points` | integer | yes | `1` |  | Points awarded for a correct answer |
| `order_index` | integer | yes | `0` |  | Order of the question inside the set |
| `created_at` | timestamp with time zone | no |  |  | When the question was created |
| `updated_at` | timestamp with time zone | no |  |  | When the question was last updated |

### `seat`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | integer | no | auto number | PK | Unique ID of the seat record |
| `game` | character varying(255) | no |  | UNIQUE (unique_game_user) | Game identifier the seat belongs to |
| `user_id` | integer | no |  | FK REFERENCES users(user_id); UNIQUE (unique_game_user) | User who occupies the seat |
| `created_at` | timestamp with time zone | no | `now()` |  | When the seat was created |
| `updated_at` | timestamp with time zone | no | `now()` |  | When the seat was last updated |

### `users`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `user_id` | integer | no | auto number | PK | Unique ID of the user |
| `school_id` | character varying(20) | no |  | UNIQUE (users_school_id_key) | School ID used as unique student identifier |
| `full_name` | character varying(100) | no |  |  | Full name of the user |
| `email` | character varying(255) | no |  | UNIQUE (users_email_key) | Email address used for login |
| `role` | character varying(20) | no | `'PLAYER'` |  | Role of the user, e.g. PLAYER, HOST, ADMIN |
| `created_at` | timestamp with time zone | no | `now()` |  | When the user account was created |
| `password_hash` | character varying(60) | yes |  |  | Hashed password for login |



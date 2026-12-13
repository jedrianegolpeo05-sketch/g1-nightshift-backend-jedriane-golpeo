# Data dictionary

Generated from the database by `npm run docs:dictionary` on 2026-12-13, then described by hand.

### `answers`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | integer | no | auto number | PK | [Your description] |
| `session_id` | integer | no |  | FK REFERENCES game_sessions(id) ON DELETE CASCADE | [Your description] |
| `player_id` | integer | no |  | FK REFERENCES game_players(id) ON DELETE CASCADE | [Your description] |
| `question_id` | integer | no |  | FK REFERENCES questions(id) ON DELETE CASCADE | [Your description] |
| `choice_id` | integer | no |  |  | [Your description] |
| `selected_text` | character varying(255) | yes |  |  | [Your description] |
| `is_correct` | boolean | no | `false` |  | [Your description] |
| `points_awarded` | integer | no | `0` |  | [Your description] |
| `elapsed_ms` | integer | no | `0` |  | [Your description] |
| `created_at` | timestamp with time zone | no | `now()` |  | [Your description] |
| `updated_at` | timestamp with time zone | no | `now()` |  | [Your description] |

### `game_players`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | integer | no | auto number | PK | [Your description] |
| `session_id` | integer | no |  |  | [Your description] |
| `user_id` | character varying(255) | yes |  |  | [Your description] |
| `display_name` | character varying(255) | no |  |  | [Your description] |
| `avatar` | character varying(255) | yes |  |  | [Your description] |
| `joined_at` | timestamp with time zone | no | `now()` |  | [Your description] |
| `created_at` | timestamp with time zone | no | `now()` |  | [Your description] |
| `updated_at` | timestamp with time zone | no | `now()` |  | [Your description] |
| `score` | integer | no | `0` |  | [Your description] |

### `game_sessions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | integer | no | auto number | PK | [Your description] |
| `set_id` | integer | no |  |  | [Your description] |
| `host_id` | character varying(255) | no |  |  | [Your description] |
| `join_pin` | character varying(6) | no |  | UNIQUE (game_sessions_join_pin_key) | [Your description] |
| `status` | USER-DEFINED | no | `'LOBBY'` |  | [Your description] |
| `max_players` | integer | no | `10` |  | [Your description] |
| `started_at` | timestamp with time zone | yes |  |  | [Your description] |
| `ended_at` | timestamp with time zone | yes |  |  | [Your description] |
| `created_at` | timestamp with time zone | no | `now()` |  | [Your description] |
| `updated_at` | timestamp with time zone | no | `now()` |  | [Your description] |
| `question_started_at` | timestamp with time zone | yes |  |  | [Your description] |
| `current_position` | integer | no | `1` |  | [Your description] |

### `question_sets`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | integer | no | auto number | PK | [Your description] |
| `title` | character varying(255) | no |  |  | [Your description] |
| `description` | text | yes |  |  | [Your description] |
| `category` | character varying(255) | no |  |  | [Your description] |
| `difficulty_level` | USER-DEFINED | no |  |  | [Your description] |
| `total_items` | integer | yes | `10` |  | [Your description] |
| `time_limit_minutes` | integer | yes | `15` |  | [Your description] |
| `is_active` | boolean | yes | `true` |  | [Your description] |
| `created_by` | integer | yes |  |  | [Your description] |
| `school_id` | integer | yes |  |  | [Your description] |
| `created_at` | timestamp with time zone | no | `CURRENT_TIMESTAMP` |  | [Your description] |
| `updated_at` | timestamp with time zone | no | `CURRENT_TIMESTAMP` |  | [Your description] |

### `questions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | integer | no | auto number | PK | [Your description] |
| `question_set_id` | integer | no |  |  | [Your description] |
| `question_text` | text | no |  |  | [Your description] |
| `question_type` | character varying(255) | yes | `'MULTIPLE_CHOICE'` |  | [Your description] |
| `options` | json | yes |  |  | [Your description] |
| `correct_answer` | character varying(255) | no |  |  | [Your description] |
| `points` | integer | yes | `1` |  | [Your description] |
| `order_index` | integer | yes | `0` |  | [Your description] |
| `created_at` | timestamp with time zone | no |  |  | [Your description] |
| `updated_at` | timestamp with time zone | no |  |  | [Your description] |

### `seat`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | integer | no | auto number | PK | [Your description] |
| `game` | character varying(255) | no |  | UNIQUE (unique_game_user) | [Your description] |
| `user_id` | integer | no |  | FK REFERENCES users(user_id); UNIQUE (unique_game_user) | [Your description] |
| `created_at` | timestamp with time zone | no | `now()` |  | [Your description] |
| `updated_at` | timestamp with time zone | no | `now()` |  | [Your description] |

### `users`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `user_id` | integer | no | auto number | PK | [Your description] |
| `school_id` | character varying(20) | no |  | UNIQUE (users_school_id_key) | [Your description] |
| `full_name` | character varying(100) | no |  |  | [Your description] |
| `email` | character varying(255) | no |  | UNIQUE (users_email_key) | [Your description] |
| `role` | character varying(20) | no | `'PLAYER'` |  | [Your description] |
| `created_at` | timestamp with time zone | no | `now()` |  | [Your description] |
| `password_hash` | character varying(60) | yes |  |  | [Your description] |


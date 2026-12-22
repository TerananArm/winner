# Database & Authentication Architecture

## Supabase Tables (9 Tables)

All tables have Row Level Security (RLS) enabled with policies allowing client access via the anon key (`js/supabase-config.js`):

1. `users`: `id, username, password, name, role ('admin'|'teacher'|'student'), ref_id, email, created_at`
2. `rooms`: `id, room_id, room_name, room_type, capacity, created_at`
3. `student_groups`: `id, group_id, group_name, student_count, advisor, created_at`
4. `teachers`: `id, teacher_id, teacher_name, role, max_hours, unavailable_time, created_at`
5. `subjects`: `id, subject_id, subject_name, theory, practice, credit, created_at` (includes `HOMEROOM`)
6. `schedules`: `id, subject_id, teacher_id, room_id, group_id, day, period_start, period_end, semester, academic_year, created_at`
7. `teaching_loads`: `id, teacher_id, subject_id, hours_per_week, semester, academic_year, created_at`
8. `registrations`: `id, subject_id, group_id, group_id_2, subject_type, semester, academic_year, created_at`
9. `students`: `id, student_code, name, group_id, department, level, special_condition, created_at`

> **Note**: When exporting schema from Supabase Schema Visualizer, Supabase prepends `-- WARNING: This schema is for context only and is not meant to be run.` — that is a standard visualizer export comment, not a missing-table error.

## Unified Login Flow (`AUTH.login` in `js/main.js`)

1. Check Supabase `users` table (`ilike('username', u)`).
2. If `u === 'admin'`, verify against `localStorage.getItem('edusched_admin_pwd')` or default admin password.
3. Query Supabase `teachers` (`teacher_id` or `teacher_name`). Offline fallback runs **only** `if (!client)`.
4. Query Supabase `students` (`student_code` or `group_id`) and `student_groups` (`group_id`). Offline fallback runs **only** `if (!client)`.
5. Check `localStorage` `edusched_registered_users` as offline backup.
6. Store session in `localStorage` (`edusched_user`) and redirect: `admin` → `index.html`, `teacher`/`student` → `schedule.html`.

## Registration Flow (`AUTH.register` in `js/main.js`)

- Supports `student` (selects `group_id` dynamically loaded from `student_groups`) and `teacher`.
- Rejects reserved username `admin` and passwords `< 4` chars.
- Inserts into Supabase `users` table (if present) and creates/syncs profile into `teachers` or `students`.
- Persists credentials in `localStorage` (`edusched_pwd_<id>` & `edusched_registered_users`) and auto-logs in via `AUTH.login`.

## Password Change Sync (`AUTH.handleChangePasswordSubmit` in `js/main.js`)

- Updates `password` in Supabase `users` table (`ilike('username', u.username || u.id)`) AND updates `localStorage`.

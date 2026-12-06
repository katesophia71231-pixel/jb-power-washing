
DROP TABLE IF EXISTS public.audit_logs;
DROP TABLE IF EXISTS public.user_sessions;

ALTER TABLE public.users
  DROP COLUMN IF EXISTS failed_login_attempts,
  DROP COLUMN IF EXISTS locked_until,
  DROP COLUMN IF EXISTS last_login_at,
  DROP COLUMN IF EXISTS password_changed_at,
  DROP COLUMN IF EXISTS session_version;

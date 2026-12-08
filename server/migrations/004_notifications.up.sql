CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL CHECK (LENGTH(BTRIM(title)) > 0),
  message TEXT NOT NULL CHECK (LENGTH(BTRIM(message)) > 0),
  category VARCHAR(60) NOT NULL DEFAULT 'General',
  type VARCHAR(20) NOT NULL DEFAULT 'info'
    CHECK (type IN ('info', 'success', 'warning', 'error')),
  priority VARCHAR(20) NOT NULL DEFAULT 'normal'
    CHECK (priority IN ('low', 'normal', 'high')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK ((is_read AND read_at IS NOT NULL) OR (NOT is_read AND read_at IS NULL))
);

CREATE INDEX notifications_user_created_idx
  ON public.notifications (user_id, created_at DESC, id DESC);

CREATE INDEX notifications_user_unread_idx
  ON public.notifications (user_id, created_at DESC)
  WHERE NOT is_read AND archived_at IS NULL AND deleted_at IS NULL;

CREATE INDEX notifications_user_trash_idx
  ON public.notifications (user_id, deleted_at DESC)
  WHERE deleted_at IS NOT NULL;

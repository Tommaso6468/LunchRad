-- Switches an admin can flip. One row per known key; a missing row means the
-- default (off). Only the keys listed in the CHECK can exist.
CREATE TABLE app_setting (
  key         TEXT PRIMARY KEY CHECK (key IN ('announce_rooms')),
  value       TEXT NOT NULL,
  updated_at  INTEGER NOT NULL,
  updated_by  TEXT NOT NULL
);

-- 00008_notifications.sql
-- notifications_log: append-only log of every push/email sent.
-- Source: design/2026-05-03_data_model.md.

CREATE TABLE notifications_log (
  id                uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id           uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event             notification_event NOT NULL,
  context_id        uuid,
  channel           text NOT NULL CHECK (channel IN ('push','email','both')),
  sent_at           timestamptz NOT NULL DEFAULT now(),
  delivery_status   text NOT NULL DEFAULT 'sent'
                    CHECK (delivery_status IN ('sent','delivered','failed','skipped')),
  error_message     text
);

CREATE INDEX idx_notifications_user_event_sent ON notifications_log(user_id, event, sent_at);
CREATE INDEX idx_notifications_event_sent ON notifications_log(event, sent_at);

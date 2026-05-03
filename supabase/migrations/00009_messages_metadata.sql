-- 00009_messages_metadata.sql
-- Stream message metadata mirror. We do NOT store message content — Stream Chat owns it.
-- Source: design/2026-05-03_data_model.md.

CREATE TABLE messages (
  id                  uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  stream_message_id   text UNIQUE NOT NULL,
  stream_channel_id   text NOT NULL,
  sender_user_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  context_kind        text NOT NULL CHECK (context_kind IN ('group','pair')),
  context_id          uuid NOT NULL,
  created_at          timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_messages_sender_created ON messages(sender_user_id, created_at);
CREATE INDEX idx_messages_channel_created ON messages(stream_channel_id, created_at);
CREATE INDEX idx_messages_context ON messages(context_kind, context_id);

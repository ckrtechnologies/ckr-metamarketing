-- Migration 002: Device Tokens for Firebase Cloud Messaging (FCM)
-- Run manually in Supabase SQL Editor

CREATE TABLE IF NOT EXISTS public.device_tokens (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id     UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  fcm_token  TEXT NOT NULL,
  platform   TEXT DEFAULT 'android',
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, fcm_token)
);

CREATE INDEX IF NOT EXISTS idx_device_tokens_org ON public.device_tokens(org_id);

GRANT ALL PRIVILEGES ON TABLE public.device_tokens TO service_role;

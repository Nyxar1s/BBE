-- =====================================================================
-- Migration 003: client contact number and privacy consent
-- Run once in Supabase → SQL Editor. Safe to re-run.
--
-- phone        the client's mobile or landline, as they typed it
-- consented_at when the client agreed to the Terms and Conditions and
--              acknowledged the Data Privacy Notice (RA 10173)
-- Both stay nullable so bookings made before this migration remain valid.
-- =====================================================================

alter table public.bookings
    add column if not exists phone text;

alter table public.bookings
    drop constraint if exists bookings_phone_format;
alter table public.bookings
    add constraint bookings_phone_format
    check (phone is null or phone ~ '^\+?\(?[0-9][0-9 ()-]{6,19}$');

alter table public.bookings
    add column if not exists consented_at timestamptz;

-- Make the API pick up the new columns immediately.
notify pgrst, 'reload schema';

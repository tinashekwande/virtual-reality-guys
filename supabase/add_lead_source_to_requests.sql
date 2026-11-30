-- ============================================================
-- Lead source tracking on website enquiries
-- lead_source: short label (Google Ads, Google (organic), Facebook/Instagram, Direct, ...)
-- attribution: raw data captured in the visitor's browser (gclid, utm_*, referrer, landing page)
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

alter table form_requests add column if not exists lead_source text;
alter table form_requests add column if not exists attribution jsonb;

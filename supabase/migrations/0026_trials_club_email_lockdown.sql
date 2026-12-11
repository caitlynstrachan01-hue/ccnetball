-- ============================================================================
-- Trials — lock down club_email column
-- ----------------------------------------------------------------------------
-- The "trials readable" RLS policy intentionally allows anyone to SELECT a
-- trial row so the public registration page at /trials/<slug> can render
-- without authentication. That policy was writing with `using (true)`, which
-- also exposes the `club_email` column to any caller holding the public
-- anon key — a scraper could pull every club's contact email in bulk.
--
-- Fix: remove SELECT on the `club_email` column from the `anon` and
-- `authenticated` roles. Postgres column-level grants apply BEFORE RLS,
-- so any client-side query asking for that column is rejected regardless
-- of the row filter.
--
-- INSERT and UPDATE grants are unaffected — the admin "edit trial" page
-- can still save the email from the authenticated client, and the public
-- registration endpoint can still create new trials.
--
-- Reads of club_email continue to work through `createAdminClient()`
-- (service-role key), which bypasses both RLS and column grants. That's
-- the path used by the Stripe webhook (for emailed receipts) and by the
-- owner's trial-edit page (after verifying `owner_user_id = auth.uid()`).
-- ============================================================================

revoke select (club_email) on public.trials from anon, authenticated;

-- Make the service_role's access explicit (it already has it, but spell it
-- out so future audits can see the intent).
grant select (club_email) on public.trials to service_role;

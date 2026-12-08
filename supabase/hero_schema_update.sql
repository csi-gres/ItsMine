-- =====================================================================
-- Hero section: separate mobile image
-- Run this once in the Supabase SQL editor.
-- =====================================================================

-- 1. Mobile-specific hero image column (shown below 860px wide).
--    hero_image_url stays the laptop / desktop image.
ALTER TABLE public.hero_section
  ADD COLUMN IF NOT EXISTS hero_image_mobile_url text NULL;

COMMENT ON COLUMN public.hero_section.hero_image_url
  IS 'Hero background image for laptop / desktop screens (wide, landscape).';
COMMENT ON COLUMN public.hero_section.hero_image_mobile_url
  IS 'Hero background image for mobile screens below 860px (tall, portrait). Falls back to hero_image_url when empty.';

-- 2. Set the mobile image on the active hero row (replace the URL, run it once).
--    The site always reads the most recently updated row where type = 'hero'.
-- UPDATE public.hero_section
--    SET hero_image_mobile_url = 'https://YOUR-PORTRAIT-IMAGE-URL',
--        updated_at = now()
--  WHERE id = (
--    SELECT id FROM public.hero_section
--     WHERE type = 'hero'
--     ORDER BY updated_at DESC
--     LIMIT 1
--  );

-- 3. Make the API pick up the new column immediately. Without this, Supabase may keep serving
--    its old schema cache and the site silently ignores hero_image_mobile_url.
NOTIFY pgrst, 'reload schema';

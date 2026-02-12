-- ============================================
-- COMPLETE FIX FOR INVESTOR CREATION ISSUES
-- Run this in Supabase SQL Editor
-- ============================================

-- Step 1: Add the must_change_password column to profiles table
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN DEFAULT FALSE;

-- Step 2: Set default value for existing profiles
UPDATE profiles 
SET must_change_password = FALSE 
WHERE must_change_password IS NULL;

-- Step 3: Find and display orphaned auth users (users without profiles)
SELECT 
  u.id,
  u.email,
  u.created_at,
  'Orphaned - No Profile' as status
FROM auth.users u
LEFT JOIN profiles p ON u.id = p.id
WHERE p.id IS NULL
ORDER BY u.created_at DESC;

-- Step 4: Delete orphaned auth users
-- UNCOMMENT THE LINES BELOW AFTER REVIEWING THE RESULTS FROM STEP 3
-- DELETE FROM auth.users
-- WHERE id IN (
--   SELECT u.id
--   FROM auth.users u
--   LEFT JOIN profiles p ON u.id = p.id
--   WHERE p.id IS NULL
-- );

-- Step 5: Verify the fix
SELECT 
  'Total auth users' as metric,
  COUNT(*) as count
FROM auth.users
UNION ALL
SELECT 
  'Total profiles' as metric,
  COUNT(*) as count
FROM profiles
UNION ALL
SELECT 
  'Profiles with must_change_password column' as metric,
  COUNT(*) as count
FROM profiles
WHERE must_change_password IS NOT NULL;

-- ============================================
-- After running this SQL:
-- 1. Check the orphaned users list
-- 2. If you see users that shouldn't exist, uncomment Step 4 and run again
-- 3. Verify Step 5 shows matching counts
-- 4. Try creating the investor again in the UI
-- ============================================

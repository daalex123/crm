-- Comprehensive fix for users table sync issues
-- This script handles all potential conflicts and ensures proper user synchronization

-- 1. Check current state
SELECT 
  'Initial state check' as info,
  (SELECT COUNT(*) FROM auth.users) as auth_users_count,
  (SELECT COUNT(*) FROM public.users) as public_users_count,
  (SELECT COUNT(*) FROM public.users WHERE auth_user_id IS NULL) as users_without_auth_user_id;

-- 2. Check for any duplicate auth_user_id values
SELECT 
  'Duplicate auth_user_id values' as info,
  auth_user_id,
  COUNT(*) as count,
  STRING_AGG(id::text, ', ') as conflicting_user_ids
FROM public.users 
WHERE auth_user_id IS NOT NULL
GROUP BY auth_user_id
HAVING COUNT(*) > 1;

-- 3. Check for users in auth.users that don't exist in public.users
SELECT 
  'Missing users in public.users' as info,
  au.id,
  au.email,
  au.created_at
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
WHERE pu.id IS NULL;

-- 4. Fix users with null auth_user_id (set to their own id if not conflicting)
UPDATE public.users 
SET auth_user_id = id 
WHERE auth_user_id IS NULL 
AND id IS NOT NULL
AND NOT EXISTS (
  SELECT 1 FROM public.users u2 
  WHERE u2.auth_user_id = public.users.id 
  AND u2.id != public.users.id
);

-- 5. Handle duplicate auth_user_id conflicts by keeping the oldest record
WITH duplicates AS (
  SELECT 
    auth_user_id,
    MIN(created_at) as oldest_created_at
  FROM public.users 
  WHERE auth_user_id IS NOT NULL
  GROUP BY auth_user_id
  HAVING COUNT(*) > 1
)
DELETE FROM public.users 
WHERE auth_user_id IN (SELECT auth_user_id FROM duplicates)
AND created_at > (SELECT oldest_created_at FROM duplicates d WHERE d.auth_user_id = public.users.auth_user_id);

-- 6. Now sync all users from auth.users to public.users with proper conflict handling
INSERT INTO public.users (id, auth_user_id, email, full_name, avatar_url, created_at, updated_at, last_sign_in_at, is_active)
SELECT 
    au.id,
    au.id as auth_user_id,
    au.email,
    COALESCE(au.raw_user_meta_data->>'full_name', au.email) as full_name,
    au.raw_user_meta_data->>'avatar_url' as avatar_url,
    au.created_at,
    au.updated_at,
    au.last_sign_in_at,
    true as is_active
FROM auth.users au
ON CONFLICT (auth_user_id) DO UPDATE SET
    id = EXCLUDED.id,
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, public.users.full_name),
    avatar_url = EXCLUDED.avatar_url,
    updated_at = EXCLUDED.updated_at,
    last_sign_in_at = EXCLUDED.last_sign_in_at,
    is_active = EXCLUDED.is_active;

-- 7. Also handle conflicts on the id column (in case the table structure varies)
INSERT INTO public.users (id, auth_user_id, email, full_name, avatar_url, created_at, updated_at, last_sign_in_at, is_active)
SELECT 
    au.id,
    au.id as auth_user_id,
    au.email,
    COALESCE(au.raw_user_meta_data->>'full_name', au.email) as full_name,
    au.raw_user_meta_data->>'avatar_url' as avatar_url,
    au.created_at,
    au.updated_at,
    au.last_sign_in_at,
    true as is_active
FROM auth.users au
ON CONFLICT (id) DO UPDATE SET
    auth_user_id = EXCLUDED.auth_user_id,
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, public.users.full_name),
    avatar_url = EXCLUDED.avatar_url,
    updated_at = EXCLUDED.updated_at,
    last_sign_in_at = EXCLUDED.last_sign_in_at,
    is_active = EXCLUDED.is_active;

-- 8. Final verification
SELECT 
  'Final state check' as info,
  (SELECT COUNT(*) FROM auth.users) as auth_users_count,
  (SELECT COUNT(*) FROM public.users) as public_users_count,
  (SELECT COUNT(*) FROM public.users WHERE auth_user_id IS NULL) as users_without_auth_user_id,
  (SELECT COUNT(*) FROM public.users WHERE auth_user_id IS NOT NULL) as users_with_auth_user_id;

-- 9. Show all users to verify the sync
SELECT 
  'All users after sync' as info,
  id,
  auth_user_id,
  email,
  full_name,
  is_active,
  created_at
FROM public.users 
ORDER BY created_at DESC;

-- 10. Check for any remaining issues
SELECT 
  'Remaining issues check' as info,
  CASE 
    WHEN (SELECT COUNT(*) FROM public.users WHERE auth_user_id IS NULL) > 0 
    THEN 'WARNING: Some users still have null auth_user_id'
    ELSE 'OK: All users have auth_user_id'
  END as auth_user_id_status,
  CASE 
    WHEN (SELECT COUNT(*) FROM auth.users) != (SELECT COUNT(*) FROM public.users)
    THEN 'WARNING: User counts do not match between auth.users and public.users'
    ELSE 'OK: User counts match'
  END as user_count_status;

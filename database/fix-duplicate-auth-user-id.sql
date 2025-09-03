-- Fix duplicate auth_user_id constraint violation
-- This script handles the specific error: duplicate key value violates unique constraint "users_auth_user_id_key"

-- 1. First, let's check the current state of the users table
SELECT 
  'Current users table status' as info,
  COUNT(*) as total_users,
  COUNT(CASE WHEN auth_user_id IS NOT NULL THEN 1 END) as users_with_auth_user_id,
  COUNT(CASE WHEN auth_user_id IS NULL THEN 1 END) as users_without_auth_user_id
FROM public.users;

-- 2. Check for duplicate auth_user_id values
SELECT 
  'Duplicate auth_user_id check' as info,
  auth_user_id,
  COUNT(*) as count,
  STRING_AGG(id::text, ', ') as user_ids
FROM public.users 
WHERE auth_user_id IS NOT NULL
GROUP BY auth_user_id
HAVING COUNT(*) > 1;

-- 3. Check for the specific auth_user_id that's causing the error
SELECT 
  'Specific auth_user_id check' as info,
  id,
  auth_user_id,
  email,
  full_name,
  created_at
FROM public.users 
WHERE auth_user_id = '1a37cee0-ad9c-40b3-ba07-8ce67535c4a2';

-- 4. Check if this auth_user_id exists in auth.users
SELECT 
  'Auth user check' as info,
  id,
  email,
  created_at,
  raw_user_meta_data
FROM auth.users 
WHERE id = '1a37cee0-ad9c-40b3-ba07-8ce67535c4a2';

-- 5. Fix the issue by handling the conflict properly
-- Option A: If the user already exists in public.users, update it instead of inserting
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
WHERE au.id = '1a37cee0-ad9c-40b3-ba07-8ce67535c4a2'
ON CONFLICT (auth_user_id) DO UPDATE SET
    id = EXCLUDED.id,
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, public.users.full_name),
    avatar_url = EXCLUDED.avatar_url,
    updated_at = EXCLUDED.updated_at,
    last_sign_in_at = EXCLUDED.last_sign_in_at,
    is_active = EXCLUDED.is_active;

-- 6. Alternative approach: If the above doesn't work, we can also handle conflicts on the id column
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
WHERE au.id = '1a37cee0-ad9c-40b3-ba07-8ce67535c4a2'
ON CONFLICT (id) DO UPDATE SET
    auth_user_id = EXCLUDED.auth_user_id,
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, public.users.full_name),
    avatar_url = EXCLUDED.avatar_url,
    updated_at = EXCLUDED.updated_at,
    last_sign_in_at = EXCLUDED.last_sign_in_at,
    is_active = EXCLUDED.is_active;

-- 7. Verify the fix worked
SELECT 
  'Verification after fix' as info,
  id,
  auth_user_id,
  email,
  full_name,
  is_active,
  created_at
FROM public.users 
WHERE auth_user_id = '1a37cee0-ad9c-40b3-ba07-8ce67535c4a2'
   OR id = '1a37cee0-ad9c-40b3-ba07-8ce67535c4a2';

-- 8. Final status check
SELECT 
  'Final users table status' as info,
  COUNT(*) as total_users,
  COUNT(CASE WHEN auth_user_id IS NOT NULL THEN 1 END) as users_with_auth_user_id,
  COUNT(CASE WHEN auth_user_id IS NULL THEN 1 END) as users_without_auth_user_id
FROM public.users;

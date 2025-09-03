-- Final fix for the users table sync issue
-- This script handles existing users and unique constraints properly

-- 1. First, let's check what users already exist
SELECT 
  'Existing users in public.users' as info,
  COUNT(*) as count
FROM public.users;

-- 2. Check for any users with null auth_user_id
SELECT 
  'Users with null auth_user_id' as info,
  COUNT(*) as count
FROM public.users 
WHERE auth_user_id IS NULL;

-- 3. Check for duplicate auth_user_id values
SELECT 
  auth_user_id,
  COUNT(*) as count
FROM public.users 
WHERE auth_user_id IS NOT NULL
GROUP BY auth_user_id
HAVING COUNT(*) > 1;

-- 4. Fix users with null auth_user_id (only if they don't conflict)
UPDATE public.users 
SET auth_user_id = id 
WHERE auth_user_id IS NULL 
AND id IS NOT NULL
AND NOT EXISTS (
  SELECT 1 FROM public.users u2 
  WHERE u2.auth_user_id = public.users.id 
  AND u2.id != public.users.id
);

-- 5. Now sync users from auth.users, but only insert new ones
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
WHERE NOT EXISTS (
    SELECT 1 FROM public.users pu WHERE pu.id = au.id
)
AND NOT EXISTS (
    SELECT 1 FROM public.users pu WHERE pu.auth_user_id = au.id
);

-- 6. Update existing users with latest information from auth.users
UPDATE public.users 
SET 
    email = au.email,
    full_name = COALESCE(au.raw_user_meta_data->>'full_name', public.users.full_name),
    avatar_url = au.raw_user_meta_data->>'avatar_url',
    updated_at = au.updated_at,
    last_sign_in_at = au.last_sign_in_at
FROM auth.users au
WHERE public.users.id = au.id;

-- 7. Verify the final state
SELECT 
    'Final sync completed' as status,
    COUNT(*) as total_users,
    COUNT(CASE WHEN auth_user_id IS NOT NULL THEN 1 END) as users_with_auth_user_id,
    COUNT(CASE WHEN auth_user_id = id THEN 1 END) as users_with_matching_auth_user_id
FROM public.users;

-- 8. Show the final users
SELECT 
    id,
    auth_user_id,
    email,
    full_name,
    is_active,
    created_at
FROM public.users 
ORDER BY created_at DESC 
LIMIT 10;

-- 9. Check for any remaining issues
SELECT 
    'Users with mismatched auth_user_id' as issue,
    COUNT(*) as count
FROM public.users 
WHERE auth_user_id IS NOT NULL AND auth_user_id != id;

-- Ensure the current user exists in the users table
-- This is a minimal fix to get project creation working

-- 1. Check if the current user exists in public.users
-- Replace 'd489996b-ae29-4852-b947-991a04387cb3' with your actual user ID
SELECT 
  'Current user check' as info,
  CASE 
    WHEN EXISTS (SELECT 1 FROM public.users WHERE id = 'd489996b-ae29-4852-b947-991a04387cb3')
    THEN 'User exists in public.users'
    ELSE 'User does not exist in public.users'
  END as status;

-- 2. If the user doesn't exist, insert them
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
WHERE au.id = 'd489996b-ae29-4852-b947-991a04387cb3'
AND NOT EXISTS (
    SELECT 1 FROM public.users pu WHERE pu.id = au.id
)
ON CONFLICT (id) DO NOTHING;

-- 3. Verify the user now exists
SELECT 
    id,
    auth_user_id,
    email,
    full_name,
    is_active
FROM public.users 
WHERE id = 'd489996b-ae29-4852-b947-991a04387cb3';

-- 4. Check total users count
SELECT 
    'Total users in public.users' as info,
    COUNT(*) as count
FROM public.users;

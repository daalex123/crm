-- Simple fix for the users table sync issue
-- This script handles the auth_user_id constraint properly

-- 1. Check the current users table structure
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'users' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 2. If auth_user_id is required, let's fix existing records first
UPDATE public.users 
SET auth_user_id = id 
WHERE auth_user_id IS NULL AND id IS NOT NULL;

-- 3. Now sync users from auth.users with proper auth_user_id
INSERT INTO public.users (id, auth_user_id, email, full_name, avatar_url, created_at, updated_at, last_sign_in_at, is_active)
SELECT 
    au.id,
    au.id as auth_user_id,  -- Set auth_user_id to the same as id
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
ON CONFLICT (id) DO UPDATE SET
    auth_user_id = EXCLUDED.auth_user_id,
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, public.users.full_name),
    avatar_url = EXCLUDED.avatar_url,
    updated_at = EXCLUDED.updated_at,
    last_sign_in_at = EXCLUDED.last_sign_in_at;

-- 4. Verify the fix
SELECT 
    'Users sync completed' as status,
    COUNT(*) as total_users,
    COUNT(CASE WHEN auth_user_id IS NOT NULL THEN 1 END) as users_with_auth_user_id
FROM public.users;

-- 5. Show sample users
SELECT 
    id,
    auth_user_id,
    email,
    full_name,
    is_active
FROM public.users 
ORDER BY created_at DESC 
LIMIT 5;

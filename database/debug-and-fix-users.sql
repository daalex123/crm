-- Debug and fix the users table issue
-- This script will identify and fix the current user issue

-- 1. Check if the users table exists
SELECT 
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'users' AND table_schema = 'public')
    THEN '✅ users table exists'
    ELSE '❌ users table does not exist'
  END as table_status;

-- 2. Check the structure of the users table
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'users' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 3. Check all users in auth.users
SELECT 
  'Auth users count' as info,
  COUNT(*) as count
FROM auth.users;

-- 4. Check all users in public.users
SELECT 
  'Public users count' as info,
  COUNT(*) as count
FROM public.users;

-- 5. Show all auth users
SELECT 
  id,
  email,
  created_at,
  raw_user_meta_data
FROM auth.users 
ORDER BY created_at DESC;

-- 6. Show all public users
SELECT 
  id,
  auth_user_id,
  email,
  full_name,
  is_active,
  created_at
FROM public.users 
ORDER BY created_at DESC;

-- 7. Find users in auth.users but not in public.users
SELECT 
  'Missing users' as info,
  au.id,
  au.email,
  au.created_at
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
WHERE pu.id IS NULL;

-- 8. Create the users table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY,
    auth_user_id UUID UNIQUE,
    email VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    avatar_url TEXT,
    role VARCHAR(50) DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_sign_in_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true
);

-- 9. Enable RLS on users table
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- 10. Create basic RLS policies
DROP POLICY IF EXISTS "Allow authenticated users to read users" ON public.users;
CREATE POLICY "Allow authenticated users to read users" ON public.users
    FOR SELECT USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Allow authenticated users to insert users" ON public.users;
CREATE POLICY "Allow authenticated users to insert users" ON public.users
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Allow users to update their own profile" ON public.users;
CREATE POLICY "Allow users to update their own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

-- 11. Sync ALL users from auth.users to public.users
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
    last_sign_in_at = EXCLUDED.last_sign_in_at;

-- 12. Verify the sync worked
SELECT 
  'Final verification' as info,
  COUNT(*) as total_users_in_public_users,
  COUNT(CASE WHEN auth_user_id IS NOT NULL THEN 1 END) as users_with_auth_user_id
FROM public.users;

-- 13. Show the final users
SELECT 
  id,
  auth_user_id,
  email,
  full_name,
  is_active,
  created_at
FROM public.users 
ORDER BY created_at DESC;

-- Check if the public.users table exists and has data
-- This script helps diagnose the foreign key constraint issue

-- 1. Check if the users table exists
SELECT 
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'users' AND table_schema = 'public')
    THEN '✅ users table exists'
    ELSE '❌ users table does not exist'
  END as table_status;

-- 2. If table exists, check the structure
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'users' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 3. Check if there are any users in the table
SELECT 
  COUNT(*) as total_users,
  COUNT(CASE WHEN is_active = true THEN 1 END) as active_users
FROM public.users;

-- 4. Show sample users (if any exist)
SELECT 
  id,
  email,
  full_name,
  is_active,
  created_at
FROM public.users 
ORDER BY created_at DESC 
LIMIT 5;

-- 5. Check if there are users in auth.users but not in public.users
SELECT 
  COUNT(*) as auth_users_count
FROM auth.users;

-- 6. Check for orphaned auth users (users in auth.users but not in public.users)
SELECT 
  au.id,
  au.email,
  au.created_at
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
WHERE pu.id IS NULL
LIMIT 5;

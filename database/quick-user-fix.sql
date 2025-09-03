-- Quick fix to ensure the current user exists in the users table
-- This will allow project creation to work immediately

-- 1. Check if the users table exists
SELECT 
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'users' AND table_schema = 'public')
    THEN '✅ users table exists'
    ELSE '❌ users table does not exist'
  END as table_status;

-- 2. Create the users table if it doesn't exist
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

-- 3. Enable RLS on users table
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- 4. Create basic RLS policies
DROP POLICY IF EXISTS "Allow authenticated users to read users" ON public.users;
CREATE POLICY "Allow authenticated users to read users" ON public.users
    FOR SELECT USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Allow authenticated users to insert users" ON public.users;
CREATE POLICY "Allow authenticated users to insert users" ON public.users
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- 5. Insert the current user if they don't exist
INSERT INTO public.users (id, auth_user_id, email, full_name, created_at, updated_at, is_active)
SELECT 
    au.id,
    au.id as auth_user_id,
    au.email,
    COALESCE(au.raw_user_meta_data->>'full_name', au.email) as full_name,
    au.created_at,
    au.updated_at,
    true as is_active
FROM auth.users au
WHERE au.id = 'd489996b-ae29-4852-b947-991a04387cb3'
ON CONFLICT (id) DO UPDATE SET
    auth_user_id = EXCLUDED.auth_user_id,
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, public.users.full_name),
    updated_at = EXCLUDED.updated_at;

-- 6. Verify the user exists
SELECT 
    'User verification' as info,
    id,
    auth_user_id,
    email,
    full_name,
    is_active
FROM public.users 
WHERE id = 'd489996b-ae29-4852-b947-991a04387cb3';

-- 7. Show total users count
SELECT 
    'Total users' as info,
    COUNT(*) as count
FROM public.users;

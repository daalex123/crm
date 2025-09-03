-- Fix the users table sync issue
-- This script addresses the auth_user_id constraint error

-- 1. First, let's check the current structure of the users table
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'users' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 2. Check if there's an auth_user_id column and its constraints
SELECT 
  tc.constraint_name,
  tc.constraint_type,
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
  AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
  AND ccu.table_schema = tc.table_schema
WHERE tc.table_name = 'users' 
AND tc.table_schema = 'public';

-- 3. If the users table has an auth_user_id column, we need to fix the sync
-- Let's create a corrected sync function
CREATE OR REPLACE FUNCTION sync_auth_users_to_public_fixed()
RETURNS TRIGGER AS $$
BEGIN
    -- Insert new user into public.users with proper auth_user_id
    INSERT INTO public.users (id, auth_user_id, email, full_name, avatar_url, created_at, updated_at, last_sign_in_at, is_active)
    VALUES (
        NEW.id,
        NEW.id,  -- Set auth_user_id to the same as id
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
        NEW.raw_user_meta_data->>'avatar_url',
        NEW.created_at,
        NEW.updated_at,
        NEW.last_sign_in_at,
        true
    )
    ON CONFLICT (id) DO UPDATE SET
        auth_user_id = NEW.id,
        email = EXCLUDED.email,
        full_name = COALESCE(EXCLUDED.full_name, public.users.full_name),
        avatar_url = EXCLUDED.avatar_url,
        updated_at = EXCLUDED.updated_at,
        last_sign_in_at = EXCLUDED.last_sign_in_at;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Drop the old trigger and create a new one
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT OR UPDATE ON auth.users
    FOR EACH ROW EXECUTE FUNCTION sync_auth_users_to_public_fixed();

-- 5. Fix existing users by setting auth_user_id
UPDATE public.users 
SET auth_user_id = id 
WHERE auth_user_id IS NULL;

-- 6. Sync existing users from auth.users to public.users with proper auth_user_id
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
ON CONFLICT (id) DO UPDATE SET
    auth_user_id = EXCLUDED.auth_user_id,
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, public.users.full_name),
    avatar_url = EXCLUDED.avatar_url,
    updated_at = EXCLUDED.updated_at,
    last_sign_in_at = EXCLUDED.last_sign_in_at;

-- 7. Verify the fix worked
SELECT 
    'Sync completed' as status,
    COUNT(*) as total_users_in_public_users,
    COUNT(CASE WHEN auth_user_id IS NOT NULL THEN 1 END) as users_with_auth_user_id
FROM public.users;

-- 8. Show the synced users
SELECT 
    id,
    auth_user_id,
    email,
    full_name,
    is_active,
    created_at
FROM public.users 
ORDER BY created_at DESC;

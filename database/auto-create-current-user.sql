-- Auto-create the current user in the users table
-- This script will ensure the current user exists for project creation

-- 1. Create the users table if it doesn't exist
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

-- 2. Enable RLS on users table
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- 3. Create basic RLS policies
DROP POLICY IF EXISTS "Allow authenticated users to read users" ON public.users;
CREATE POLICY "Allow authenticated users to read users" ON public.users
    FOR SELECT USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Allow authenticated users to insert users" ON public.users;
CREATE POLICY "Allow authenticated users to insert users" ON public.users
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Allow users to update their own profile" ON public.users;
CREATE POLICY "Allow users to update their own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

-- 4. Create a function to auto-create users
CREATE OR REPLACE FUNCTION auto_create_user()
RETURNS TRIGGER AS $$
BEGIN
    -- Insert the user into public.users if they don't exist
    INSERT INTO public.users (id, auth_user_id, email, full_name, avatar_url, created_at, updated_at, last_sign_in_at, is_active)
    VALUES (
        NEW.id,
        NEW.id,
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
        email = NEW.email,
        full_name = COALESCE(NEW.raw_user_meta_data->>'full_name', public.users.full_name),
        avatar_url = NEW.raw_user_meta_data->>'avatar_url',
        updated_at = NEW.updated_at,
        last_sign_in_at = NEW.last_sign_in_at;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Create trigger to auto-create users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT OR UPDATE ON auth.users
    FOR EACH ROW EXECUTE FUNCTION auto_create_user();

-- 6. Sync existing users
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

-- 7. Verify the setup
SELECT 
    'Setup completed' as status,
    COUNT(*) as total_users
FROM public.users;

-- 8. Show all users
SELECT 
    id,
    email,
    full_name,
    is_active,
    created_at
FROM public.users 
ORDER BY created_at DESC;

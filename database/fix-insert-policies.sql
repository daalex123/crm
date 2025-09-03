-- Quick Fix for INSERT Policy Issues
-- This script adds the missing INSERT, UPDATE, DELETE policies

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow authenticated insert" ON public.user_roles;
DROP POLICY IF EXISTS "Allow authenticated update" ON public.user_roles;
DROP POLICY IF EXISTS "Allow authenticated delete" ON public.user_roles;

DROP POLICY IF EXISTS "Allow authenticated insert" ON public.roles;
DROP POLICY IF EXISTS "Allow authenticated update" ON public.roles;
DROP POLICY IF EXISTS "Allow authenticated delete" ON public.roles;

DROP POLICY IF EXISTS "Allow authenticated insert" ON public.role_permissions;
DROP POLICY IF EXISTS "Allow authenticated update" ON public.role_permissions;
DROP POLICY IF EXISTS "Allow authenticated delete" ON public.role_permissions;

-- Create INSERT, UPDATE, DELETE policies for user_roles
CREATE POLICY "Allow authenticated insert" ON public.user_roles
FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Allow authenticated update" ON public.user_roles
FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Allow authenticated delete" ON public.user_roles
FOR DELETE USING (auth.uid() IS NOT NULL);

-- Create INSERT, UPDATE, DELETE policies for roles
CREATE POLICY "Allow authenticated insert" ON public.roles
FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Allow authenticated update" ON public.roles
FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Allow authenticated delete" ON public.roles
FOR DELETE USING (auth.uid() IS NOT NULL);

-- Create INSERT, UPDATE, DELETE policies for role_permissions
CREATE POLICY "Allow authenticated insert" ON public.role_permissions
FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Allow authenticated update" ON public.role_permissions
FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Allow authenticated delete" ON public.role_permissions
FOR DELETE USING (auth.uid() IS NOT NULL);

-- Success message
SELECT 'INSERT, UPDATE, DELETE policies added! Role assignment should now work.' as message;

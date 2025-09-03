-- Debug Department Creation Issues
-- Run this script to check the current state of the departments table

-- 1. Check if departments table exists and its structure
SELECT 
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns 
WHERE table_name = 'departments' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 2. Check foreign key constraints
SELECT 
    tc.table_name, 
    tc.constraint_name, 
    tc.constraint_type,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name 
FROM 
    information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
      AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
AND tc.table_name = 'departments'
ORDER BY tc.constraint_name;

-- 3. Check if users table exists and has data
SELECT COUNT(*) as user_count FROM public.users WHERE is_active = true;

-- 4. Check existing departments
SELECT COUNT(*) as department_count FROM public.departments WHERE is_active = true;

-- 5. Test a simple insert (this will be rolled back)
BEGIN;
INSERT INTO public.departments (name, description, created_by, is_active) 
VALUES ('Test Department', 'Test Description', (SELECT id FROM public.users LIMIT 1), true);
ROLLBACK;

-- 6. Check RLS policies
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'departments';

SELECT 'Debug completed - check the results above' as status;

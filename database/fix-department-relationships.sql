-- Fix Department Relationships
-- This script ensures proper foreign key relationships are established

-- 1. Drop existing foreign key constraints if they exist
ALTER TABLE public.departments DROP CONSTRAINT IF EXISTS departments_manager_id_fkey;
ALTER TABLE public.departments DROP CONSTRAINT IF EXISTS departments_parent_department_id_fkey;
ALTER TABLE public.departments DROP CONSTRAINT IF EXISTS departments_created_by_fkey;

ALTER TABLE public.user_departments DROP CONSTRAINT IF EXISTS user_departments_user_id_fkey;
ALTER TABLE public.user_departments DROP CONSTRAINT IF EXISTS user_departments_department_id_fkey;
ALTER TABLE public.user_departments DROP CONSTRAINT IF EXISTS user_departments_assigned_by_fkey;

-- 2. Recreate foreign key constraints with proper names
ALTER TABLE public.departments 
ADD CONSTRAINT departments_manager_id_fkey 
FOREIGN KEY (manager_id) REFERENCES public.users(id) ON DELETE SET NULL;

ALTER TABLE public.departments 
ADD CONSTRAINT departments_parent_department_id_fkey 
FOREIGN KEY (parent_department_id) REFERENCES public.departments(id) ON DELETE SET NULL;

ALTER TABLE public.departments 
ADD CONSTRAINT departments_created_by_fkey 
FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;

ALTER TABLE public.user_departments 
ADD CONSTRAINT user_departments_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE public.user_departments 
ADD CONSTRAINT user_departments_department_id_fkey 
FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE CASCADE;

ALTER TABLE public.user_departments 
ADD CONSTRAINT user_departments_assigned_by_fkey 
FOREIGN KEY (assigned_by) REFERENCES public.users(id) ON DELETE SET NULL;

-- 3. Verify the constraints were created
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
AND tc.table_name IN ('departments', 'user_departments')
ORDER BY tc.table_name, tc.constraint_name;

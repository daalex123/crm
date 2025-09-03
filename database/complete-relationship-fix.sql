-- Complete Relationship Fix for Department Management
-- This script fixes all foreign key relationship issues

-- 1. First, ensure the tables exist
CREATE TABLE IF NOT EXISTS public.departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  manager_id UUID,
  parent_department_id UUID,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID
);

CREATE TABLE IF NOT EXISTS public.user_departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  department_id UUID NOT NULL,
  role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('member', 'manager', 'head')),
  assigned_by UUID,
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, department_id)
);

-- 2. Drop all existing foreign key constraints
DO $$
DECLARE
    r RECORD;
BEGIN
    -- Drop foreign key constraints for departments table
    FOR r IN (SELECT conname FROM pg_constraint WHERE conrelid = 'public.departments'::regclass AND contype = 'f')
    LOOP
        EXECUTE 'ALTER TABLE public.departments DROP CONSTRAINT ' || quote_ident(r.conname);
    END LOOP;
    
    -- Drop foreign key constraints for user_departments table
    FOR r IN (SELECT conname FROM pg_constraint WHERE conrelid = 'public.user_departments'::regclass AND contype = 'f')
    LOOP
        EXECUTE 'ALTER TABLE public.user_departments DROP CONSTRAINT ' || quote_ident(r.conname);
    END LOOP;
END $$;

-- 3. Add foreign key constraints with proper names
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

-- 4. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_departments_manager_id ON public.departments(manager_id);
CREATE INDEX IF NOT EXISTS idx_departments_parent_id ON public.departments(parent_department_id);
CREATE INDEX IF NOT EXISTS idx_departments_is_active ON public.departments(is_active);
CREATE INDEX IF NOT EXISTS idx_user_departments_user_id ON public.user_departments(user_id);
CREATE INDEX IF NOT EXISTS idx_user_departments_department_id ON public.user_departments(department_id);
CREATE INDEX IF NOT EXISTS idx_user_departments_is_active ON public.user_departments(is_active);

-- 5. Enable RLS
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_departments ENABLE ROW LEVEL SECURITY;

-- 6. Create RLS policies
DO $$
BEGIN
    -- Drop existing policies
    DROP POLICY IF EXISTS "Allow authenticated users to read departments" ON public.departments;
    DROP POLICY IF EXISTS "Allow authenticated users to create departments" ON public.departments;
    DROP POLICY IF EXISTS "Allow authenticated users to update departments" ON public.departments;
    DROP POLICY IF EXISTS "Allow authenticated users to delete departments" ON public.departments;
    
    DROP POLICY IF EXISTS "Allow authenticated users to read user_departments" ON public.user_departments;
    DROP POLICY IF EXISTS "Allow authenticated users to create user_departments" ON public.user_departments;
    DROP POLICY IF EXISTS "Allow authenticated users to update user_departments" ON public.user_departments;
    DROP POLICY IF EXISTS "Allow authenticated users to delete user_departments" ON public.user_departments;
    
    -- Create new policies
    CREATE POLICY "Allow authenticated users to read departments" ON public.departments
      FOR SELECT USING (auth.uid() IS NOT NULL);
    
    CREATE POLICY "Allow authenticated users to create departments" ON public.departments
      FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
    
    CREATE POLICY "Allow authenticated users to update departments" ON public.departments
      FOR UPDATE USING (auth.uid() IS NOT NULL);
    
    CREATE POLICY "Allow authenticated users to delete departments" ON public.departments
      FOR DELETE USING (auth.uid() IS NOT NULL);
    
    CREATE POLICY "Allow authenticated users to read user_departments" ON public.user_departments
      FOR SELECT USING (auth.uid() IS NOT NULL);
    
    CREATE POLICY "Allow authenticated users to create user_departments" ON public.user_departments
      FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
    
    CREATE POLICY "Allow authenticated users to update user_departments" ON public.user_departments
      FOR UPDATE USING (auth.uid() IS NOT NULL);
    
    CREATE POLICY "Allow authenticated users to delete user_departments" ON public.user_departments
      FOR DELETE USING (auth.uid() IS NOT NULL);
END $$;

-- 7. Create triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_departments_updated_at ON public.departments;
CREATE TRIGGER update_departments_updated_at
  BEFORE UPDATE ON public.departments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_departments_updated_at ON public.user_departments;
CREATE TRIGGER update_user_departments_updated_at
  BEFORE UPDATE ON public.user_departments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 8. Insert sample departments if none exist
INSERT INTO public.departments (name, description, created_by) 
SELECT 
  v.name, 
  v.description,
  (SELECT id FROM public.users LIMIT 1)
FROM (VALUES
  ('Engineering', 'Software development and technical operations'),
  ('Sales', 'Sales and business development'),
  ('Marketing', 'Marketing and communications'),
  ('Human Resources', 'HR and employee relations'),
  ('Finance', 'Financial management and accounting')
) AS v(name, description)
WHERE NOT EXISTS (SELECT 1 FROM public.departments LIMIT 1)
AND EXISTS (SELECT 1 FROM public.users LIMIT 1);

-- 9. Verify the setup
SELECT 'Relationship fix completed successfully!' as status;

-- Show all foreign key constraints
SELECT 
    tc.table_name, 
    tc.constraint_name, 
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

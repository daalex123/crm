-- Complete Department Management Setup
-- This script sets up the entire department management system including permissions

-- 1. Create departments table
CREATE TABLE IF NOT EXISTS public.departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  manager_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  parent_department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL
);

-- 2. Create user_departments table for many-to-many relationship
CREATE TABLE IF NOT EXISTS public.user_departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  department_id UUID NOT NULL REFERENCES public.departments(id) ON DELETE CASCADE,
  role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('member', 'manager', 'head')),
  assigned_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, department_id)
);

-- 3. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_departments_manager_id ON public.departments(manager_id);
CREATE INDEX IF NOT EXISTS idx_departments_parent_id ON public.departments(parent_department_id);
CREATE INDEX IF NOT EXISTS idx_departments_is_active ON public.departments(is_active);
CREATE INDEX IF NOT EXISTS idx_user_departments_user_id ON public.user_departments(user_id);
CREATE INDEX IF NOT EXISTS idx_user_departments_department_id ON public.user_departments(department_id);
CREATE INDEX IF NOT EXISTS idx_user_departments_is_active ON public.user_departments(is_active);

-- 4. Enable RLS
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_departments ENABLE ROW LEVEL SECURITY;

-- 5. Create RLS policies for departments table
DO $$
BEGIN
    -- Drop existing policies if they exist
    DROP POLICY IF EXISTS "Allow authenticated users to read departments" ON public.departments;
    DROP POLICY IF EXISTS "Allow authenticated users to create departments" ON public.departments;
    DROP POLICY IF EXISTS "Allow authenticated users to update departments" ON public.departments;
    DROP POLICY IF EXISTS "Allow authenticated users to delete departments" ON public.departments;
    
    -- Create new policies
    CREATE POLICY "Allow authenticated users to read departments" ON public.departments
      FOR SELECT USING (auth.uid() IS NOT NULL);
    
    CREATE POLICY "Allow authenticated users to create departments" ON public.departments
      FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
    
    CREATE POLICY "Allow authenticated users to update departments" ON public.departments
      FOR UPDATE USING (auth.uid() IS NOT NULL);
    
    CREATE POLICY "Allow authenticated users to delete departments" ON public.departments
      FOR DELETE USING (auth.uid() IS NOT NULL);
END $$;

-- 6. Create RLS policies for user_departments table
DO $$
BEGIN
    -- Drop existing policies if they exist
    DROP POLICY IF EXISTS "Allow authenticated users to read user_departments" ON public.user_departments;
    DROP POLICY IF EXISTS "Allow authenticated users to create user_departments" ON public.user_departments;
    DROP POLICY IF EXISTS "Allow authenticated users to update user_departments" ON public.user_departments;
    DROP POLICY IF EXISTS "Allow authenticated users to delete user_departments" ON public.user_departments;
    
    -- Create new policies
    CREATE POLICY "Allow authenticated users to read user_departments" ON public.user_departments
      FOR SELECT USING (auth.uid() IS NOT NULL);
    
    CREATE POLICY "Allow authenticated users to create user_departments" ON public.user_departments
      FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
    
    CREATE POLICY "Allow authenticated users to update user_departments" ON public.user_departments
      FOR UPDATE USING (auth.uid() IS NOT NULL);
    
    CREATE POLICY "Allow authenticated users to delete user_departments" ON public.user_departments
      FOR DELETE USING (auth.uid() IS NOT NULL);
END $$;

-- 7. Create function to update updated_at timestamp (if not exists)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 8. Create triggers to automatically update updated_at
DROP TRIGGER IF EXISTS update_departments_updated_at ON public.departments;
CREATE TRIGGER update_departments_updated_at
  BEFORE UPDATE ON public.departments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_departments_updated_at ON public.user_departments;
CREATE TRIGGER update_user_departments_updated_at
  BEFORE UPDATE ON public.user_departments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 9. Insert department permissions
INSERT INTO public.permissions (name, resource, action, description) VALUES
-- Department Management
('departments.create', 'departments', 'create', 'Create new departments'),
('departments.read', 'departments', 'read', 'View department information'),
('departments.update', 'departments', 'update', 'Update department information'),
('departments.delete', 'departments', 'delete', 'Delete departments'),
('departments.assign_users', 'departments', 'assign_users', 'Assign users to departments')
ON CONFLICT (name) DO NOTHING;

-- 10. Assign department permissions to roles
-- Super Admin gets all department permissions
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r, public.permissions p
WHERE r.name = 'super_admin'
AND p.name IN ('departments.create', 'departments.read', 'departments.update', 'departments.delete', 'departments.assign_users')
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Admin gets all department permissions
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r, public.permissions p
WHERE r.name = 'admin'
AND p.name IN ('departments.create', 'departments.read', 'departments.update', 'departments.delete', 'departments.assign_users')
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Manager gets department read and assign_users permissions
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r, public.permissions p
WHERE r.name = 'manager'
AND p.name IN ('departments.read', 'departments.assign_users')
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Sales Rep gets department read permission
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r, public.permissions p
WHERE r.name = 'sales_rep'
AND p.name = 'departments.read'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Viewer gets department read permission
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r, public.permissions p
WHERE r.name = 'viewer'
AND p.name = 'departments.read'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- 11. Insert sample departments (only if no departments exist)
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

-- 12. Verify the setup
SELECT 'Setup completed successfully!' as status;

-- Show created permissions
SELECT 
    'Department Permissions Created:' as info,
    p.name as permission_name,
    p.description
FROM public.permissions p
WHERE p.name LIKE 'departments.%'
ORDER BY p.name;

-- Show role assignments
SELECT 
    'Role Assignments:' as info,
    r.name as role_name,
    COUNT(rp.permission_id) as department_permissions_count
FROM public.roles r
LEFT JOIN public.role_permissions rp ON r.id = rp.role_id
LEFT JOIN public.permissions p ON rp.permission_id = p.id AND p.name LIKE 'departments.%'
GROUP BY r.id, r.name
ORDER BY r.name;

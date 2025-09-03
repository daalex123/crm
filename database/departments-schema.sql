-- Create departments table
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

-- Create user_departments table for many-to-many relationship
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

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_departments_manager_id ON public.departments(manager_id);
CREATE INDEX IF NOT EXISTS idx_departments_parent_id ON public.departments(parent_department_id);
CREATE INDEX IF NOT EXISTS idx_departments_is_active ON public.departments(is_active);
CREATE INDEX IF NOT EXISTS idx_user_departments_user_id ON public.user_departments(user_id);
CREATE INDEX IF NOT EXISTS idx_user_departments_department_id ON public.user_departments(department_id);
CREATE INDEX IF NOT EXISTS idx_user_departments_is_active ON public.user_departments(is_active);

-- Enable RLS
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_departments ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for departments table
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

-- Create RLS policies for user_departments table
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

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers to automatically update updated_at
CREATE TRIGGER update_departments_updated_at
  BEFORE UPDATE ON public.departments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_departments_updated_at
  BEFORE UPDATE ON public.user_departments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample departments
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
WHERE EXISTS (SELECT 1 FROM public.users LIMIT 1)
ON CONFLICT DO NOTHING;

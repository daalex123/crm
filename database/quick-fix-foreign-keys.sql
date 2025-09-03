-- Quick Fix for Missing Foreign Key Constraints
-- This script adds the missing foreign key constraints that are causing the PGRST200 error

-- 1. Check if the constraint already exists
DO $$
BEGIN
    -- Add the missing foreign key constraint for parent_department_id
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'departments_parent_department_id_fkey'
        AND table_name = 'departments'
    ) THEN
        ALTER TABLE public.departments 
        ADD CONSTRAINT departments_parent_department_id_fkey 
        FOREIGN KEY (parent_department_id) REFERENCES public.departments(id) ON DELETE SET NULL;
        
        RAISE NOTICE 'Added departments_parent_department_id_fkey constraint';
    ELSE
        RAISE NOTICE 'departments_parent_department_id_fkey constraint already exists';
    END IF;
    
    -- Add the missing foreign key constraint for manager_id
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'departments_manager_id_fkey'
        AND table_name = 'departments'
    ) THEN
        ALTER TABLE public.departments 
        ADD CONSTRAINT departments_manager_id_fkey 
        FOREIGN KEY (manager_id) REFERENCES public.users(id) ON DELETE SET NULL;
        
        RAISE NOTICE 'Added departments_manager_id_fkey constraint';
    ELSE
        RAISE NOTICE 'departments_manager_id_fkey constraint already exists';
    END IF;
    
    -- Add the missing foreign key constraint for created_by
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'departments_created_by_fkey'
        AND table_name = 'departments'
    ) THEN
        ALTER TABLE public.departments 
        ADD CONSTRAINT departments_created_by_fkey 
        FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;
        
        RAISE NOTICE 'Added departments_created_by_fkey constraint';
    ELSE
        RAISE NOTICE 'departments_created_by_fkey constraint already exists';
    END IF;
END $$;

-- 2. Verify the constraints were created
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
AND tc.table_name = 'departments'
ORDER BY tc.constraint_name;

SELECT 'Foreign key constraints fix completed!' as status;

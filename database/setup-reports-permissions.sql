-- Setup Reports Permissions
-- This script creates the necessary permissions and assigns them to roles

-- Create reports permissions if they don't exist
INSERT INTO public.permissions (name, description, resource, action, created_at, updated_at)
VALUES 
    ('reports.read', 'Read access to reports and analytics', 'reports', 'read', NOW(), NOW()),
    ('reports.export', 'Export reports data', 'reports', 'export', NOW(), NOW())
ON CONFLICT (name) DO NOTHING;

-- Get permission IDs
DO $$
DECLARE
    reports_read_id UUID;
    reports_export_id UUID;
BEGIN
    -- Get permission IDs
    SELECT id INTO reports_read_id FROM public.permissions WHERE name = 'reports.read';
    SELECT id INTO reports_export_id FROM public.permissions WHERE name = 'reports.export';
    
    -- Assign reports.read permission to all roles
    INSERT INTO public.role_permissions (role_id, permission_id, created_at, updated_at)
    SELECT r.id, reports_read_id, NOW(), NOW()
    FROM public.roles r
    WHERE r.name IN ('super_admin', 'admin', 'manager', 'sales_rep', 'viewer')
    ON CONFLICT (role_id, permission_id) DO NOTHING;
    
    -- Assign reports.export permission to admin and manager roles only
    INSERT INTO public.role_permissions (role_id, permission_id, created_at, updated_at)
    SELECT r.id, reports_export_id, NOW(), NOW()
    FROM public.roles r
    WHERE r.name IN ('super_admin', 'admin', 'manager')
    ON CONFLICT (role_id, permission_id) DO NOTHING;
    
    RAISE NOTICE 'Reports permissions assigned to roles successfully';
END $$;

-- Grant reports.read permission to all existing users
INSERT INTO public.user_permissions (user_id, permission_id, is_active, created_at, updated_at)
SELECT 
    u.id,
    p.id,
    true,
    NOW(),
    NOW()
FROM public.users u
CROSS JOIN public.permissions p
WHERE p.name = 'reports.read'
ON CONFLICT (user_id, permission_id) DO UPDATE SET
    is_active = true,
    updated_at = NOW();

-- Grant reports.export permission to admin and manager users
INSERT INTO public.user_permissions (user_id, permission_id, is_active, created_at, updated_at)
SELECT 
    u.id,
    p.id,
    true,
    NOW(),
    NOW()
FROM public.users u
JOIN public.user_roles ur ON u.id = ur.user_id
JOIN public.roles r ON ur.role_id = r.id
CROSS JOIN public.permissions p
WHERE p.name = 'reports.export'
AND r.name IN ('super_admin', 'admin', 'manager')
ON CONFLICT (user_id, permission_id) DO UPDATE SET
    is_active = true,
    updated_at = NOW();

-- Verify the setup
SELECT 
    'Permissions created:' as status,
    COUNT(*) as count
FROM public.permissions 
WHERE name LIKE 'reports.%';

SELECT 
    'Role permissions assigned:' as status,
    COUNT(*) as count
FROM public.role_permissions rp
JOIN public.permissions p ON rp.permission_id = p.id
WHERE p.name LIKE 'reports.%';

SELECT 
    'User permissions assigned:' as status,
    COUNT(*) as count
FROM public.user_permissions up
JOIN public.permissions p ON up.permission_id = p.id
WHERE p.name LIKE 'reports.%';

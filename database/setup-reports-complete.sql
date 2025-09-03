-- Complete Reports Setup
-- This script sets up all necessary components for secure reports functionality

-- 1. First, run the RLS policies
\i reports-rls-policies.sql

-- 2. Then, set up the permissions
\i setup-reports-permissions.sql

-- 3. Verify the setup
SELECT 'Reports setup completed successfully!' as status;

-- Show current user permissions for reports
SELECT 
    u.email,
    p.name as permission,
    up.is_active,
    r.name as role
FROM public.users u
LEFT JOIN public.user_permissions up ON u.id = up.user_id
LEFT JOIN public.permissions p ON up.permission_id = p.id
LEFT JOIN public.user_roles ur ON u.id = ur.user_id
LEFT JOIN public.roles r ON ur.role_id = r.id
WHERE p.name LIKE 'reports.%'
ORDER BY u.email, p.name;

-- Quick Fix for 403 Errors on Department API
-- Run this script to immediately fix the permission issues

-- 1. Add department permissions if they don't exist
INSERT INTO public.permissions (name, resource, action, description) VALUES
('departments.create', 'departments', 'create', 'Create new departments'),
('departments.read', 'departments', 'read', 'View department information'),
('departments.update', 'departments', 'update', 'Update department information'),
('departments.delete', 'departments', 'delete', 'Delete departments'),
('departments.assign_users', 'departments', 'assign_users', 'Assign users to departments')
ON CONFLICT (name) DO NOTHING;

-- 2. Give all existing roles the departments.read permission (minimum required)
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r, public.permissions p
WHERE p.name = 'departments.read'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- 3. Give admin and super_admin roles all department permissions
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r, public.permissions p
WHERE r.name IN ('admin', 'super_admin')
AND p.name LIKE 'departments.%'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- 4. Give manager role read and assign_users permissions
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r, public.permissions p
WHERE r.name = 'manager'
AND p.name IN ('departments.read', 'departments.assign_users')
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Verify the fix
SELECT 
    'Permissions added successfully!' as status,
    COUNT(*) as total_department_permissions
FROM public.permissions 
WHERE name LIKE 'departments.%';

SELECT 
    r.name as role_name,
    COUNT(rp.permission_id) as department_permissions
FROM public.roles r
LEFT JOIN public.role_permissions rp ON r.id = rp.role_id
LEFT JOIN public.permissions p ON rp.permission_id = p.id AND p.name LIKE 'departments.%'
GROUP BY r.id, r.name
ORDER BY r.name;

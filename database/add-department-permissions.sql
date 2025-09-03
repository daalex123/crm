-- Add Department Management Permissions
-- This script adds the missing department permissions to the existing roles and permissions system

-- Insert department permissions
INSERT INTO public.permissions (name, resource, action, description) VALUES
-- Department Management
('departments.create', 'departments', 'create', 'Create new departments'),
('departments.read', 'departments', 'read', 'View department information'),
('departments.update', 'departments', 'update', 'Update department information'),
('departments.delete', 'departments', 'delete', 'Delete departments'),
('departments.assign_users', 'departments', 'assign_users', 'Assign users to departments')
ON CONFLICT (name) DO NOTHING;

-- Assign department permissions to roles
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

-- Verify the permissions were added
SELECT 
    r.name as role_name,
    p.name as permission_name,
    p.description
FROM public.roles r
JOIN public.role_permissions rp ON r.id = rp.role_id
JOIN public.permissions p ON rp.permission_id = p.id
WHERE p.name LIKE 'departments.%'
ORDER BY r.name, p.name;

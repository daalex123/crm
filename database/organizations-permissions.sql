-- Organizations Permissions Setup
-- This script adds organization management permissions to the existing roles system

-- First, let's add the organization management permissions to the permissions table
INSERT INTO permissions (name, description, resource, action) VALUES
-- Organization Management Permissions
('organizations.read', 'View organizations', 'organizations', 'read'),
('organizations.create', 'Create new organizations', 'organizations', 'create'),
('organizations.update', 'Edit existing organizations', 'organizations', 'update'),
('organizations.delete', 'Delete organizations', 'organizations', 'delete'),
('organizations.read_all', 'View all organizations (admin)', 'organizations', 'read_all')
ON CONFLICT (name) DO NOTHING;

-- Now let's assign organization permissions to existing roles
-- Super Admin gets all permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'super_admin' 
AND p.name LIKE 'organizations.%'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Admin gets most organization permissions (except delete)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'admin' 
AND p.name IN (
  'organizations.read',
  'organizations.create', 
  'organizations.update',
  'organizations.read_all'
)
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Manager gets basic organization management permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'manager' 
AND p.name IN (
  'organizations.read',
  'organizations.create', 
  'organizations.update'
)
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Sales Rep gets only read permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'sales_rep' 
AND p.name = 'organizations.read'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Viewer gets only read permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'viewer' 
AND p.name = 'organizations.read'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Verify the permissions were added
SELECT 
  r.name as role_name,
  p.name as permission_name,
  p.description
FROM roles r
JOIN role_permissions rp ON r.id = rp.role_id
JOIN permissions p ON rp.permission_id = p.id
WHERE p.name LIKE 'organizations.%'
ORDER BY r.name, p.name;

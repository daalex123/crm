-- CRM Settings Permissions Setup
-- This script adds CRM settings permissions to the existing roles system

-- First, let's add the CRM settings permissions to the permissions table
INSERT INTO permissions (name, description, resource, action) VALUES
-- CRM Settings Permissions
('crm_settings.read', 'View CRM settings', 'crm_settings', 'read'),
('crm_settings.update', 'Update CRM settings', 'crm_settings', 'update')
ON CONFLICT (name) DO NOTHING;

-- Now let's assign CRM settings permissions to existing roles
-- Super Admin gets all permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'super_admin' 
AND p.name LIKE 'crm_settings.%'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Admin gets all CRM settings permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'admin' 
AND p.name LIKE 'crm_settings.%'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Manager gets read permissions only
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'manager' 
AND p.name = 'crm_settings.read'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Sales Rep gets read permissions only
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'sales_rep' 
AND p.name = 'crm_settings.read'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Viewer gets read permissions only
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'viewer' 
AND p.name = 'crm_settings.read'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Verify the permissions were added
SELECT 
  r.name as role_name,
  p.name as permission_name,
  p.description
FROM roles r
JOIN role_permissions rp ON r.id = rp.role_id
JOIN permissions p ON rp.permission_id = p.id
WHERE p.name LIKE 'crm_settings.%'
ORDER BY r.name, p.name;

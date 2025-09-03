-- Setup CRM Settings Permissions
-- Run this script to set up CRM settings permissions properly

-- 1. First, ensure the permissions exist
INSERT INTO permissions (name, description, resource, action) VALUES
('crm_settings.read', 'View CRM settings', 'crm_settings', 'read'),
('crm_settings.update', 'Update CRM settings', 'crm_settings', 'update')
ON CONFLICT (name) DO NOTHING;

-- 2. Assign permissions to roles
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

-- 3. Verify the setup
SELECT 
  r.name as role_name,
  p.name as permission_name,
  p.description
FROM roles r
JOIN role_permissions rp ON r.id = rp.role_id
JOIN permissions p ON rp.permission_id = p.id
WHERE p.name LIKE 'crm_settings.%'
ORDER BY r.name, p.name;

-- 4. Check if CRM settings table exists and has data
SELECT 
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'crm_settings') 
    THEN 'CRM Settings table exists'
    ELSE 'CRM Settings table does NOT exist - run crm-settings-schema.sql first'
  END as table_status;

-- 5. Check if CRM settings record exists
SELECT 
  CASE 
    WHEN EXISTS (SELECT 1 FROM crm_settings) 
    THEN 'CRM Settings record exists'
    ELSE 'CRM Settings record does NOT exist - run crm-settings-schema.sql first'
  END as record_status;

-- Setup Project Management Permissions
-- This script adds project management permissions to the existing roles system

-- First, let's add the project management permissions to the permissions table
INSERT INTO permissions (name, description, resource, action) VALUES
-- Project Management Permissions
('projects.read', 'View projects', 'projects', 'read'),
('projects.create', 'Create new projects', 'projects', 'create'),
('projects.update', 'Edit existing projects', 'projects', 'update'),
('projects.delete', 'Delete projects', 'projects', 'delete'),
('projects.read_all', 'View all projects (admin)', 'projects', 'read_all'),
('projects.manage_team', 'Manage project teams', 'projects', 'manage_team'),
('projects.manage_milestones', 'Manage project milestones', 'projects', 'manage_milestones'),
('projects.manage_tasks', 'Manage project tasks', 'projects', 'manage_tasks'),
('projects.manage_files', 'Manage project files', 'projects', 'manage_files'),
('projects.manage_time', 'Manage time tracking', 'projects', 'manage_time'),
('projects.view_reports', 'View project reports', 'projects', 'view_reports'),
('projects.manage_templates', 'Manage project templates', 'projects', 'manage_templates')
ON CONFLICT (name) DO NOTHING;

-- Now let's assign project permissions to existing roles
-- Super Admin gets all permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'super_admin' 
AND p.name LIKE 'projects.%'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Admin gets most project permissions (except delete)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'admin' 
AND p.name IN (
  'projects.read',
  'projects.create', 
  'projects.update',
  'projects.read_all',
  'projects.manage_team',
  'projects.manage_milestones',
  'projects.manage_tasks',
  'projects.manage_files',
  'projects.manage_time',
  'projects.view_reports',
  'projects.manage_templates'
)
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Manager gets project management permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'manager' 
AND p.name IN (
  'projects.read',
  'projects.create', 
  'projects.update',
  'projects.manage_team',
  'projects.manage_milestones',
  'projects.manage_tasks',
  'projects.manage_files',
  'projects.manage_time',
  'projects.view_reports'
)
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Sales Rep gets basic project read permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'sales_rep' 
AND p.name IN (
  'projects.read',
  'projects.view_reports'
)
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Viewer gets only read permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'viewer' 
AND p.name = 'projects.read'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Verify the permissions were added
SELECT 
  r.name as role_name,
  p.name as permission_name,
  p.description
FROM roles r
JOIN role_permissions rp ON r.id = rp.role_id
JOIN permissions p ON rp.permission_id = p.id
WHERE p.name LIKE 'projects.%'
ORDER BY r.name, p.name;

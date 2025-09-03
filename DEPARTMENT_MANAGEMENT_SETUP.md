# Department Management Feature Setup

This document provides instructions for setting up the department management feature in the CRM system.

## Overview

The department management feature allows you to:
- Create and manage organizational departments
- Assign users to departments with different roles (member, manager, head)
- Set up hierarchical department structures
- View department statistics and member counts

## Database Setup

### 1. Run the Complete Setup Script

Execute the following SQL script to create the necessary tables and permissions:

```bash
# Connect to your Supabase database and run:
psql -h your-db-host -U your-username -d your-database -f database/complete-department-setup.sql
```

Or copy and paste the contents of `database/complete-department-setup.sql` into your Supabase SQL editor.

**⚠️ Important**: This script includes both the database schema AND the required permissions. If you've already run the basic schema, you can run just the permissions part using `database/add-department-permissions.sql`.

### 2. Verify Tables Created

The following tables should be created:
- `departments` - Stores department information
- `user_departments` - Many-to-many relationship between users and departments

## Features

### Department Management
- **Create Departments**: Add new departments with name, description, and optional manager
- **Edit Departments**: Update department information and hierarchy
- **Delete Departments**: Soft delete departments (only if no active users or sub-departments)
- **Hierarchical Structure**: Set parent departments to create organizational hierarchy

### User Assignment
- **Assign Users**: Add users to departments with specific roles
- **Role Management**: Three role levels:
  - **Member**: Basic department member
  - **Manager**: Can manage department members
  - **Head**: Department head with full control
- **Bulk Operations**: Assign multiple users to departments

### Permissions

The following permissions are required for department management:

- `departments.create` - Create new departments
- `departments.read` - View departments and assignments
- `departments.update` - Edit department information
- `departments.delete` - Delete departments
- `departments.assign_users` - Assign users to departments

## API Endpoints

### Departments
- `GET /api/departments` - List all departments
- `POST /api/departments` - Create new department
- `GET /api/departments/[id]` - Get department details
- `PUT /api/departments/[id]` - Update department
- `DELETE /api/departments/[id]` - Delete department

### User Assignments
- `GET /api/departments/[id]/users` - Get department members
- `POST /api/departments/[id]/users` - Add user to department
- `PUT /api/departments/[id]/users/[userId]` - Update user role in department
- `DELETE /api/departments/[id]/users/[userId]` - Remove user from department

### User Departments
- `GET /api/users/[id]/departments` - Get user's departments

## Usage

### 1. Access Department Management

Navigate to the "Departments" section in the main navigation menu.

### 2. Create a Department

1. Click "Create Department"
2. Fill in the department name (required)
3. Add description (optional)
4. Select a manager (optional)
5. Choose parent department (optional)
6. Click "Create Department"

### 3. Assign Users to Departments

#### From Department View:
1. Open department details
2. Use "Add User to Department" section
3. Select user and role
4. Click "Add User"

#### From User View:
1. Go to Users page
2. Click "Departments" button for a user
3. Use the assignment interface

### 4. Manage Department Hierarchy

- Set parent departments when creating or editing departments
- View sub-departments in department details
- Delete parent departments only after removing sub-departments

## Sample Data

The setup script includes sample departments:
- Engineering
- Sales
- Marketing
- Human Resources
- Finance

## Troubleshooting

### Common Issues

1. **403 Forbidden Errors**: This usually means the department permissions haven't been added to the database yet. Run the `database/complete-department-setup.sql` script to fix this.

2. **Permission Errors**: Ensure users have the required department permissions. Check that your user has been assigned a role with department permissions.

3. **Database Errors**: Verify the database schema is properly installed by running the complete setup script.

4. **User Assignment Issues**: Check that users exist and are active in the system.

5. **Tables Not Found**: If you get "relation does not exist" errors, make sure you've run the complete setup script.

### Database Verification

Run these queries to verify setup:

```sql
-- Check if tables exist
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('departments', 'user_departments');

-- Check sample data
SELECT * FROM departments WHERE is_active = true;

-- Check user assignments
SELECT ud.*, u.email, d.name as department_name 
FROM user_departments ud
JOIN users u ON ud.user_id = u.id
JOIN departments d ON ud.department_id = d.id
WHERE ud.is_active = true;
```

## Integration with Existing Features

The department management feature integrates with:
- **User Management**: Users can be assigned to multiple departments
- **Project Management**: Department members can be assigned to projects
- **Role-Based Access**: Department roles work alongside system roles
- **Reporting**: Department statistics are available in reports

## Future Enhancements

Potential future features:
- Department-specific permissions
- Department budgets and cost centers
- Department performance metrics
- Department communication tools
- Department-specific project templates

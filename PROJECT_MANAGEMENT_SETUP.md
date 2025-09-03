# Project Management System Setup Guide

This guide will help you set up the comprehensive project management system in your CRM application.

## 🚀 Features Implemented

### Core Project Management
- ✅ **Project CRUD Operations** - Create, read, update, delete projects
- ✅ **Project Status Tracking** - Planning, Active, On Hold, Completed, Cancelled
- ✅ **Priority Management** - Low, Medium, High, Urgent
- ✅ **Budget Tracking** - Budget vs Actual cost monitoring
- ✅ **Progress Tracking** - Visual progress indicators (0-100%)
- ✅ **Client Integration** - Link projects to existing customers
- ✅ **Project Manager Assignment** - Assign project managers from users

### Team Management
- ✅ **Team Member Assignment** - Add/remove team members with roles
- ✅ **Role-based Access** - Different roles for team members
- ✅ **Team Member Management** - View and manage project teams

### Project Structure
- ✅ **Milestones** - Break projects into major milestones
- ✅ **Tasks** - Create and manage project tasks
- ✅ **Task Assignment** - Assign tasks to team members
- ✅ **Task Status Tracking** - Todo, In Progress, Review, Completed, Cancelled
- ✅ **Time Tracking** - Track time spent on tasks and projects

### File Management
- ✅ **File Attachments** - Upload and manage project files
- ✅ **Task-specific Files** - Attach files to specific tasks
- ✅ **File Organization** - Organize files by project and task

### Communication
- ✅ **Project Comments** - Add comments to projects and tasks
- ✅ **Nested Comments** - Reply to comments (threaded discussions)
- ✅ **Comment History** - Track all project communications

### Templates & Reporting
- ✅ **Project Templates** - Create reusable project templates
- ✅ **Project Analytics** - View project statistics and reports
- ✅ **Time Reports** - Track billable and non-billable time

## 📋 Database Setup

### 1. Run the Database Schema
Execute the following SQL files in your Supabase SQL editor:

```sql
-- 1. First, run the main schema
\i database/projects-schema.sql

-- 2. Then, run the RLS policies
\i database/projects-rls-policies.sql
```

### 2. Database Tables Created
- `projects` - Main project information
- `project_team_members` - Team member assignments
- `project_milestones` - Project milestones
- `project_tasks` - Project tasks
- `project_files` - File attachments
- `project_comments` - Project communications
- `project_time_entries` - Time tracking
- `project_templates` - Project templates

## 🔐 Permissions Setup

### Project Management Permissions
The following permissions have been added to the system:

```typescript
// Project Management Permissions
'projects.read'           // View projects
'projects.create'         // Create new projects
'projects.update'         // Edit existing projects
'projects.delete'         // Delete projects
'projects.read_all'       // View all projects (admin)
'projects.manage_team'    // Manage project teams
'projects.manage_milestones' // Manage project milestones
'projects.manage_tasks'   // Manage project tasks
'projects.manage_files'   // Manage project files
'projects.manage_time'    // Manage time tracking
'projects.view_reports'   // View project reports
'projects.manage_templates' // Manage project templates
```

### Role Assignment
Update your roles to include project management permissions:

```sql
-- Example: Add project permissions to Manager role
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
  'projects.view_reports'
);
```

## 🎯 Usage Guide

### 1. Creating Projects
1. Navigate to **Projects** in the sidebar
2. Click **"Create Project"** button
3. Fill in project details:
   - Project name (required)
   - Description
   - Status (Planning, Active, On Hold, Completed, Cancelled)
   - Priority (Low, Medium, High, Urgent)
   - Start and end dates
   - Budget and actual cost
   - Progress percentage
   - Client (from existing customers)
   - Project manager (from existing users)

### 2. Managing Project Teams
1. Open a project
2. Click **"Manage Team"** button
3. Add team members with specific roles:
   - Developer
   - Designer
   - Tester
   - Analyst
   - Project Manager
   - etc.

### 3. Creating Milestones
1. Open a project
2. Click **"Manage Milestones"** button
3. Create milestones with:
   - Name and description
   - Due dates
   - Status tracking

### 4. Managing Tasks
1. Open a project
2. Click **"Manage Tasks"** button
3. Create tasks with:
   - Title and description
   - Assignment to team members
   - Priority and status
   - Due dates
   - Time estimates
   - Link to milestones

### 5. Time Tracking
1. Navigate to project tasks
2. Use time tracking features to:
   - Log time spent on tasks
   - Track billable vs non-billable time
   - Generate time reports

### 6. File Management
1. Upload files to projects or specific tasks
2. Organize files by project structure
3. Share files with team members

## 📊 Project Dashboard Features

### Project Statistics
- **Total Projects** - Count of all projects
- **Active Projects** - Currently active projects
- **Completed Projects** - Successfully completed projects
- **Total Budget** - Sum of all project budgets

### Project List View
- **Search & Filter** - Search by name, description, client, manager, status
- **Status Indicators** - Color-coded status and priority tags
- **Progress Bars** - Visual progress indicators
- **Client Information** - Linked client details
- **Manager Assignment** - Project manager information
- **Budget Tracking** - Budget vs actual cost display

### Project Details View
- **Comprehensive Overview** - All project information in one place
- **Team Members** - List of assigned team members
- **Milestones Timeline** - Visual milestone progress
- **Recent Tasks** - Latest project tasks
- **Quick Actions** - Edit, manage team, milestones, tasks

## 🔧 API Endpoints

### Projects
- `GET /api/projects` - List all projects
- `POST /api/projects` - Create new project
- `GET /api/projects/[id]` - Get project details
- `PUT /api/projects/[id]` - Update project
- `DELETE /api/projects/[id]` - Delete project

### Project Team
- `GET /api/projects/[id]/team` - Get project team
- `POST /api/projects/[id]/team` - Add team member

### Project Milestones
- `GET /api/projects/[id]/milestones` - Get project milestones
- `POST /api/projects/[id]/milestones` - Create milestone

### Project Tasks
- `GET /api/projects/[id]/tasks` - Get project tasks
- `POST /api/projects/[id]/tasks` - Create task

## 🎨 UI Components

### ProjectForm
- Modal form for creating/editing projects
- Form validation and error handling
- Integration with customers and users
- Date pickers and number inputs

### ProjectDetails
- Comprehensive project overview
- Statistics and progress indicators
- Team member display
- Milestone timeline
- Task management

### ProjectsPage
- Main projects listing page
- Search and filtering
- Statistics dashboard
- CRUD operations with permissions

## 🚨 Troubleshooting

### Common Issues

#### 1. Permission Errors
**Error**: "Insufficient permissions"
**Solution**: Ensure user has appropriate project permissions assigned

#### 2. Database Connection Issues
**Error**: "Failed to fetch projects"
**Solution**: Check Supabase connection and RLS policies

#### 3. Missing Data
**Error**: Projects not showing
**Solution**: Verify database schema is properly set up

### Quick Fixes

#### Reset Project Permissions
```sql
-- Drop and recreate project permissions
DELETE FROM role_permissions WHERE permission_id IN (
  SELECT id FROM permissions WHERE name LIKE 'projects.%'
);

-- Re-add basic project permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'admin' AND p.name = 'projects.read';
```

#### Check Database Schema
```sql
-- Verify all project tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'project%';
```

## 🎯 Next Steps

### Advanced Features to Implement
1. **Gantt Charts** - Visual project timeline
2. **Resource Planning** - Resource allocation and planning
3. **Project Templates** - Pre-built project structures
4. **Advanced Reporting** - Detailed project analytics
5. **Integration** - Connect with external tools
6. **Notifications** - Project deadline alerts
7. **Mobile Support** - Mobile-responsive design

### Integration Opportunities
1. **Calendar Integration** - Sync with Google Calendar
2. **File Storage** - Integrate with cloud storage
3. **Communication** - Slack/Teams integration
4. **Time Tracking** - External time tracking tools
5. **Reporting** - Export to Excel/PDF

## 📝 Notes

- All project operations are protected by role-based permissions
- Projects support soft deletion (is_active flag)
- Time tracking supports both billable and non-billable hours
- File attachments are organized by project and task
- Comments support nested replies for better communication
- Project templates can be public or private

## 🆘 Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Verify database schema and permissions
3. Check browser console for errors
4. Ensure all environment variables are set correctly

The project management system is now fully integrated into your CRM application! 🎉

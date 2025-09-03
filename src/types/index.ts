export interface Organization {
  id: string;
  name: string;
  description?: string;
  website?: string;
  email?: string;
  phone?: string;
  address?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  industry?: string;
  size?: 'startup' | 'small' | 'medium' | 'large' | 'enterprise';
  logo_url?: string;
  settings?: {
    timezone?: string;
    currency?: string;
    date_format?: string;
    time_format?: '12h' | '24h';
    language?: string;
    notifications?: {
      email: boolean;
      sms: boolean;
      push: boolean;
    };
    features?: {
      projects: boolean;
      tasks: boolean;
      time_tracking: boolean;
      file_management: boolean;
      reporting: boolean;
    };
  };
  status: 'active' | 'inactive' | 'suspended';
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  industry?: string;
  address?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  status: 'active' | 'inactive' | 'prospect';
  created_at: string;
  updated_at: string;
  notes?: string;
  user_id: string;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone?: string;
  position?: string;
  department?: string;
  customer_id: string;
  is_primary: boolean;
  notes?: string;
  address?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  created_at: string;
  updated_at: string;
  user_id: string;
}

export interface Deal {
  id: string;
  customerId: string;
  contactId?: string;
  title: string;
  description?: string;
  value: number;
  currency: string;
  stage: 'lead' | 'qualified' | 'proposal' | 'negotiation' | 'closed-won' | 'closed-lost';
  probability: number; // 0-100
  expectedCloseDate: string;
  actualCloseDate?: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  type: 'call' | 'email' | 'meeting' | 'follow-up' | 'other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
  dueDate: string;
  completedDate?: string;
  customerId?: string;
  contactId?: string;
  dealId?: string;
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'sales' | 'support';
  avatar?: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  type: 'call' | 'email' | 'meeting' | 'note' | 'task' | 'deal-update';
  title: string;
  description?: string;
  customerId?: string;
  contactId?: string;
  dealId?: string;
  userId: string;
  createdAt: string;
}

// Roles and Permissions Types
export interface Role {
  id: string;
  name: string;
  description?: string;
  is_system_role: boolean;
  created_at: string;
  updated_at: string;
  permissions?: Permission[];
}

export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface RolePermission {
  id: string;
  role_id: string;
  permission_id: string;
  created_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role_id: string;
  assigned_by?: string;
  assigned_at: string;
  expires_at?: string;
  is_active: boolean;
  role?: Role;
  assigned_by_user?: User;
}

export interface User {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  role?: string;
  created_at: string;
  updated_at: string;
  last_sign_in_at?: string;
  roles?: Role[];
  assigned_at?: string;
  user_roles?: UserRole[];
  departments?: UserDepartment[];
}

// Department Types
export interface Department {
  id: string;
  name: string;
  description?: string;
  manager_id?: string;
  parent_department_id?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by: string;
  manager?: User;
  parent_department?: Department;
  sub_departments?: Department[];
  user_count?: number;
  users?: UserDepartment[];
}

export interface UserDepartment {
  id: string;
  user_id: string;
  department_id: string;
  role: 'member' | 'manager' | 'head';
  assigned_by: string;
  assigned_at: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  user?: User;
  department?: Department;
}

// CRM Settings Types
export interface CRMSettings {
  id: string;
  company_name: string;
  company_logo?: string;
  company_favicon?: string;
  company_description?: string;
  company_website?: string;
  company_email?: string;
  company_phone?: string;
  company_address?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  social_media?: {
    facebook?: string;
    twitter?: string;
    linkedin?: string;
    instagram?: string;
  };
  branding?: {
    primary_color: string;
    secondary_color: string;
    accent_color: string;
    font_family: string;
  };
  system_settings?: {
    timezone: string;
    currency: string;
    date_format: string;
    time_format: '12h' | '24h';
    language: string;
    items_per_page: number;
    session_timeout: number;
    password_policy: {
      min_length: number;
      require_uppercase: boolean;
      require_lowercase: boolean;
      require_numbers: boolean;
      require_symbols: boolean;
    };
  };
  email_settings?: {
    smtp_host: string;
    smtp_port: number;
    smtp_username: string;
    smtp_password: string;
    smtp_secure: boolean;
    from_name: string;
    from_email: string;
    reply_to_email: string;
  };
  notification_settings?: {
    email_notifications: boolean;
    sms_notifications: boolean;
    push_notifications: boolean;
    desktop_notifications: boolean;
    notification_sound: boolean;
  };
  security_settings?: {
    two_factor_auth: boolean;
    ip_whitelist: string[];
    session_timeout: number;
    password_expiry_days: number;
    failed_login_attempts: number;
    account_lockout_duration: number;
  };
  backup_settings?: {
    auto_backup: boolean;
    backup_frequency: 'daily' | 'weekly' | 'monthly';
    backup_retention_days: number;
    backup_location: string;
  };
  integration_settings?: {
    google_analytics_id?: string;
    facebook_pixel_id?: string;
    google_maps_api_key?: string;
    stripe_public_key?: string;
    stripe_secret_key?: string;
  };
  created_at: string;
  updated_at: string;
  updated_by: string;
}

// Permission checking types
export type PermissionName = 
  // User Management
  | 'users.create' | 'users.read' | 'users.update' | 'users.delete' | 'users.assign_roles'
  // Customer Management
  | 'customers.create' | 'customers.read' | 'customers.update' | 'customers.delete' | 'customers.read_all'
  // Contact Management
  | 'contacts.create' | 'contacts.read' | 'contacts.update' | 'contacts.delete' | 'contacts.read_all'
  // Deal Management
  | 'deals.create' | 'deals.read' | 'deals.update' | 'deals.delete' | 'deals.read_all'
  // Task Management
  | 'tasks.create' | 'tasks.read' | 'tasks.update' | 'tasks.delete' | 'tasks.read_all'
  // Activity Management
  | 'activities.read' | 'activities.read_all'
  // Dashboard Access
  | 'dashboard.view' | 'dashboard.view_all'
  // Role Management
  | 'roles.create' | 'roles.read' | 'roles.update' | 'roles.delete'
  // Department Management
  | 'departments.create' | 'departments.read' | 'departments.update' | 'departments.delete' | 'departments.assign_users'
  // Permission Management
  | 'permissions.read'
  // Reports
  | 'reports.view' | 'reports.view_all'
  // Project Management
  | 'projects.read' | 'projects.create' | 'projects.update' | 'projects.delete' | 'projects.read_all'
  | 'projects.manage_team' | 'projects.manage_milestones' | 'projects.manage_tasks'
  | 'projects.manage_files' | 'projects.manage_time' | 'projects.track_time' | 'projects.manage_comments'
  | 'projects.view_analytics' | 'projects.view_reports' | 'projects.manage_templates'
  // Organization Management
  | 'organizations.create' | 'organizations.read' | 'organizations.update' | 'organizations.delete' | 'organizations.read_all'
  // CRM Settings Management
  | 'crm_settings.read' | 'crm_settings.update';

export type RoleName = 'super_admin' | 'admin' | 'manager' | 'sales_rep' | 'viewer';

export interface PermissionCheck {
  permission: PermissionName;
  resource?: string;
  action?: string;
}

export interface DashboardStats {
  // Summary stats
  totalCustomers: number;
  totalContacts: number;
  totalDeals: number;
  totalProjects: number;
  totalTasks: number;
  totalProjectTasks: number;
  totalRevenue: number;
  totalProjectBudget: number;
  totalProjectCost: number;
  activeTasks: number;
  activeProjectTasks: number;
  activeProjects: number;
  
  // Breakdowns
  dealsByStage: Record<string, number>;
  projectsByStatus: Record<string, number>;
  
  // Recent items
  recentProjects: Project[];
  recentCustomers: Customer[];
  recentProjectTasks: ProjectTask[];
  recentTasks: Task[];
}

export type DealStage = Deal['stage'];
export type TaskPriority = Task['priority'];
export type TaskStatus = Task['status'];
export type CustomerStatus = Customer['status'];

// Project Management Types
export interface Project {
  id: string;
  name: string;
  description?: string;
  status: 'planning' | 'active' | 'on_hold' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  start_date?: string;
  end_date?: string;
  budget?: number;
  actual_cost?: number;
  progress: number; // 0-100
  client_id?: string;
  project_manager_id?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  is_active: boolean;
  // Relations
  client?: Customer;
  project_manager?: User;
  team_members?: ProjectTeamMember[];
  milestones?: ProjectMilestone[];
  tasks?: ProjectTask[];
}

export interface ProjectTeamMember {
  id: string;
  project_id: string;
  user_id: string;
  role: string;
  assigned_at: string;
  assigned_by?: string;
  is_active: boolean;
  // Relations
  user?: User;
  assigned_by_user?: User;
}

export interface ProjectMilestone {
  id: string;
  project_id: string;
  name: string;
  description?: string;
  due_date?: string;
  completed_date?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  created_at: string;
  updated_at: string;
  // Relations
  tasks?: ProjectTask[];
}

export interface ProjectTask {
  id: string;
  project_id: string;
  milestone_id?: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'review' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assigned_to?: string;
  created_by?: string;
  due_date?: string;
  completed_date?: string;
  estimated_hours?: number;
  actual_hours?: number;
  created_at: string;
  updated_at: string;
  // Relations
  assigned_user?: User;
  created_by_user?: User;
  milestone?: ProjectMilestone;
  files?: ProjectFile[];
  comments?: ProjectComment[];
  time_entries?: ProjectTimeEntry[];
}

export interface ProjectFile {
  id: string;
  project_id: string;
  task_id?: string;
  file_name: string;
  file_path: string;
  file_size?: number;
  file_type?: string;
  uploaded_by?: string;
  uploaded_at: string;
  description?: string;
  // Relations
  uploaded_by_user?: User;
}

export interface ProjectComment {
  id: string;
  project_id: string;
  task_id?: string;
  parent_comment_id?: string;
  content: string;
  author_id?: string;
  created_at: string;
  updated_at: string;
  // Relations
  author?: User;
  replies?: ProjectComment[];
}

export interface ProjectTimeEntry {
  id: string;
  project_id: string;
  task_id?: string;
  user_id: string;
  description?: string;
  start_time?: string;
  end_time?: string;
  duration_minutes?: number;
  billable: boolean;
  created_at: string;
  updated_at: string;
  // Relations
  user?: User;
  task?: ProjectTask;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description?: string;
  template_data: any; // JSON structure for project template
  created_by?: string;
  created_at: string;
  updated_at: string;
  is_public: boolean;
  // Relations
  created_by_user?: User;
}

// Project Management Permission Types
export type ProjectPermissionName = 
  | 'projects.read'
  | 'projects.create'
  | 'projects.update'
  | 'projects.delete'
  | 'projects.manage_team'
  | 'projects.manage_milestones'
  | 'projects.manage_tasks'
  | 'projects.manage_files'
  | 'projects.manage_time'
  | 'projects.view_reports'
  | 'projects.manage_templates';

export type ProjectStatus = Project['status'];
export type ProjectPriority = Project['priority'];
export type MilestoneStatus = ProjectMilestone['status'];
export type TaskStatus = ProjectTask['status'];
export type TaskPriority = ProjectTask['priority'];

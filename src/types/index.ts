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

export interface DashboardStats {
  totalCustomers: number;
  totalDeals: number;
  totalRevenue: number;
  activeTasks: number;
  dealsByStage: Record<string, number>;
  revenueByMonth: Array<{
    month: string;
    revenue: number;
  }>;
  recentActivities: Activity[];
}

export type DealStage = Deal['stage'];
export type TaskPriority = Task['priority'];
export type TaskStatus = Task['status'];
export type CustomerStatus = Customer['status'];

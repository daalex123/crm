-- Reports RLS Policies
-- This script creates Row Level Security policies for reports functionality

-- Enable RLS on all relevant tables if not already enabled
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own projects" ON public.projects;
DROP POLICY IF EXISTS "Users can view their own project tasks" ON public.project_tasks;
DROP POLICY IF EXISTS "Users can view their own deals" ON public.deals;
DROP POLICY IF EXISTS "Users can view their own customers" ON public.customers;
DROP POLICY IF EXISTS "Users can view their own contacts" ON public.contacts;
DROP POLICY IF EXISTS "Users can view their own tasks" ON public.tasks;

-- Projects policies
CREATE POLICY "Users can view their own projects" ON public.projects
    FOR SELECT USING (
        user_id = auth.uid() OR 
        created_by = auth.uid() OR
        project_manager_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM public.project_team_members ptm 
            WHERE ptm.project_id = projects.id AND ptm.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert their own projects" ON public.projects
    FOR INSERT WITH CHECK (user_id = auth.uid() OR created_by = auth.uid());

CREATE POLICY "Users can update their own projects" ON public.projects
    FOR UPDATE USING (
        user_id = auth.uid() OR 
        created_by = auth.uid() OR
        project_manager_id = auth.uid()
    );

-- Project tasks policies
CREATE POLICY "Users can view project tasks for accessible projects" ON public.project_tasks
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.projects p 
            WHERE p.id = project_tasks.project_id AND (
                p.user_id = auth.uid() OR 
                p.created_by = auth.uid() OR
                p.project_manager_id = auth.uid() OR
                EXISTS (
                    SELECT 1 FROM public.project_team_members ptm 
                    WHERE ptm.project_id = p.id AND ptm.user_id = auth.uid()
                )
            )
        )
    );

CREATE POLICY "Users can insert project tasks for accessible projects" ON public.project_tasks
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects p 
            WHERE p.id = project_tasks.project_id AND (
                p.user_id = auth.uid() OR 
                p.created_by = auth.uid() OR
                p.project_manager_id = auth.uid()
            )
        )
    );

CREATE POLICY "Users can update project tasks for accessible projects" ON public.project_tasks
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.projects p 
            WHERE p.id = project_tasks.project_id AND (
                p.user_id = auth.uid() OR 
                p.created_by = auth.uid() OR
                p.project_manager_id = auth.uid()
            )
        )
    );

-- Deals policies
CREATE POLICY "Users can view their own deals" ON public.deals
    FOR SELECT USING (
        user_id = auth.uid() OR 
        assigned_to = auth.uid()
    );

CREATE POLICY "Users can insert their own deals" ON public.deals
    FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own deals" ON public.deals
    FOR UPDATE USING (
        user_id = auth.uid() OR 
        assigned_to = auth.uid()
    );

-- Customers policies
CREATE POLICY "Users can view their own customers" ON public.customers
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own customers" ON public.customers
    FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own customers" ON public.customers
    FOR UPDATE USING (user_id = auth.uid());

-- Contacts policies
CREATE POLICY "Users can view contacts for their customers" ON public.contacts
    FOR SELECT USING (
        user_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM public.customers c 
            WHERE c.id = contacts.customer_id AND c.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert contacts for their customers" ON public.contacts
    FOR INSERT WITH CHECK (
        user_id = auth.uid() AND
        EXISTS (
            SELECT 1 FROM public.customers c 
            WHERE c.id = contacts.customer_id AND c.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update contacts for their customers" ON public.contacts
    FOR UPDATE USING (
        user_id = auth.uid() AND
        EXISTS (
            SELECT 1 FROM public.customers c 
            WHERE c.id = contacts.customer_id AND c.user_id = auth.uid()
        )
    );

-- Tasks policies
CREATE POLICY "Users can view their own tasks" ON public.tasks
    FOR SELECT USING (
        user_id = auth.uid() OR 
        assigned_to = auth.uid()
    );

CREATE POLICY "Users can insert their own tasks" ON public.tasks
    FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own tasks" ON public.tasks
    FOR UPDATE USING (
        user_id = auth.uid() OR 
        assigned_to = auth.uid()
    );

-- Create a function to check if user has reports permission
CREATE OR REPLACE FUNCTION user_has_reports_permission()
RETURNS BOOLEAN AS $$
BEGIN
    -- Check if user has reports.read permission
    RETURN EXISTS (
        SELECT 1 FROM public.user_permissions up
        JOIN public.permissions p ON up.permission_id = p.id
        WHERE up.user_id = auth.uid() 
        AND p.name = 'reports.read'
        AND up.is_active = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a view for reports data that respects RLS
CREATE OR REPLACE VIEW public.reports_projects AS
SELECT 
    p.id,
    p.name,
    p.description,
    p.status,
    p.progress,
    p.budget,
    p.actual_cost,
    p.start_date,
    p.end_date,
    p.created_at,
    p.updated_at,
    p.user_id,
    p.created_by,
    p.project_manager_id
FROM public.projects p
WHERE user_has_reports_permission();

-- Create a view for reports project tasks
CREATE OR REPLACE VIEW public.reports_project_tasks AS
SELECT 
    pt.id,
    pt.project_id,
    pt.title,
    pt.description,
    pt.status,
    pt.priority,
    pt.assigned_to,
    pt.created_by,
    pt.due_date,
    pt.completed_date,
    pt.created_at,
    pt.updated_at
FROM public.project_tasks pt
JOIN public.projects p ON pt.project_id = p.id
WHERE user_has_reports_permission();

-- Create a view for reports deals
CREATE OR REPLACE VIEW public.reports_deals AS
SELECT 
    d.id,
    d.title,
    d.description,
    d.value,
    d.stage,
    d.probability,
    d.expected_close_date,
    d.customer_id,
    d.assigned_to,
    d.created_at,
    d.updated_at,
    d.user_id
FROM public.deals d
WHERE user_has_reports_permission();

-- Grant access to the views
GRANT SELECT ON public.reports_projects TO authenticated;
GRANT SELECT ON public.reports_project_tasks TO authenticated;
GRANT SELECT ON public.reports_deals TO authenticated;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_projects_user_id_reports ON public.projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_created_by_reports ON public.projects(created_by);
CREATE INDEX IF NOT EXISTS idx_projects_manager_id_reports ON public.projects(project_manager_id);
CREATE INDEX IF NOT EXISTS idx_project_tasks_project_id_reports ON public.project_tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_deals_user_id_reports ON public.deals(user_id);
CREATE INDEX IF NOT EXISTS idx_deals_assigned_to_reports ON public.deals(assigned_to);

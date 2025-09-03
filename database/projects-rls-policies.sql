-- Project Management RLS Policies
-- This script creates Row Level Security policies for project management tables

-- Enable RLS on all project tables
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_time_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_templates ENABLE ROW LEVEL SECURITY;

-- Projects table policies
CREATE POLICY "Allow authenticated users to read projects" ON public.projects
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Allow project managers to insert projects" ON public.projects
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Allow project managers to update projects" ON public.projects
    FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Allow project managers to delete projects" ON public.projects
    FOR DELETE USING (auth.uid() IS NOT NULL);

-- Project team members policies
CREATE POLICY "Allow authenticated users to read project team members" ON public.project_team_members
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Allow project managers to manage team members" ON public.project_team_members
    FOR ALL USING (auth.uid() IS NOT NULL);

-- Project milestones policies
CREATE POLICY "Allow authenticated users to read project milestones" ON public.project_milestones
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Allow project managers to manage milestones" ON public.project_milestones
    FOR ALL USING (auth.uid() IS NOT NULL);

-- Project tasks policies
CREATE POLICY "Allow authenticated users to read project tasks" ON public.project_tasks
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Allow project managers to manage tasks" ON public.project_tasks
    FOR ALL USING (auth.uid() IS NOT NULL);

-- Project files policies
CREATE POLICY "Allow authenticated users to read project files" ON public.project_files
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Allow project managers to manage files" ON public.project_files
    FOR ALL USING (auth.uid() IS NOT NULL);

-- Project comments policies
CREATE POLICY "Allow authenticated users to read project comments" ON public.project_comments
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Allow authenticated users to insert comments" ON public.project_comments
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Allow comment authors to update their comments" ON public.project_comments
    FOR UPDATE USING (auth.uid() = author_id);

CREATE POLICY "Allow comment authors to delete their comments" ON public.project_comments
    FOR DELETE USING (auth.uid() = author_id);

-- Project time entries policies
CREATE POLICY "Allow authenticated users to read their time entries" ON public.project_time_entries
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Allow authenticated users to insert their time entries" ON public.project_time_entries
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Allow users to update their own time entries" ON public.project_time_entries
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Allow users to delete their own time entries" ON public.project_time_entries
    FOR DELETE USING (auth.uid() = user_id);

-- Project templates policies
CREATE POLICY "Allow authenticated users to read public templates" ON public.project_templates
    FOR SELECT USING (auth.uid() IS NOT NULL AND (is_public = true OR created_by = auth.uid()));

CREATE POLICY "Allow authenticated users to create templates" ON public.project_templates
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Allow template creators to update their templates" ON public.project_templates
    FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Allow template creators to delete their templates" ON public.project_templates
    FOR DELETE USING (auth.uid() = created_by);

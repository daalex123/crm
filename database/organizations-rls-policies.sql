-- Organizations RLS Policies
-- This script creates Row Level Security policies for organizations tables

-- Enable RLS on organizations tables
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;

-- Organizations table policies
CREATE POLICY "Allow authenticated users to read organizations" ON public.organizations
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Allow organization admins to insert organizations" ON public.organizations
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Allow organization admins to update organizations" ON public.organizations
    FOR UPDATE USING (
        auth.uid() IS NOT NULL AND (
            auth.uid() = created_by OR
            EXISTS (
                SELECT 1 FROM public.organization_members om
                WHERE om.organization_id = organizations.id
                AND om.user_id = auth.uid()
                AND om.role IN ('owner', 'admin')
                AND om.status = 'active'
            )
        )
    );

CREATE POLICY "Allow organization owners to delete organizations" ON public.organizations
    FOR DELETE USING (
        auth.uid() IS NOT NULL AND (
            auth.uid() = created_by OR
            EXISTS (
                SELECT 1 FROM public.organization_members om
                WHERE om.organization_id = organizations.id
                AND om.user_id = auth.uid()
                AND om.role = 'owner'
                AND om.status = 'active'
            )
        )
    );

-- Organization members table policies
CREATE POLICY "Allow organization members to read organization members" ON public.organization_members
    FOR SELECT USING (
        auth.uid() IS NOT NULL AND (
            user_id = auth.uid() OR
            EXISTS (
                SELECT 1 FROM public.organization_members om
                WHERE om.organization_id = organization_members.organization_id
                AND om.user_id = auth.uid()
                AND om.role IN ('owner', 'admin')
                AND om.status = 'active'
            )
        )
    );

CREATE POLICY "Allow organization admins to manage members" ON public.organization_members
    FOR ALL USING (
        auth.uid() IS NOT NULL AND
        EXISTS (
            SELECT 1 FROM public.organization_members om
            WHERE om.organization_id = organization_members.organization_id
            AND om.user_id = auth.uid()
            AND om.role IN ('owner', 'admin')
            AND om.status = 'active'
        )
    );

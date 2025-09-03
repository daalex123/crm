-- CRM Settings RLS Policies
-- This script creates Row Level Security policies for crm_settings table

-- Enable RLS on crm_settings table
ALTER TABLE public.crm_settings ENABLE ROW LEVEL SECURITY;

-- CRM Settings table policies
CREATE POLICY "Allow authenticated users to read CRM settings" ON public.crm_settings
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Allow admins to update CRM settings" ON public.crm_settings
    FOR UPDATE USING (
        auth.uid() IS NOT NULL AND
        EXISTS (
            SELECT 1 FROM public.user_roles ur
            JOIN public.roles r ON ur.role_id = r.id
            WHERE ur.user_id = auth.uid()
            AND ur.is_active = true
            AND r.name IN ('super_admin', 'admin')
        )
    );

-- Note: We don't allow INSERT or DELETE on crm_settings as it's a singleton table
-- The settings are created during system setup and should only be updated

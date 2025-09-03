-- CRM Settings Database Schema
-- This script creates the crm_settings table for system-wide configuration

-- 1. CRM Settings table (singleton table - only one record)
CREATE TABLE IF NOT EXISTS public.crm_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_name VARCHAR(255) NOT NULL DEFAULT 'CRM System',
    company_logo TEXT,
    company_favicon TEXT,
    company_description TEXT,
    company_website VARCHAR(255),
    company_email VARCHAR(255),
    company_phone VARCHAR(50),
    company_address JSONB, -- Store address as JSON: {street, city, state, zipCode, country}
    social_media JSONB, -- Store social media links as JSON
    branding JSONB, -- Store branding settings as JSON
    system_settings JSONB, -- Store system settings as JSON
    email_settings JSONB, -- Store email configuration as JSON
    notification_settings JSONB, -- Store notification preferences as JSON
    security_settings JSONB, -- Store security configuration as JSON
    backup_settings JSONB, -- Store backup configuration as JSON
    integration_settings JSONB, -- Store third-party integrations as JSON
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    CONSTRAINT crm_settings_singleton CHECK (id = '00000000-0000-0000-0000-000000000001'::uuid)
);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_crm_settings_updated_at ON public.crm_settings(updated_at);

-- Create updated_at trigger for crm_settings
CREATE TRIGGER update_crm_settings_updated_at 
    BEFORE UPDATE ON public.crm_settings 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default CRM settings
INSERT INTO public.crm_settings (
    id,
    company_name,
    company_description,
    company_website,
    company_email,
    branding,
    system_settings,
    notification_settings,
    security_settings,
    backup_settings
) VALUES (
    '00000000-0000-0000-0000-000000000001'::uuid,
    'CRM System',
    'A comprehensive Customer Relationship Management system',
    'https://example.com',
    'admin@example.com',
    '{
        "primary_color": "#1890ff",
        "secondary_color": "#52c41a",
        "accent_color": "#faad14",
        "font_family": "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    }'::jsonb,
    '{
        "timezone": "UTC",
        "currency": "USD",
        "date_format": "MM/DD/YYYY",
        "time_format": "12h",
        "language": "en",
        "items_per_page": 10,
        "session_timeout": 480,
        "password_policy": {
            "min_length": 8,
            "require_uppercase": true,
            "require_lowercase": true,
            "require_numbers": true,
            "require_symbols": false
        }
    }'::jsonb,
    '{
        "email_notifications": true,
        "sms_notifications": false,
        "push_notifications": true,
        "desktop_notifications": true,
        "notification_sound": true
    }'::jsonb,
    '{
        "two_factor_auth": false,
        "ip_whitelist": [],
        "session_timeout": 480,
        "password_expiry_days": 90,
        "failed_login_attempts": 5,
        "account_lockout_duration": 30
    }'::jsonb,
    '{
        "auto_backup": true,
        "backup_frequency": "daily",
        "backup_retention_days": 30,
        "backup_location": "/backups"
    }'::jsonb
) ON CONFLICT (id) DO NOTHING;

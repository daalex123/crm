import { useBranding as useBrandingContext } from '@/contexts/branding-context';

export function useBranding() {
  return useBrandingContext();
}

// Helper hook for getting specific branding values
export function useBrandingColors() {
  const { settings } = useBranding();
  return {
    primary: settings?.branding?.primary_color || '#1890ff',
    secondary: settings?.branding?.secondary_color || '#52c41a',
    accent: settings?.branding?.accent_color || '#faad14',
  };
}

// Helper hook for getting company information
export function useCompanyInfo() {
  const { settings } = useBranding();
  return {
    name: settings?.company_name || 'CRM System',
    logo: settings?.company_logo,
    favicon: settings?.company_favicon,
    website: settings?.company_website,
    email: settings?.company_email,
    phone: settings?.company_phone,
  };
}

// Helper hook for getting system settings
export function useSystemSettings() {
  const { settings } = useBranding();
  return {
    timezone: settings?.system_settings?.timezone || 'UTC',
    currency: settings?.system_settings?.currency || 'USD',
    dateFormat: settings?.system_settings?.date_format || 'MM/DD/YYYY',
    timeFormat: settings?.system_settings?.time_format || '12h',
    language: settings?.system_settings?.language || 'en',
    itemsPerPage: settings?.system_settings?.items_per_page || 10,
  };
}

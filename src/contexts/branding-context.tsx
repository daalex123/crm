'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { CRMSettings } from '@/types';

interface BrandingContextType {
  settings: CRMSettings | null;
  loading: boolean;
  error: string | null;
  refreshSettings: () => Promise<void>;
  updateSettings: (newSettings: CRMSettings) => void;
}

const BrandingContext = createContext<BrandingContextType | undefined>(undefined);

interface BrandingProviderProps {
  children: React.ReactNode;
}

export function BrandingProvider({ children }: BrandingProviderProps) {
  const [settings, setSettings] = useState<CRMSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/crm-settings');
      if (!response.ok) {
        throw new Error('Failed to fetch CRM settings');
      }
      const data = await response.json();
      setSettings(data);
    } catch (err) {
      console.error('Error fetching CRM settings:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch settings');
      // Set default settings if fetch fails
      setSettings({
        id: 'default',
        company_name: 'CRM System',
        company_logo: undefined,
        company_favicon: undefined,
        branding: {
          primary_color: '#1890ff',
          secondary_color: '#52c41a',
          accent_color: '#faad14',
          font_family: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif'
        },
        system_settings: {
          timezone: 'UTC',
          currency: 'USD',
          date_format: 'MM/DD/YYYY',
          time_format: '12h',
          language: 'en',
          items_per_page: 10,
          session_timeout: 480,
          password_policy: {
            min_length: 8,
            require_uppercase: true,
            require_lowercase: true,
            require_numbers: true,
            require_symbols: false
          }
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        updated_by: 'system'
      });
    } finally {
      setLoading(false);
    }
  };

  const refreshSettings = async () => {
    await fetchSettings();
  };

  const updateSettings = (newSettings: CRMSettings) => {
    setSettings(newSettings);
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Update favicon when settings change
  useEffect(() => {
    if (settings?.company_favicon) {
      const link = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
      if (link) {
        link.href = settings.company_favicon;
      } else {
        const newLink = document.createElement('link');
        newLink.rel = 'icon';
        newLink.href = settings.company_favicon;
        document.head.appendChild(newLink);
      }
    }
  }, [settings?.company_favicon]);

  // Update document title when settings change
  useEffect(() => {
    if (settings?.company_name) {
      document.title = settings.company_name;
    }
  }, [settings?.company_name]);

  // Apply CSS custom properties for branding
  useEffect(() => {
    if (settings?.branding) {
      const root = document.documentElement;
      root.style.setProperty('--primary-color', settings.branding.primary_color);
      root.style.setProperty('--secondary-color', settings.branding.secondary_color);
      root.style.setProperty('--accent-color', settings.branding.accent_color);
      root.style.setProperty('--font-family', settings.branding.font_family);
    }
  }, [settings?.branding]);

  const value: BrandingContextType = {
    settings,
    loading,
    error,
    refreshSettings,
    updateSettings
  };

  return (
    <BrandingContext.Provider value={value}>
      {children}
    </BrandingContext.Provider>
  );
}

export function useBranding() {
  const context = useContext(BrandingContext);
  if (context === undefined) {
    throw new Error('useBranding must be used within a BrandingProvider');
  }
  return context;
}

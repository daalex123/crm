'use client';

import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { AuthGuard } from '@/components/auth/auth-guard';
import { useBranding } from '@/contexts/branding-context';
import { CRMSettingsForm } from '@/components/settings/crm-settings-form';
import { CRMSettings } from '@/types';
import { 
  Card, 
  Typography, 
  message, 
  Spin,
  Alert,
  Space,
  Button,
  Divider
} from 'antd';
import { 
  SettingOutlined,
  ReloadOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

export default function CRMSettingsPage() {
  const [settings, setSettings] = useState<CRMSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { updateSettings } = useBranding();

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/crm-settings');
      if (!response.ok) {
        throw new Error('Failed to fetch CRM settings');
      }
      const data = await response.json();
      setSettings(data);
    } catch (error) {
      console.error('Error fetching CRM settings:', error);
      message.error('Failed to fetch CRM settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (settingsData: CRMSettings) => {
    try {
      setSaving(true);
      const response = await fetch('/api/crm-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settingsData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update CRM settings');
      }

      const updatedSettings = await response.json();
      setSettings(updatedSettings);
      updateSettings(updatedSettings); // Update the branding context
      message.success({
        content: 'CRM settings updated successfully! Your changes have been applied and are now live.',
        duration: 4,
        style: {
          marginTop: '20vh',
        },
      });
    } catch (error) {
      console.error('Error saving CRM settings:', error);
      message.error(error instanceof Error ? error.message : 'Failed to save CRM settings');
    } finally {
      setSaving(false);
    }
  };

  const handleRefresh = () => {
    fetchSettings();
  };

  if (loading) {
    return (
      <AuthGuard>
        <MainLayout>
            <div style={{ padding: '24px', textAlign: 'center' }}>
              <Spin size="large" />
              <div style={{ marginTop: 16 }}>
                <Text>Loading CRM settings...</Text>
              </div>
            </div>
          </MainLayout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <MainLayout>
          <div style={{ padding: '24px' }}>
            {/* Header */}
            <div style={{ marginBottom: '24px' }}>
              <Space align="center" style={{ marginBottom: 8 }}>
                <SettingOutlined style={{ fontSize: 24, color: '#1890ff' }} />
                <Title level={2} style={{ margin: 0 }}>
                  CRM Settings
                </Title>
              </Space>
              <Text type="secondary">
                Configure your CRM system settings including company information, branding, and system preferences
              </Text>
            </div>

            {/* Info Alert */}
            <Alert
              message="Settings Information"
              description="Changes to these settings will affect the entire CRM system. Please review all changes carefully before saving."
              type="info"
              icon={<InfoCircleOutlined />}
              showIcon
              style={{ marginBottom: 24 }}
            />

            {/* Settings Form */}
            <Card>
                <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Title level={4} style={{ margin: 0 }}>
                    System Configuration
                  </Title>
                  <Button 
                    icon={<ReloadOutlined />}
                    onClick={handleRefresh}
                    disabled={saving}
                  >
                    Refresh
                  </Button>
                </div>
                
                <Divider />
                
                {settings ? (
                  <CRMSettingsForm
                    settings={settings}
                    onSave={handleSave}
                    loading={saving}
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <Text type="secondary">No settings found. Please contact your administrator.</Text>
                  </div>
                )}
              </Card>

            {/* Read-only view for users without update permission */}
              {!settings ? (
                <Card>
                  <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <Text type="secondary">No settings found. Please contact your administrator.</Text>
                  </div>
                </Card>
              ) : (
                <Card title="Current Settings (Read Only)">
                  <div style={{ marginBottom: 16 }}>
                    <Text strong>Company Name: </Text>
                    <Text>{settings.company_name}</Text>
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <Text strong>Website: </Text>
                    <Text>{settings.company_website || 'Not set'}</Text>
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <Text strong>Contact Email: </Text>
                    <Text>{settings.company_email || 'Not set'}</Text>
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <Text strong>Timezone: </Text>
                    <Text>{settings.system_settings?.timezone || 'UTC'}</Text>
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <Text strong>Currency: </Text>
                    <Text>{settings.system_settings?.currency || 'USD'}</Text>
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <Text strong>Language: </Text>
                    <Text>{settings.system_settings?.language || 'English'}</Text>
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <Text strong>Last Updated: </Text>
                    <Text>{new Date(settings.updated_at).toLocaleString()}</Text>
                  </div>
                  {settings.updated_by && (
                    <div>
                      <Text strong>Updated By: </Text>
                      <Text>{settings.updated_by}</Text>
                    </div>
                  )}
                </Card>
              )}
          </div>
        </MainLayout>
    </AuthGuard>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { 
  Form, 
  Input, 
  Select, 
  Button, 
  Space, 
  Typography, 
  Row,
  Col,
  Switch,
  InputNumber,
  Card,
  ColorPicker
} from 'antd';
import { 
  SaveOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { CRMSettings } from '@/types';
import { BrandingPreview } from './branding-preview';

const { Option } = Select;
const { TextArea } = Input;

interface CRMSettingsFormProps {
  settings?: CRMSettings;
  onSave: (data: CRMSettings) => void;
  loading?: boolean;
  showPreview?: boolean;
}

export function CRMSettingsForm({ 
  settings, 
  onSave, 
  loading = false,
  showPreview = true
}: CRMSettingsFormProps) {
  const [form] = Form.useForm();

  // Helper function to normalize color values
  const normalizeColor = (color: unknown): string => {
    if (typeof color === 'string') {
      // Ensure it's a valid hex color
      if (color.startsWith('#')) {
        return color;
      }
      return '#1890ff'; // Default fallback for invalid strings
    }
    if (color && typeof color === 'object') {
      // Handle color objects from ColorPicker
      if (typeof (color as any).toHexString === 'function') {
        return (color as any).toHexString();
      }
      if ((color as any).hex) {
        return (color as any).hex;
      }
      // Handle metaColor objects
      if ((color as any).metaColor) {
        const metaColor = (color as any).metaColor;
        if (metaColor.r !== undefined && metaColor.g !== undefined && metaColor.b !== undefined) {
          const r = Math.round(metaColor.r * 255);
          const g = Math.round(metaColor.g * 255);
          const b = Math.round(metaColor.b * 255);
          return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
        }
      }
    }
    return '#1890ff'; // Default fallback
  };

  useEffect(() => {
    if (settings) {
      form.setFieldsValue({
        ...settings,
        // Flatten address object
        street: settings.company_address?.street,
        city: settings.company_address?.city,
        state: settings.company_address?.state,
        zipCode: settings.company_address?.zipCode,
        country: settings.company_address?.country,
        // Flatten social media object
        facebook: settings.social_media?.facebook,
        twitter: settings.social_media?.twitter,
        linkedin: settings.social_media?.linkedin,
        instagram: settings.social_media?.instagram,
        // Flatten branding object - ensure colors are hex strings
        primary_color: normalizeColor(settings.branding?.primary_color),
        secondary_color: normalizeColor(settings.branding?.secondary_color),
        accent_color: normalizeColor(settings.branding?.accent_color),
        font_family: settings.branding?.font_family,
        // Flatten system settings
        timezone: settings.system_settings?.timezone,
        currency: settings.system_settings?.currency,
        date_format: settings.system_settings?.date_format,
        time_format: settings.system_settings?.time_format,
        language: settings.system_settings?.language,
        items_per_page: settings.system_settings?.items_per_page,
        session_timeout: settings.system_settings?.session_timeout,
        password_min_length: settings.system_settings?.password_policy?.min_length,
        password_require_uppercase: settings.system_settings?.password_policy?.require_uppercase,
        password_require_lowercase: settings.system_settings?.password_policy?.require_lowercase,
        password_require_numbers: settings.system_settings?.password_policy?.require_numbers,
        password_require_symbols: settings.system_settings?.password_policy?.require_symbols,
        // Flatten notification settings
        email_notifications: settings.notification_settings?.email_notifications,
        sms_notifications: settings.notification_settings?.sms_notifications,
        push_notifications: settings.notification_settings?.push_notifications,
        desktop_notifications: settings.notification_settings?.desktop_notifications,
        notification_sound: settings.notification_settings?.notification_sound,
        // Flatten security settings
        two_factor_auth: settings.security_settings?.two_factor_auth,
        password_expiry_days: settings.security_settings?.password_expiry_days,
        failed_login_attempts: settings.security_settings?.failed_login_attempts,
        account_lockout_duration: settings.security_settings?.account_lockout_duration,
        // Flatten backup settings
        auto_backup: settings.backup_settings?.auto_backup,
        backup_frequency: settings.backup_settings?.backup_frequency,
        backup_retention_days: settings.backup_settings?.backup_retention_days,
        backup_location: settings.backup_settings?.backup_location,
        // Flatten integration settings
        google_analytics_id: settings.integration_settings?.google_analytics_id,
        facebook_pixel_id: settings.integration_settings?.facebook_pixel_id,
        google_maps_api_key: settings.integration_settings?.google_maps_api_key,
        stripe_public_key: settings.integration_settings?.stripe_public_key,
        stripe_secret_key: settings.integration_settings?.stripe_secret_key,
      });
    }
  }, [settings, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      // Reconstruct the data structure
      const settingsData = {
        id: settings?.id || 'temp-id',
        created_at: settings?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
        updated_by: settings?.updated_by || '',
        company_name: values.company_name,
        company_logo: values.company_logo,
        company_favicon: values.company_favicon,
        company_description: values.company_description,
        company_website: values.company_website,
        company_email: values.company_email,
        company_phone: values.company_phone,
        company_address: values.street || values.city || values.state || values.zipCode || values.country ? {
          street: values.street || '',
          city: values.city || '',
          state: values.state || '',
          zipCode: values.zipCode || '',
          country: values.country || ''
        } : undefined,
        social_media: {
          facebook: values.facebook,
          twitter: values.twitter,
          linkedin: values.linkedin,
          instagram: values.instagram
        },
        branding: {
          primary_color: normalizeColor(values.primary_color) || '#1890ff',
          secondary_color: normalizeColor(values.secondary_color) || '#52c41a',
          accent_color: normalizeColor(values.accent_color) || '#faad14',
          font_family: values.font_family || 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif'
        },
        system_settings: {
          timezone: values.timezone || 'UTC',
          currency: values.currency || 'USD',
          date_format: values.date_format || 'MM/DD/YYYY',
          time_format: values.time_format || '12h',
          language: values.language || 'en',
          items_per_page: values.items_per_page || 10,
          session_timeout: values.session_timeout || 480,
          password_policy: {
            min_length: values.password_min_length || 8,
            require_uppercase: values.password_require_uppercase ?? true,
            require_lowercase: values.password_require_lowercase ?? true,
            require_numbers: values.password_require_numbers ?? true,
            require_symbols: values.password_require_symbols ?? false
          }
        },
        notification_settings: {
          email_notifications: values.email_notifications ?? true,
          sms_notifications: values.sms_notifications ?? false,
          push_notifications: values.push_notifications ?? true,
          desktop_notifications: values.desktop_notifications ?? true,
          notification_sound: values.notification_sound ?? true
        },
        security_settings: {
          two_factor_auth: values.two_factor_auth ?? false,
          ip_whitelist: [],
          session_timeout: values.session_timeout || 480,
          password_expiry_days: values.password_expiry_days || 90,
          failed_login_attempts: values.failed_login_attempts || 5,
          account_lockout_duration: values.account_lockout_duration || 30
        },
        backup_settings: {
          auto_backup: values.auto_backup ?? true,
          backup_frequency: values.backup_frequency || 'daily',
          backup_retention_days: values.backup_retention_days || 30,
          backup_location: values.backup_location || '/backups'
        },
        integration_settings: {
          google_analytics_id: values.google_analytics_id,
          facebook_pixel_id: values.facebook_pixel_id,
          google_maps_api_key: values.google_maps_api_key,
          stripe_public_key: values.stripe_public_key,
          stripe_secret_key: values.stripe_secret_key
        }
      };

      onSave(settingsData);
    } catch (error) {
      console.error('Form validation failed:', error);
    }
  };

  const handleReset = () => {
    form.resetFields();
  };

  // Get current form values for preview
  const [previewData, setPreviewData] = useState(settings);

  const handleFormChange = () => {
    const values = form.getFieldsValue();
    setPreviewData({
      ...settings,
      id: settings?.id || 'temp-id',
      created_at: settings?.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
      updated_by: settings?.updated_by || '',
      company_name: values.company_name || settings?.company_name,
      company_logo: values.company_logo || settings?.company_logo,
      company_website: values.company_website || settings?.company_website,
      company_email: values.company_email || settings?.company_email,
      company_phone: values.company_phone || settings?.company_phone,
      branding: {
        primary_color: normalizeColor(values.primary_color) || normalizeColor(settings?.branding?.primary_color),
        secondary_color: normalizeColor(values.secondary_color) || normalizeColor(settings?.branding?.secondary_color),
        accent_color: normalizeColor(values.accent_color) || normalizeColor(settings?.branding?.accent_color),
        font_family: values.font_family || settings?.branding?.font_family,
      }
    });
  };

  return (
    <div>
      {showPreview && previewData && (
        <BrandingPreview settings={previewData} />
      )}
      
      <Form
        form={form}
        layout="vertical"
        size="large"
        onFinish={handleSubmit}
        onValuesChange={handleFormChange}
        initialValues={{
          primary_color: '#1890ff',
          secondary_color: '#52c41a',
          accent_color: '#faad14',
          font_family: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif',
          timezone: 'UTC',
          currency: 'USD',
          date_format: 'MM/DD/YYYY',
          time_format: '12h',
          language: 'en',
          items_per_page: 10,
          session_timeout: 480,
          password_min_length: 8,
          password_require_uppercase: true,
          password_require_lowercase: true,
          password_require_numbers: true,
          password_require_symbols: false,
          email_notifications: true,
          sms_notifications: false,
          push_notifications: true,
          desktop_notifications: true,
          notification_sound: true,
          two_factor_auth: false,
          password_expiry_days: 90,
          failed_login_attempts: 5,
          account_lockout_duration: 30,
          auto_backup: true,
          backup_frequency: 'daily',
          backup_retention_days: 30,
          backup_location: 'cloud'
        }}
      >
      {/* Company Information */}
      <Card title="Company Information" style={{ marginBottom: 24 }}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="company_name"
              label="Company Name"
              rules={[
                { required: true, message: 'Please enter company name' },
                { min: 2, message: 'Name must be at least 2 characters' },
                { max: 255, message: 'Name must be less than 255 characters' }
              ]}
            >
              <Input placeholder="Enter company name" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="company_website"
              label="Website"
              rules={[
                { type: 'url', message: 'Please enter a valid URL' }
              ]}
            >
              <Input placeholder="https://example.com" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="company_description"
          label="Company Description"
          rules={[
            { max: 1000, message: 'Description must be less than 1000 characters' }
          ]}
        >
          <TextArea rows={3} placeholder="Enter company description" />
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="company_email"
              label="Contact Email"
              rules={[
                { type: 'email', message: 'Please enter a valid email' }
              ]}
            >
              <Input placeholder="contact@example.com" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="company_phone"
              label="Contact Phone"
            >
              <Input placeholder="+1 (555) 123-4567" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="company_logo"
              label="Company Logo URL"
              rules={[
                { type: 'url', message: 'Please enter a valid URL' }
              ]}
            >
              <Input placeholder="https://example.com/logo.png" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="company_favicon"
              label="Favicon URL"
              rules={[
                { type: 'url', message: 'Please enter a valid URL' }
              ]}
            >
              <Input placeholder="https://example.com/favicon.ico" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      {/* Address Information */}
      <Card title="Address Information" style={{ marginBottom: 24 }}>
        <Form.Item
          name="street"
          label="Street Address"
        >
          <Input placeholder="123 Main Street" />
        </Form.Item>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              name="city"
              label="City"
            >
              <Input placeholder="New York" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="state"
              label="State/Province"
            >
              <Input placeholder="NY" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="zipCode"
              label="ZIP/Postal Code"
            >
              <Input placeholder="10001" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="country"
          label="Country"
        >
          <Input placeholder="United States" />
        </Form.Item>
      </Card>

      {/* Social Media */}
      <Card title="Social Media Links" style={{ marginBottom: 24 }}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="facebook"
              label="Facebook"
              rules={[
                { type: 'url', message: 'Please enter a valid URL' }
              ]}
            >
              <Input placeholder="https://facebook.com/yourcompany" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="twitter"
              label="Twitter"
              rules={[
                { type: 'url', message: 'Please enter a valid URL' }
              ]}
            >
              <Input placeholder="https://twitter.com/yourcompany" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="linkedin"
              label="LinkedIn"
              rules={[
                { type: 'url', message: 'Please enter a valid URL' }
              ]}
            >
              <Input placeholder="https://linkedin.com/company/yourcompany" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="instagram"
              label="Instagram"
              rules={[
                { type: 'url', message: 'Please enter a valid URL' }
              ]}
            >
              <Input placeholder="https://instagram.com/yourcompany" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      {/* Branding */}
      <Card title="Branding & Appearance" style={{ marginBottom: 24 }}>
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              name="primary_color"
              label="Primary Color"
            >
              <ColorPicker 
                showText 
                format="hex"
                presets={[
                  { label: 'Recommended', colors: ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#13c2c2'] }
                ]}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="secondary_color"
              label="Secondary Color"
            >
              <ColorPicker 
                showText 
                format="hex"
                presets={[
                  { label: 'Recommended', colors: ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#13c2c2'] }
                ]}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="accent_color"
              label="Accent Color"
            >
              <ColorPicker 
                showText 
                format="hex"
                presets={[
                  { label: 'Recommended', colors: ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#13c2c2'] }
                ]}
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="font_family"
          label="Font Family"
        >
          <Select placeholder="Select font family">
            <Option value="Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif">Inter</Option>
            <Option value="Roboto, sans-serif">Roboto</Option>
            <Option value="Open Sans, sans-serif">Open Sans</Option>
            <Option value="Lato, sans-serif">Lato</Option>
            <Option value="Montserrat, sans-serif">Montserrat</Option>
            <Option value="Poppins, sans-serif">Poppins</Option>
          </Select>
        </Form.Item>
      </Card>

      {/* System Settings */}
      <Card title="System Settings" style={{ marginBottom: 24 }}>
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              name="timezone"
              label="Timezone"
            >
              <Select placeholder="Select timezone">
                <Option value="UTC">UTC</Option>
                <Option value="America/New_York">Eastern Time</Option>
                <Option value="America/Chicago">Central Time</Option>
                <Option value="America/Denver">Mountain Time</Option>
                <Option value="America/Los_Angeles">Pacific Time</Option>
                <Option value="Europe/London">London</Option>
                <Option value="Europe/Paris">Paris</Option>
                <Option value="Asia/Tokyo">Tokyo</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="currency"
              label="Currency"
            >
              <Select placeholder="Select currency">
                <Option value="USD">USD ($)</Option>
                <Option value="EUR">EUR (€)</Option>
                <Option value="GBP">GBP (£)</Option>
                <Option value="JPY">JPY (¥)</Option>
                <Option value="CAD">CAD (C$)</Option>
                <Option value="AUD">AUD (A$)</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="language"
              label="Language"
            >
              <Select placeholder="Select language">
                <Option value="en">English</Option>
                <Option value="es">Spanish</Option>
                <Option value="fr">French</Option>
                <Option value="de">German</Option>
                <Option value="it">Italian</Option>
                <Option value="pt">Portuguese</Option>
                <Option value="zh">Chinese</Option>
                <Option value="ja">Japanese</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              name="date_format"
              label="Date Format"
            >
              <Select placeholder="Select date format">
                <Option value="MM/DD/YYYY">MM/DD/YYYY</Option>
                <Option value="DD/MM/YYYY">DD/MM/YYYY</Option>
                <Option value="YYYY-MM-DD">YYYY-MM-DD</Option>
                <Option value="DD-MM-YYYY">DD-MM-YYYY</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="time_format"
              label="Time Format"
            >
              <Select placeholder="Select time format">
                <Option value="12h">12 Hour (AM/PM)</Option>
                <Option value="24h">24 Hour</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="items_per_page"
              label="Items Per Page"
            >
              <InputNumber min={5} max={100} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="session_timeout"
          label="Session Timeout (minutes)"
        >
          <InputNumber min={30} max={1440} style={{ width: '100%' }} />
        </Form.Item>
      </Card>

      {/* Password Policy */}
      <Card title="Password Policy" style={{ marginBottom: 24 }}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="password_min_length"
              label="Minimum Password Length"
            >
              <InputNumber min={6} max={32} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={6}>
            <Form.Item
              name="password_require_uppercase"
              label="Require Uppercase"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item
              name="password_require_lowercase"
              label="Require Lowercase"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item
              name="password_require_numbers"
              label="Require Numbers"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item
              name="password_require_symbols"
              label="Require Symbols"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      {/* Notification Settings */}
      <Card title="Notification Settings" style={{ marginBottom: 24 }}>
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              name="email_notifications"
              label="Email Notifications"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="sms_notifications"
              label="SMS Notifications"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="push_notifications"
              label="Push Notifications"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="desktop_notifications"
              label="Desktop Notifications"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="notification_sound"
              label="Notification Sound"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      {/* Security Settings */}
      <Card title="Security Settings" style={{ marginBottom: 24 }}>
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              name="two_factor_auth"
              label="Two-Factor Authentication"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="password_expiry_days"
              label="Password Expiry (days)"
            >
              <InputNumber min={30} max={365} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="failed_login_attempts"
              label="Max Failed Login Attempts"
            >
              <InputNumber min={3} max={10} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="account_lockout_duration"
          label="Account Lockout Duration (minutes)"
        >
          <InputNumber min={5} max={1440} style={{ width: '100%' }} />
        </Form.Item>
      </Card>

      {/* Backup Settings */}
      <Card title="Backup Settings" style={{ marginBottom: 24 }}>
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              name="auto_backup"
              label="Automatic Backup"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="backup_frequency"
              label="Backup Frequency"
            >
              <Select placeholder="Select frequency">
                <Option value="daily">Daily</Option>
                <Option value="weekly">Weekly</Option>
                <Option value="monthly">Monthly</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="backup_retention_days"
              label="Retention Period (days)"
            >
              <InputNumber min={7} max={365} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="backup_location"
          label="Backup Location"
        >
          <Input placeholder="/backups" />
        </Form.Item>
      </Card>

      {/* Integration Settings */}
      <Card title="Third-Party Integrations" style={{ marginBottom: 24 }}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="google_analytics_id"
              label="Google Analytics ID"
            >
              <Input placeholder="GA-XXXXXXXXX-X" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="facebook_pixel_id"
              label="Facebook Pixel ID"
            >
              <Input placeholder="123456789012345" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="google_maps_api_key"
              label="Google Maps API Key"
            >
              <Input.Password placeholder="Enter API key" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="stripe_public_key"
              label="Stripe Public Key"
            >
              <Input.Password placeholder="pk_test_..." />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="stripe_secret_key"
          label="Stripe Secret Key"
        >
          <Input.Password placeholder="sk_test_..." />
        </Form.Item>
      </Card>

      {/* Form Actions */}
      <div style={{ textAlign: 'right', marginTop: 24 }}>
        <Space>
          <Button 
            icon={<ReloadOutlined />}
            onClick={handleReset}
          >
            Reset
          </Button>
          <Button 
            type="primary" 
            htmlType="submit"
            icon={<SaveOutlined />}
            loading={loading}
          >
            Save Settings
          </Button>
        </Space>
      </div>
      </Form>
    </div>
  );
}

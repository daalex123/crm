'use client';

import { Card, Typography, Space, Button } from 'antd';
import { 
  SettingOutlined,
  GlobalOutlined,
  MailOutlined,
  PhoneOutlined
} from '@ant-design/icons';

const { Text } = Typography;

interface BrandingPreviewProps {
  settings: {
    company_name?: string;
    company_logo?: string;
    company_website?: string;
    company_email?: string;
    company_phone?: string;
    branding?: {
      primary_color?: string;
      secondary_color?: string;
      accent_color?: string;
      font_family?: string;
    };
  };
}

export function BrandingPreview({ settings }: BrandingPreviewProps) {
  return (
    <Card 
      title={
        <Space>
          <SettingOutlined />
          <span>Branding Preview</span>
        </Space>
      }
      style={{ marginBottom: 24 }}
    >
      <div style={{ 
        border: '1px solid #d9d9d9', 
        borderRadius: 8, 
        padding: 24,
        background: '#fafafa'
      }}>
        {/* Header Preview */}
        <div style={{ 
          background: '#001529', 
          color: 'white', 
          padding: '16px 24px', 
          borderRadius: 8,
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 12
        }}>
          {settings.company_logo && (
            <img 
              src={settings.company_logo} 
              alt={settings.company_name || 'Company'} 
              style={{ 
                height: 32, 
                width: 32, 
                objectFit: 'contain',
                borderRadius: 4
              }} 
            />
          )}
          <span style={{ fontSize: 18, fontWeight: 'bold' }}>
            {settings.company_name || 'Your Company Name'}
          </span>
        </div>

        {/* Color Preview */}
        <div style={{ marginBottom: 16 }}>
          <Text strong style={{ display: 'block', marginBottom: 8 }}>Brand Colors:</Text>
          <Space wrap>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div 
                style={{ 
                  width: 20, 
                  height: 20, 
                  backgroundColor: settings.branding?.primary_color || '#1890ff',
                  borderRadius: 4,
                  border: '1px solid #d9d9d9'
                }} 
              />
              <Text>Primary</Text>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div 
                style={{ 
                  width: 20, 
                  height: 20, 
                  backgroundColor: settings.branding?.secondary_color || '#52c41a',
                  borderRadius: 4,
                  border: '1px solid #d9d9d9'
                }} 
              />
              <Text>Secondary</Text>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div 
                style={{ 
                  width: 20, 
                  height: 20, 
                  backgroundColor: settings.branding?.accent_color || '#faad14',
                  borderRadius: 4,
                  border: '1px solid #d9d9d9'
                }} 
              />
              <Text>Accent</Text>
            </div>
          </Space>
        </div>

        {/* Button Preview */}
        <div style={{ marginBottom: 16 }}>
          <Text strong style={{ display: 'block', marginBottom: 8 }}>Button Styles:</Text>
          <Space>
            <Button 
              type="primary"
              style={{ 
                backgroundColor: settings.branding?.primary_color,
                borderColor: settings.branding?.primary_color
              }}
            >
              Primary Button
            </Button>
            <Button 
              style={{ 
                color: settings.branding?.secondary_color,
                borderColor: settings.branding?.secondary_color
              }}
            >
              Secondary Button
            </Button>
          </Space>
        </div>

        {/* Contact Info Preview */}
        <div>
          <Text strong style={{ display: 'block', marginBottom: 8 }}>Contact Information:</Text>
          <Space direction="vertical" size="small">
            {settings.company_website && (
              <Space>
                <GlobalOutlined />
                <Text>{settings.company_website}</Text>
              </Space>
            )}
            {settings.company_email && (
              <Space>
                <MailOutlined />
                <Text>{settings.company_email}</Text>
              </Space>
            )}
            {settings.company_phone && (
              <Space>
                <PhoneOutlined />
                <Text>{settings.company_phone}</Text>
              </Space>
            )}
          </Space>
        </div>
      </div>
    </Card>
  );
}

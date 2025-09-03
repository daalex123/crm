'use client';

import { 
  Card, 
  Descriptions, 
  Tag, 
  Button, 
  Space, 
  Typography, 
  Row,
  Col,
  Avatar,
  Divider
} from 'antd';
import { 
  EditOutlined,
  GlobalOutlined,
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  TeamOutlined,
  SettingOutlined
} from '@ant-design/icons';
import { Organization } from '@/types';

const { Title, Text } = Typography;

interface OrganizationDetailsProps {
  organization: Organization;
  onEdit?: () => void;
}

export function OrganizationDetails({ 
  organization, 
  onEdit
}: OrganizationDetailsProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'green';
      case 'inactive': return 'orange';
      case 'suspended': return 'red';
      default: return 'default';
    }
  };

  const getSizeColor = (size: string) => {
    switch (size) {
      case 'startup': return 'blue';
      case 'small': return 'green';
      case 'medium': return 'orange';
      case 'large': return 'purple';
      case 'enterprise': return 'red';
      default: return 'default';
    }
  };

  const formatAddress = (address?: any) => {
    if (!address) return 'Not provided';
    
    const parts = [
      address.street,
      address.city,
      address.state,
      address.zipCode,
      address.country
    ].filter(Boolean);
    
    return parts.length > 0 ? parts.join(', ') : 'Not provided';
  };

  return (
    <div>
      {/* Organization Header */}
      <Card>
        <Row justify="space-between" align="top">
          <Col flex="auto">
            <Space align="center" style={{ marginBottom: 16 }}>
              {organization.logo_url ? (
                <Avatar size={64} src={organization.logo_url} />
              ) : (
                <Avatar size={64} icon={<TeamOutlined />} />
              )}
              <div>
                <Title level={2} style={{ margin: 0 }}>
                  {organization.name}
                </Title>
                <Space style={{ marginTop: 8 }}>
                  <Tag color={getStatusColor(organization.status)}>
                    {organization.status.charAt(0).toUpperCase() + organization.status.slice(1)}
                  </Tag>
                  {organization.size && (
                    <Tag color={getSizeColor(organization.size)}>
                      {organization.size.charAt(0).toUpperCase() + organization.size.slice(1)}
                    </Tag>
                  )}
                  {organization.industry && (
                    <Tag color="blue">{organization.industry}</Tag>
                  )}
                </Space>
              </div>
            </Space>
            
            {organization.description && (
              <div style={{ marginTop: 16 }}>
                <Text>{organization.description}</Text>
              </div>
            )}
          </Col>
          <Col>
            {onEdit && (
              <Button 
                type="primary" 
                icon={<EditOutlined />}
                onClick={onEdit}
              >
                Edit Organization
              </Button>
            )}
          </Col>
        </Row>
      </Card>

      {/* Contact Information */}
      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={12}>
          <Card title="Contact Information" size="small">
            <Space direction="vertical" style={{ width: '100%' }}>
              {organization.website && (
                <Space>
                  <GlobalOutlined />
                  <a href={organization.website} target="_blank" rel="noopener noreferrer">
                    {organization.website}
                  </a>
                </Space>
              )}
              {organization.email && (
                <Space>
                  <MailOutlined />
                  <Text>{organization.email}</Text>
                </Space>
              )}
              {organization.phone && (
                <Space>
                  <PhoneOutlined />
                  <Text>{organization.phone}</Text>
                </Space>
              )}
              <Space>
                <EnvironmentOutlined />
                <Text>{formatAddress(organization.address)}</Text>
              </Space>
            </Space>
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Organization Details" size="small">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Created">
                {new Date(organization.created_at).toLocaleDateString()}
              </Descriptions.Item>
              <Descriptions.Item label="Last Updated">
                {new Date(organization.updated_at).toLocaleDateString()}
              </Descriptions.Item>
              {organization.created_by_user && (
                <Descriptions.Item label="Created By">
                  {organization.created_by_user.full_name || organization.created_by_user.email}
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>
        </Col>
      </Row>

      {/* Settings Overview */}
      {organization.settings && (
        <Card title="Settings Overview" style={{ marginTop: 16 }}>
          <Row gutter={[16, 16]}>
            <Col span={8}>
              <div>
                <Text strong>Timezone</Text>
                <br />
                <Text type="secondary">{organization.settings.timezone || 'UTC'}</Text>
              </div>
            </Col>
            <Col span={8}>
              <div>
                <Text strong>Currency</Text>
                <br />
                <Text type="secondary">{organization.settings.currency || 'USD'}</Text>
              </div>
            </Col>
            <Col span={8}>
              <div>
                <Text strong>Language</Text>
                <br />
                <Text type="secondary">{organization.settings.language || 'English'}</Text>
              </div>
            </Col>
            <Col span={8}>
              <div>
                <Text strong>Date Format</Text>
                <br />
                <Text type="secondary">{organization.settings.date_format || 'MM/DD/YYYY'}</Text>
              </div>
            </Col>
            <Col span={8}>
              <div>
                <Text strong>Time Format</Text>
                <br />
                <Text type="secondary">{organization.settings.time_format === '24h' ? '24 Hour' : '12 Hour (AM/PM)'}</Text>
              </div>
            </Col>
          </Row>

          <Divider />

          {/* Notifications */}
          <div style={{ marginBottom: 16 }}>
            <Title level={5}>Notifications</Title>
            <Row gutter={16}>
              <Col span={8}>
                <Space>
                  <Tag color={organization.settings.notifications?.email ? 'green' : 'red'}>
                    Email
                  </Tag>
                  <Text type="secondary">
                    {organization.settings.notifications?.email ? 'Enabled' : 'Disabled'}
                  </Text>
                </Space>
              </Col>
              <Col span={8}>
                <Space>
                  <Tag color={organization.settings.notifications?.sms ? 'green' : 'red'}>
                    SMS
                  </Tag>
                  <Text type="secondary">
                    {organization.settings.notifications?.sms ? 'Enabled' : 'Disabled'}
                  </Text>
                </Space>
              </Col>
              <Col span={8}>
                <Space>
                  <Tag color={organization.settings.notifications?.push ? 'green' : 'red'}>
                    Push
                  </Tag>
                  <Text type="secondary">
                    {organization.settings.notifications?.push ? 'Enabled' : 'Disabled'}
                  </Text>
                </Space>
              </Col>
            </Row>
          </div>

          {/* Features */}
          <div>
            <Title level={5}>Enabled Features</Title>
            <Row gutter={16}>
              <Col span={8}>
                <Space>
                  <Tag color={organization.settings.features?.projects ? 'green' : 'red'}>
                    Projects
                  </Tag>
                </Space>
              </Col>
              <Col span={8}>
                <Space>
                  <Tag color={organization.settings.features?.tasks ? 'green' : 'red'}>
                    Tasks
                  </Tag>
                </Space>
              </Col>
              <Col span={8}>
                <Space>
                  <Tag color={organization.settings.features?.time_tracking ? 'green' : 'red'}>
                    Time Tracking
                  </Tag>
                </Space>
              </Col>
              <Col span={8}>
                <Space>
                  <Tag color={organization.settings.features?.file_management ? 'green' : 'red'}>
                    File Management
                  </Tag>
                </Space>
              </Col>
              <Col span={8}>
                <Space>
                  <Tag color={organization.settings.features?.reporting ? 'green' : 'red'}>
                    Reporting
                  </Tag>
                </Space>
              </Col>
            </Row>
          </div>
        </Card>
      )}
    </div>
  );
}

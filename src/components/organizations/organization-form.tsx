'use client';

import { useEffect } from 'react';
import { 
  Modal, 
  Form, 
  Input, 
  Select, 
  Button, 
  Space, 
  Typography, 
  Row,
  Col,
  Switch,
  Divider
} from 'antd';
import { Organization } from '@/types';

const { Option } = Select;
const { Title, Text } = Typography;
const { TextArea } = Input;

interface OrganizationFormProps {
  organization?: Organization;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  loading?: boolean;
}

export function OrganizationForm({ 
  organization, 
  isOpen, 
  onClose, 
  onSubmit, 
  loading = false 
}: OrganizationFormProps) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (isOpen) {
      if (organization) {
        form.setFieldsValue({
          ...organization,
          // Flatten address object
          street: organization.address?.street,
          city: organization.address?.city,
          state: organization.address?.state,
          zipCode: organization.address?.zipCode,
          country: organization.address?.country,
          // Flatten settings object
          timezone: organization.settings?.timezone,
          currency: organization.settings?.currency,
          date_format: organization.settings?.date_format,
          time_format: organization.settings?.time_format,
          language: organization.settings?.language,
          email_notifications: organization.settings?.notifications?.email,
          sms_notifications: organization.settings?.notifications?.sms,
          push_notifications: organization.settings?.notifications?.push,
          projects_feature: organization.settings?.features?.projects,
          tasks_feature: organization.settings?.features?.tasks,
          time_tracking_feature: organization.settings?.features?.time_tracking,
          file_management_feature: organization.settings?.features?.file_management,
          reporting_feature: organization.settings?.features?.reporting,
        });
      } else {
        form.resetFields();
      }
    }
  }, [isOpen, organization, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      // Reconstruct the data structure
      const organizationData = {
        name: values.name,
        description: values.description,
        website: values.website,
        email: values.email,
        phone: values.phone,
        industry: values.industry,
        size: values.size,
        logo_url: values.logo_url,
        status: values.status || 'active',
        address: values.street || values.city || values.state || values.zipCode || values.country ? {
          street: values.street || '',
          city: values.city || '',
          state: values.state || '',
          zipCode: values.zipCode || '',
          country: values.country || ''
        } : undefined,
        settings: {
          timezone: values.timezone || 'UTC',
          currency: values.currency || 'USD',
          date_format: values.date_format || 'MM/DD/YYYY',
          time_format: values.time_format || '12h',
          language: values.language || 'en',
          notifications: {
            email: values.email_notifications ?? true,
            sms: values.sms_notifications ?? false,
            push: values.push_notifications ?? true
          },
          features: {
            projects: values.projects_feature ?? true,
            tasks: values.tasks_feature ?? true,
            time_tracking: values.time_tracking_feature ?? true,
            file_management: values.file_management_feature ?? true,
            reporting: values.reporting_feature ?? true
          }
        }
      };

      onSubmit(organizationData);
    } catch (error) {
      console.error('Form validation failed:', error);
    }
  };

  return (
    <Modal
      title={organization ? 'Edit Organization' : 'Create Organization'}
      open={isOpen}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          Cancel
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={loading}
          onClick={handleSubmit}
        >
          {organization ? 'Update' : 'Create'}
        </Button>,
      ]}
      width={800}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          status: 'active',
          timezone: 'UTC',
          currency: 'USD',
          date_format: 'MM/DD/YYYY',
          time_format: '12h',
          language: 'en',
          email_notifications: true,
          sms_notifications: false,
          push_notifications: true,
          projects_feature: true,
          tasks_feature: true,
          time_tracking_feature: true,
          file_management_feature: true,
          reporting_feature: true
        }}
      >
        {/* Basic Information */}
        <Title level={4}>Basic Information</Title>
        
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="name"
              label="Organization Name"
              rules={[
                { required: true, message: 'Please enter organization name' },
                { min: 2, message: 'Name must be at least 2 characters' },
                { max: 255, message: 'Name must be less than 255 characters' }
              ]}
            >
              <Input placeholder="Enter organization name" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="status"
              label="Status"
              rules={[{ required: true, message: 'Please select status' }]}
            >
              <Select placeholder="Select status">
                <Option value="active">Active</Option>
                <Option value="inactive">Inactive</Option>
                <Option value="suspended">Suspended</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="description"
          label="Description"
          rules={[
            { max: 1000, message: 'Description must be less than 1000 characters' }
          ]}
        >
          <TextArea rows={3} placeholder="Enter organization description" />
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="website"
              label="Website"
              rules={[
                { type: 'url', message: 'Please enter a valid URL' }
              ]}
            >
              <Input placeholder="https://example.com" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { type: 'email', message: 'Please enter a valid email' }
              ]}
            >
              <Input placeholder="contact@example.com" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="phone"
              label="Phone"
            >
              <Input placeholder="+1 (555) 123-4567" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="industry"
              label="Industry"
            >
              <Input placeholder="Technology, Healthcare, Finance, etc." />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="size"
              label="Organization Size"
            >
              <Select placeholder="Select organization size">
                <Option value="startup">Startup (1-10)</Option>
                <Option value="small">Small (11-50)</Option>
                <Option value="medium">Medium (51-200)</Option>
                <Option value="large">Large (201-1000)</Option>
                <Option value="enterprise">Enterprise (1000+)</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="logo_url"
              label="Logo URL"
              rules={[
                { type: 'url', message: 'Please enter a valid URL' }
              ]}
            >
              <Input placeholder="https://example.com/logo.png" />
            </Form.Item>
          </Col>
        </Row>

        {/* Address Information */}
        <Divider />
        <Title level={4}>Address Information</Title>
        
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

        {/* Settings */}
        <Divider />
        <Title level={4}>Organization Settings</Title>
        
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
          <Col span={12}>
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
          <Col span={12}>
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
        </Row>

        {/* Notifications */}
        <Divider />
        <Title level={4}>Notification Settings</Title>
        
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

        {/* Features */}
        <Divider />
        <Title level={4}>Feature Settings</Title>
        
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              name="projects_feature"
              label="Projects"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="tasks_feature"
              label="Tasks"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="time_tracking_feature"
              label="Time Tracking"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="file_management_feature"
              label="File Management"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="reporting_feature"
              label="Reporting"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
}

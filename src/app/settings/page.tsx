'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { 
  Card, 
  Form, 
  Input, 
  Select, 
  Switch, 
  Button, 
  Typography, 
  Row, 
  Col,
  message,
  Space
} from 'antd';
import { 
  UserOutlined, 
  BellOutlined, 
  SafetyOutlined, 
  DatabaseOutlined,
  SettingOutlined,
  ArrowRightOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Text } = Typography;
const { Option } = Select;

export default function SettingsPage() {
  const [form] = Form.useForm();
  const router = useRouter();

  const handleSubmit = (values: any) => {
    message.success('Settings saved successfully!');
  };

  const handleNavigateToCRMSettings = () => {
    router.push('/settings/crm');
  };

  return (
    <MainLayout>
      <div>
        <div style={{ marginBottom: 24 }}>
          <Title level={2} style={{ margin: 0 }}>Settings</Title>
          <Text type="secondary">Manage your CRM system preferences</Text>
        </div>

        {/* CRM Settings Navigation */}
        <Card style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <Title level={4} style={{ margin: 0, marginBottom: 8 }}>
                <SettingOutlined style={{ marginRight: 8 }} />
                CRM System Settings
              </Title>
              <Text type="secondary">
                Configure company information, branding, system preferences, and integrations
              </Text>
            </div>
            <Button 
              type="primary" 
              icon={<ArrowRightOutlined />}
              onClick={handleNavigateToCRMSettings}
            >
              Configure CRM Settings
            </Button>
          </div>
        </Card>

        <Row gutter={[16, 16]}>
          {/* Profile Settings */}
          <Col xs={24} lg={12}>
            <Card 
              title={
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <UserOutlined style={{ marginRight: 8 }} />
                  Profile Settings
                </div>
              }
            >
              <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                initialValues={{
                  name: 'John Doe',
                  email: 'john.doe@company.com',
                  role: 'admin'
                }}
              >
                <Form.Item
                  name="name"
                  label="Name"
                  rules={[{ required: true, message: 'Please enter your name!' }]}
                >
                  <Input />
                </Form.Item>

                <Form.Item
                  name="email"
                  label="Email"
                  rules={[
                    { required: true, message: 'Please enter your email!' },
                    { type: 'email', message: 'Please enter a valid email!' }
                  ]}
                >
                  <Input />
                </Form.Item>

                <Form.Item
                  name="role"
                  label="Role"
                  rules={[{ required: true, message: 'Please select a role!' }]}
                >
                  <Select>
                    <Option value="admin">Admin</Option>
                    <Option value="manager">Manager</Option>
                    <Option value="sales">Sales</Option>
                    <Option value="support">Support</Option>
                  </Select>
                </Form.Item>

                <Form.Item>
                  <Button type="primary" htmlType="submit">
                    Save Changes
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          </Col>

          {/* Notification Settings */}
          <Col xs={24} lg={12}>
            <Card 
              title={
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <BellOutlined style={{ marginRight: 8 }} />
                  Notifications
                </div>
              }
            >
              <Form layout="vertical" onFinish={handleSubmit}>
                <Form.Item
                  name="emailNotifications"
                  label="Email Notifications"
                  valuePropName="checked"
                  initialValue={true}
                >
                  <Switch />
                </Form.Item>
                <Text type="secondary" style={{ fontSize: 12, marginTop: -8, marginBottom: 16, display: 'block' }}>
                  Receive email updates for important events
                </Text>

                <Form.Item
                  name="taskReminders"
                  label="Task Reminders"
                  valuePropName="checked"
                  initialValue={true}
                >
                  <Switch />
                </Form.Item>
                <Text type="secondary" style={{ fontSize: 12, marginTop: -8, marginBottom: 16, display: 'block' }}>
                  Get reminded about upcoming tasks
                </Text>

                <Form.Item
                  name="dealUpdates"
                  label="Deal Updates"
                  valuePropName="checked"
                  initialValue={true}
                >
                  <Switch />
                </Form.Item>
                <Text type="secondary" style={{ fontSize: 12, marginTop: -8, marginBottom: 16, display: 'block' }}>
                  Notifications when deals change stage
                </Text>

                <Form.Item
                  name="weeklyReports"
                  label="Weekly Reports"
                  valuePropName="checked"
                  initialValue={false}
                >
                  <Switch />
                </Form.Item>
                <Text type="secondary" style={{ fontSize: 12, marginTop: -8, marginBottom: 16, display: 'block' }}>
                  Receive weekly performance summaries
                </Text>

                <Form.Item>
                  <Button type="primary" htmlType="submit">
                    Save Preferences
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          </Col>

          {/* Security Settings */}
          <Col xs={24} lg={12}>
            <Card 
              title={
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <SafetyOutlined style={{ marginRight: 8 }} />
                  Security
                </div>
              }
            >
              <Form layout="vertical" onFinish={handleSubmit}>
                <Form.Item
                  name="currentPassword"
                  label="Current Password"
                  rules={[{ required: true, message: 'Please enter current password!' }]}
                >
                  <Input.Password />
                </Form.Item>

                <Form.Item
                  name="newPassword"
                  label="New Password"
                  rules={[{ required: true, message: 'Please enter new password!' }]}
                >
                  <Input.Password />
                </Form.Item>

                <Form.Item
                  name="confirmPassword"
                  label="Confirm New Password"
                  rules={[
                    { required: true, message: 'Please confirm new password!' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue('newPassword') === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(new Error('Passwords do not match!'));
                      },
                    }),
                  ]}
                >
                  <Input.Password />
                </Form.Item>

                <Form.Item>
                  <Button type="primary" htmlType="submit">
                    Update Password
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          </Col>

          {/* System Settings */}
          <Col xs={24} lg={12}>
            <Card 
              title={
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <DatabaseOutlined style={{ marginRight: 8 }} />
                  System
                </div>
              }
            >
              <Form layout="vertical" onFinish={handleSubmit}>
                <Form.Item label="Data Storage">
                  <Text type="secondary">
                    Currently using JSON files. Migration to Supabase planned.
                  </Text>
                </Form.Item>

                <Form.Item
                  name="backupFrequency"
                  label="Backup Frequency"
                  initialValue="daily"
                >
                  <Select>
                    <Option value="daily">Daily</Option>
                    <Option value="weekly">Weekly</Option>
                    <Option value="monthly">Monthly</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="autoSave"
                  label="Auto-save"
                  valuePropName="checked"
                  initialValue={true}
                >
                  <Switch />
                </Form.Item>
                <Text type="secondary" style={{ fontSize: 12, marginTop: -8, marginBottom: 16, display: 'block' }}>
                  Automatically save changes
                </Text>

                <Form.Item>
                  <Button type="primary" htmlType="submit">
                    Save Settings
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          </Col>
        </Row>
      </div>
    </MainLayout>
  );
}
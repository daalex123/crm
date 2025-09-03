'use client';

import { useState } from 'react';
import { Card, Typography, Alert, Steps, Button, Space, Divider } from 'antd';
import { CheckCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;

export default function SetupPage() {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      title: 'Create Supabase Project',
      description: 'Set up your Supabase project',
      content: (
        <div>
          <Paragraph>
            1. Go to <a href="https://supabase.com" target="_blank" rel="noopener noreferrer">https://supabase.com</a>
          </Paragraph>
          <Paragraph>
            2. Sign up or log in to your account
          </Paragraph>
          <Paragraph>
            3. Click &quot;New Project&quot;
          </Paragraph>
          <Paragraph>
            4. Choose your organization and enter project details:
          </Paragraph>
          <ul>
            <li>Name: <Text code>crm-app</Text> (or your preferred name)</li>
            <li>Database Password: Choose a strong password</li>
            <li>Region: Choose the closest region to your users</li>
          </ul>
          <Paragraph>
            5. Click &quot;Create new project&quot;
          </Paragraph>
        </div>
      ),
    },
    {
      title: 'Get API Credentials',
      description: 'Copy your project credentials',
      content: (
        <div>
          <Paragraph>
            1. In your Supabase dashboard, go to <Text strong>Settings</Text> → <Text strong>API</Text>
          </Paragraph>
          <Paragraph>
            2. Copy the following values:
          </Paragraph>
          <ul>
            <li><Text strong>Project URL</Text> (looks like: <Text code>https://your-project-id.supabase.co</Text>)</li>
            <li><Text strong>anon public</Text> key (starts with <Text code>eyJ...</Text>)</li>
            <li><Text strong>service_role</Text> key (starts with <Text code>eyJ...</Text>)</li>
          </ul>
        </div>
      ),
    },
    {
      title: 'Configure Environment',
      description: 'Set up your environment variables',
      content: (
        <div>
          <Alert
            message="Create .env.local file"
            description="Create a .env.local file in your project root with the following content:"
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
          />
          <Card size="small" style={{ backgroundColor: '#f5f5f5' }}>
            <pre style={{ margin: 0, fontSize: 12 }}>
{`# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here`}
            </pre>
          </Card>
          <Paragraph style={{ marginTop: 16 }}>
            Replace the values with your actual Supabase project credentials.
          </Paragraph>
        </div>
      ),
    },
    {
      title: 'Configure Authentication',
      description: 'Set up authentication settings',
      content: (
        <div>
          <Paragraph>
            1. In your Supabase dashboard, go to <Text strong>Authentication</Text> → <Text strong>Settings</Text>
          </Paragraph>
          <Paragraph>
            2. Configure the following:
          </Paragraph>
          <ul>
            <li><Text strong>Site URL</Text>: <Text code>http://localhost:3000</Text> (for development)</li>
            <li><Text strong>Redirect URLs</Text>: Add <Text code>http://localhost:3000/auth/callback</Text></li>
          </ul>
          <Paragraph>
            3. Go to <Text strong>Authentication</Text> → <Text strong>Providers</Text>
          </Paragraph>
          <Paragraph>
            4. Enable <Text strong>Email</Text> provider for email/password authentication
          </Paragraph>
        </div>
      ),
    },
    {
      title: 'Test Setup',
      description: 'Verify everything is working',
      content: (
        <div>
          <Paragraph>
            1. Restart your development server: <Text code>npm run dev</Text>
          </Paragraph>
          <Paragraph>
            2. Navigate to <Text code>http://localhost:3000</Text>
          </Paragraph>
          <Paragraph>
            3. You should be redirected to the login page
          </Paragraph>
          <Paragraph>
            4. Try creating an account and logging in
          </Paragraph>
          <Alert
            message="Success!"
            description="If you can create an account and log in, your Supabase authentication is working correctly!"
            type="success"
            showIcon
            icon={<CheckCircleOutlined />}
          />
        </div>
      ),
    },
  ];

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '50px 20px'
    }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 40, color: 'white' }}>
          <Title level={1} style={{ color: 'white', marginBottom: 8 }}>
            Supabase Setup
          </Title>
          <Text style={{ fontSize: 18, opacity: 0.9 }}>
            Follow these steps to configure Supabase authentication
          </Text>
        </div>

        <Card>
          <Alert
            message="Setup Required"
            description="Supabase environment variables are not configured. Follow the steps below to set up authentication."
            type="warning"
            showIcon
            icon={<ExclamationCircleOutlined />}
            style={{ marginBottom: 24 }}
          />

          <Steps
            current={currentStep}
            items={steps.map(step => ({
              title: step.title,
              description: step.description,
            }))}
            style={{ marginBottom: 24 }}
          />

          <div style={{ minHeight: 300, marginBottom: 24 }}>
            {steps[currentStep].content}
          </div>

          <Divider />

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              disabled={currentStep === 0}
              onClick={() => setCurrentStep(currentStep - 1)}
            >
              Previous
            </Button>
            <Space>
              <Button
                type="primary"
                disabled={currentStep === steps.length - 1}
                onClick={() => setCurrentStep(currentStep + 1)}
              >
                Next
              </Button>
              {currentStep === steps.length - 1 && (
                <Button
                  type="primary"
                  onClick={() => window.location.href = '/'}
                >
                  Go to App
                </Button>
              )}
            </Space>
          </div>
        </Card>
      </div>
    </div>
  );
}

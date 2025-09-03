'use client';

import { useState } from 'react';
import { Form, Input, Button, Card, Typography, message, Divider, Space } from 'antd';
import { MailOutlined, LockOutlined, UserOutlined } from '@ant-design/icons';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';

const { Title, Text, Link } = Typography;

interface SignupFormProps {
  onSwitchToLogin: () => void;
}

export function SignupForm({ onSwitchToLogin }: SignupFormProps) {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const { signUp } = useAuth();
  const router = useRouter();

  const handleSubmit = async (values: { 
    fullName: string; 
    email: string; 
    password: string; 
    confirmPassword: string; 
  }) => {
    if (values.password !== values.confirmPassword) {
      message.error('Passwords do not match!');
      return;
    }

    setLoading(true);
    try {
      const { error } = await signUp(values.email, values.password, {
        full_name: values.fullName,
      });
      
      if (error) {
        // Handle specific error messages
        if (error.message.includes('User already registered')) {
          message.error('An account with this email already exists. Please try logging in instead.');
        } else if (error.message.includes('Password should be at least')) {
          message.error('Password must be at least 6 characters long.');
        } else if (error.message.includes('Invalid email')) {
          message.error('Please enter a valid email address.');
        } else if (error.message.includes('Signup is disabled')) {
          message.error('Account creation is currently disabled. Please contact support.');
        } else {
          message.error(error.message);
        }
      } else {
        message.success('Account created successfully! Please check your email to verify your account.');
        form.resetFields(); // Clear the form
        // Don't redirect, just switch to login form
        onSwitchToLogin();
      }
    } catch (error) {
      message.error('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      width: 400, 
      margin: '0 auto',
      position: 'relative'
    }}>
      {/* Avatar Icon */}
      <div style={{
        position: 'absolute',
        top: '-30px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '60px',
        height: '60px',
        backgroundColor: '#1890ff',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
        boxShadow: '0 4px 12px rgba(24, 144, 255, 0.3)'
      }}>
        <UserOutlined style={{ fontSize: '24px', color: 'white' }} />
      </div>

      {/* Signup Card */}
      <Card style={{ 
        width: '100%',
        borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
        border: 'none',
        paddingTop: '40px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Title level={3} style={{ margin: 0, color: '#1e293b', fontWeight: '600' }}>
            Create Account
          </Title>
          <Text type="secondary" style={{ fontSize: '14px', color: '#64748b' }}>
            Sign up for your CRM account
          </Text>
        </div>

        <Form
          form={form}
          name="signup"
          onFinish={handleSubmit}
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="fullName"
            rules={[
              { required: true, message: 'Please enter your full name!' },
              { min: 2, message: 'Full name must be at least 2 characters!' },
              { max: 50, message: 'Full name must be less than 50 characters!' }
            ]}
          >
            <Input
              prefix={<UserOutlined style={{ color: '#1890ff' }} />}
              placeholder="Full name"
              maxLength={50}
              style={{
                height: '48px',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                fontSize: '16px'
              }}
            />
          </Form.Item>

          <Form.Item
            name="email"
            rules={[
              { required: true, message: 'Please enter your email!' },
              { type: 'email', message: 'Please enter a valid email address!' },
              { max: 100, message: 'Email must be less than 100 characters!' }
            ]}
          >
            <Input
              prefix={<MailOutlined style={{ color: '#1890ff' }} />}
              placeholder="Email address"
              maxLength={100}
              style={{
                height: '48px',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                fontSize: '16px'
              }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: 'Please enter your password!' },
              { min: 8, message: 'Password must be at least 8 characters!' },
              { max: 128, message: 'Password must be less than 128 characters!' },
              {
                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number!'
              }
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#1890ff' }} />}
              placeholder="Password (min 8 chars, with uppercase, lowercase, and number)"
              maxLength={128}
              style={{
                height: '48px',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                fontSize: '16px'
              }}
            />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            dependencies={['password']}
            rules={[
              { required: true, message: 'Please confirm your password!' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Passwords do not match!'));
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#1890ff' }} />}
              placeholder="Confirm password"
              maxLength={128}
              style={{
                height: '48px',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                fontSize: '16px'
              }}
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 24 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              style={{
                height: '48px',
                borderRadius: '8px',
                backgroundColor: '#1890ff',
                borderColor: '#1890ff',
                fontSize: '16px',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}
            >
              Create Account
            </Button>
          </Form.Item>
        </Form>

        <Divider style={{ margin: '24px 0' }} />

        <div style={{ textAlign: 'center' }}>
          <Text type="secondary" style={{ fontSize: '14px', color: '#64748b' }}>
            Already have an account?{' '}
          </Text>
          <Link 
            onClick={onSwitchToLogin}
            style={{ color: '#1890ff', fontSize: '14px', fontWeight: '500' }}
          >
            Sign in
          </Link>
        </div>
      </Card>
    </div>
  );
}

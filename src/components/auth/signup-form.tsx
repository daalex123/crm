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
    <Card style={{ width: 400, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <Title level={2} style={{ margin: 0 }}>Create Account</Title>
        <Text type="secondary">Sign up for your CRM account</Text>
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
            prefix={<UserOutlined />}
            placeholder="Full name"
            maxLength={50}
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
            prefix={<MailOutlined />}
            placeholder="Email address"
            maxLength={100}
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
            prefix={<LockOutlined />}
            placeholder="Password (min 8 chars, with uppercase, lowercase, and number)"
            maxLength={128}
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
            prefix={<LockOutlined />}
            placeholder="Confirm password"
            maxLength={128}
          />
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            block
          >
            Create Account
          </Button>
        </Form.Item>
      </Form>

      <Divider />

      <div style={{ textAlign: 'center' }}>
        <Text type="secondary">Already have an account? </Text>
        <Link onClick={onSwitchToLogin}>Sign in</Link>
      </div>
    </Card>
  );
}

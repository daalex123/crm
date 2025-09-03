'use client';

import { useState } from 'react';
import { Form, Input, Button, Card, Typography, message, Divider, Space, Alert } from 'antd';
import { MailOutlined, LockOutlined, UserOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';

const { Title, Text, Link } = Typography;

interface LoginFormProps {
  onSwitchToSignup: () => void;
  onResetAttempts?: () => void;
}

export function LoginForm({ onSwitchToSignup, onResetAttempts }: LoginFormProps) {
  const [loading, setLoading] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [form] = Form.useForm();
  const { signIn } = useAuth();
  const router = useRouter();

  const validateLoginData = (email: string, password: string) => {
    // Check for empty values
    if (!email || !email.trim()) {
      message.error('Please enter your email address.');
      return false;
    }
    
    if (!password || !password.trim()) {
      message.error('Please enter your password.');
      return false;
    }
    
    // Check for valid email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      message.error('Please enter a valid email address.');
      return false;
    }
    
    // Check for minimum password length
    if (password.length < 1) {
      message.error('Password cannot be empty.');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (values: { email: string; password: string }) => {
    // Validate data before submission
    if (!validateLoginData(values.email, values.password)) {
      return;
    }
    
    setLoading(true);
    try {
      const { error } = await signIn(values.email.trim(), values.password);
      
      if (error) {
        // Handle specific error messages with better validation
        if (error.message.includes('Invalid login credentials') || 
            error.message.includes('Invalid email or password') ||
            error.message.includes('Invalid credentials')) {
          setLoginAttempts(prev => prev + 1);
          message.error('Invalid email or password. Please check your credentials and try again.');
          // Clear password field on invalid credentials
          form.setFieldsValue({ password: '' });
        } else if (error.message.includes('Email not confirmed') || 
                   error.message.includes('email_not_confirmed')) {
          message.error('Please check your email and click the verification link before signing in.');
        } else if (error.message.includes('Too many requests') || 
                   error.message.includes('rate_limit_exceeded')) {
          message.error('Too many login attempts. Please wait a moment and try again.');
        } else if (error.message.includes('User not found') || 
                   error.message.includes('user_not_found')) {
          message.error('No account found with this email address. Please check your email or sign up.');
        } else if (error.message.includes('Password is incorrect') || 
                   error.message.includes('wrong_password')) {
          setLoginAttempts(prev => prev + 1);
          message.error('Incorrect password. Please try again.');
          form.setFieldsValue({ password: '' });
        } else if (error.message.includes('Account is disabled') || 
                   error.message.includes('user_disabled')) {
          message.error('Your account has been disabled. Please contact support.');
        } else if (error.message.includes('Network error') || 
                   error.message.includes('Failed to fetch')) {
          message.error('Network error. Please check your internet connection and try again.');
        } else {
          message.error(`Login failed: ${error.message}`);
        }
      } else {
        message.success('Login successful!');
        setLoginAttempts(0); // Reset login attempts on success
        form.resetFields(); // Clear form on successful login
        router.push('/');
      }
    } catch (error) {
      console.error('Login error:', error);
      message.error('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card style={{ width: 400, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <Title level={2} style={{ margin: 0 }}>Welcome Back</Title>
        <Text type="secondary">Sign in to your CRM account</Text>
      </div>

      {loginAttempts > 0 && (
        <Alert
          message={`${loginAttempts} failed login attempt${loginAttempts > 1 ? 's' : ''}`}
          description="Please check your credentials. If you've forgotten your password, contact support."
          type="warning"
          showIcon
          icon={<ExclamationCircleOutlined />}
          style={{ marginBottom: 16 }}
        />
      )}

      <Form
        form={form}
        name="login"
        onFinish={handleSubmit}
        layout="vertical"
        size="large"
      >
        <Form.Item
          name="email"
          rules={[
            { required: true, message: 'Please enter your email address!' },
            { type: 'email', message: 'Please enter a valid email address!' },
            { max: 100, message: 'Email must be less than 100 characters!' },
            { 
              whitespace: true, 
              message: 'Email cannot be just whitespace!' 
            }
          ]}
          validateTrigger={['onBlur', 'onChange']}
        >
          <Input
            prefix={<MailOutlined />}
            placeholder="Email address"
            maxLength={100}
            autoComplete="email"
            onPressEnter={() => form.submit()}
          />
        </Form.Item>

        <Form.Item
          name="password"
          rules={[
            { required: true, message: 'Please enter your password!' },
            { min: 1, message: 'Password cannot be empty!' },
            { 
              whitespace: true, 
              message: 'Password cannot be just whitespace!' 
            }
          ]}
          validateTrigger={['onBlur', 'onChange']}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Password"
            maxLength={128}
            autoComplete="current-password"
            onPressEnter={() => form.submit()}
          />
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            disabled={loginAttempts >= 5}
            block
          >
            {loginAttempts >= 5 ? 'Too Many Failed Attempts' : 'Sign In'}
          </Button>
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Link onClick={() => message.info('Password reset functionality coming soon!')}>
            Forgot password?
          </Link>
        </Form.Item>
      </Form>

      <Divider />

      <div style={{ textAlign: 'center' }}>
        <Text type="secondary">Don&apos;t have an account? </Text>
        <Link onClick={() => {
          setLoginAttempts(0);
          onSwitchToSignup();
        }}>Sign up</Link>
      </div>
    </Card>
  );
}

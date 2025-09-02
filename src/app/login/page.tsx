'use client';

import { useState } from 'react';
import { LoginForm } from '@/components/auth/login-form';
import { SignupForm } from '@/components/auth/signup-form';
import { Layout, Typography, Alert } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';

const { Content } = Layout;
const { Title } = Typography;

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  return (
    <Layout style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <Content style={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center',
        padding: '50px 20px'
      }}>
        <div style={{ 
          textAlign: 'center', 
          marginBottom: 40,
          color: 'white'
        }}>
          <Title level={1} style={{ color: 'white', marginBottom: 8 }}>
            CRM System
          </Title>
          <p style={{ fontSize: 18, opacity: 0.9, margin: 0 }}>
            Manage your customer relationships efficiently
          </p>
        </div>
        
        {showSuccessMessage ? (
          <div style={{ width: 400, margin: '0 auto' }}>
            <Alert
              message="Account Created Successfully!"
              description="Please check your email to verify your account before signing in."
              type="success"
              showIcon
              icon={<CheckCircleOutlined />}
              style={{ marginBottom: 16 }}
            />
            <LoginForm 
              onSwitchToSignup={() => {
                setIsLogin(false);
                setShowSuccessMessage(false);
              }} 
            />
          </div>
        ) : isLogin ? (
          <LoginForm 
            onSwitchToSignup={() => {
              setIsLogin(false);
              setShowSuccessMessage(false);
            }} 
          />
        ) : (
          <SignupForm 
            onSwitchToLogin={() => {
              setIsLogin(true);
              setShowSuccessMessage(true);
            }} 
          />
        )}
      </Content>
    </Layout>
  );
}

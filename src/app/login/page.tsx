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
    <Layout style={{ 
      minHeight: '100vh', 
      background: '#f8fafc'
    }}>
      <Content style={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center',
        padding: '50px 20px'
      }}>
        
        {showSuccessMessage ? (
          <div style={{ width: 400, margin: '0 auto' }}>
            <Alert
              message="Account Created Successfully!"
              description="Please check your email to verify your account before signing in."
              type="success"
              showIcon
              icon={<CheckCircleOutlined />}
              style={{ 
                marginBottom: 16,
                borderRadius: '12px',
                border: 'none',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
              }}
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

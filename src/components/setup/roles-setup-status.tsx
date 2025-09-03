'use client';

import { useState, useEffect } from 'react';
import { Alert, Button, Card, Typography, Space, Spin } from 'antd';
import { 
  CheckCircleOutlined, 
  ExclamationCircleOutlined, 
  SettingOutlined,
  DatabaseOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Text, Paragraph } = Typography;

interface SetupStatus {
  roles: boolean;
  permissions: boolean;
  userRoles: boolean;
  loading: boolean;
  error?: string;
}

export function RolesSetupStatus() {
  const [status, setStatus] = useState<SetupStatus>({
    roles: false,
    permissions: false,
    userRoles: false,
    loading: true,
  });
  const router = useRouter();

  useEffect(() => {
    checkSetupStatus();
  }, []);

  const checkSetupStatus = async () => {
    setStatus(prev => ({ ...prev, loading: true, error: undefined }));
    
    try {
      const [rolesResponse, permissionsResponse, usersResponse] = await Promise.all([
        fetch('/api/roles'),
        fetch('/api/permissions'),
        fetch('/api/users'),
      ]);

      const rolesOk = rolesResponse.ok;
      const permissionsOk = permissionsResponse.ok;
      const usersOk = usersResponse.ok;

      // Check if we got actual data (not just empty arrays due to missing tables)
      const rolesData = rolesOk ? await rolesResponse.json() : [];
      const permissionsData = permissionsOk ? await permissionsResponse.json() : { permissions: [] };
      const usersData = usersOk ? await usersResponse.json() : [];

      setStatus({
        roles: rolesOk && Array.isArray(rolesData) && rolesData.length > 0,
        permissions: permissionsOk && Array.isArray(permissionsData.permissions) && permissionsData.permissions.length > 0,
        userRoles: usersOk && Array.isArray(usersData),
        loading: false,
      });
    } catch (error) {
      setStatus({
        roles: false,
        permissions: false,
        userRoles: false,
        loading: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  };

  const isFullySetup = status.roles && status.permissions && status.userRoles;
  const hasPartialSetup = status.roles || status.permissions || status.userRoles;

  if (status.loading) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: 24 }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>
            <Text>Checking roles and permissions setup...</Text>
          </div>
        </div>
      </Card>
    );
  }

  if (status.error) {
    return (
      <Alert
        message="Setup Check Failed"
        description={`Error checking setup status: ${status.error}`}
        type="error"
        showIcon
        icon={<ExclamationCircleOutlined />}
        action={
          <Button size="small" onClick={checkSetupStatus}>
            Retry
          </Button>
        }
      />
    );
  }

  if (isFullySetup) {
    return (
      <Alert
        message="Roles and Permissions System Ready"
        description="Your roles and permissions system is fully set up and ready to use."
        type="success"
        showIcon
        icon={<CheckCircleOutlined />}
      />
    );
  }

  return (
    <Card>
      <div style={{ marginBottom: 16 }}>
        <Title level={4}>
          <DatabaseOutlined style={{ marginRight: 8 }} />
          Roles & Permissions Setup Status
        </Title>
        <Paragraph>
          The roles and permissions system needs to be set up in your Supabase database.
        </Paragraph>
      </div>

      <div style={{ marginBottom: 16 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {status.roles ? (
              <CheckCircleOutlined style={{ color: '#52c41a' }} />
            ) : (
              <ExclamationCircleOutlined style={{ color: '#faad14' }} />
            )}
            <Text>Roles table and data</Text>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {status.permissions ? (
              <CheckCircleOutlined style={{ color: '#52c41a' }} />
            ) : (
              <ExclamationCircleOutlined style={{ color: '#faad14' }} />
            )}
            <Text>Permissions table and data</Text>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {status.userRoles ? (
              <CheckCircleOutlined style={{ color: '#52c41a' }} />
            ) : (
              <ExclamationCircleOutlined style={{ color: '#faad14' }} />
            )}
            <Text>User roles table</Text>
          </div>
        </Space>
      </div>

      <Alert
        message="Setup Required"
        description={
          <div>
            <Paragraph style={{ marginBottom: 8 }}>
              To use the roles and permissions system, you need to:
            </Paragraph>
            <ol>
              <li>Run the SQL schema files in your Supabase SQL editor</li>
              <li>Assign the super admin role to your user</li>
              <li>Refresh this page</li>
            </ol>
            <Paragraph style={{ marginTop: 8, marginBottom: 0 }}>
              See the <Text code>ROLES_PERMISSIONS_SETUP.md</Text> file for detailed instructions.
            </Paragraph>
          </div>
        }
        type="warning"
        showIcon
        icon={<SettingOutlined />}
        action={
          <Space>
            <Button size="small" onClick={checkSetupStatus}>
              Refresh Status
            </Button>
            <Button size="small" type="primary" onClick={() => router.push('/setup')}>
              View Setup Guide
            </Button>
          </Space>
        }
      />
    </Card>
  );
}

'use client';

import { Layout, Menu, Avatar, Input, Badge, Dropdown, Button, message } from 'antd';
import { 
  DashboardOutlined, 
  UserOutlined, 
  TeamOutlined, 
  RiseOutlined, 
  CheckSquareOutlined, 
  BarChartOutlined, 
  SettingOutlined,
  BellOutlined,
  SearchOutlined,
  MenuOutlined,
  LogoutOutlined,
  SafetyOutlined,
  UsergroupAddOutlined,
  ProjectOutlined,
  BankOutlined,
  ApartmentOutlined
} from '@ant-design/icons';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { useBranding } from '@/contexts/branding-context';

const { Sider, Header: AntHeader, Content } = Layout;

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const { user, signOut } = useAuth();
  const { settings } = useBranding();

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: '/customers',
      icon: <UserOutlined />,
      label: 'Customers',
    },
    {
      key: '/contacts',
      icon: <TeamOutlined />,
      label: 'Contacts',
    },
    {
      key: '/deals',
      icon: <RiseOutlined />,
      label: 'Deals',
    },
    {
      key: '/projects',
      icon: <ProjectOutlined />,
      label: 'Projects',
    },
    {
      key: '/tasks',
      icon: <CheckSquareOutlined />,
      label: 'Tasks',
    },
    {
      key: '/reports',
      icon: <BarChartOutlined />,
      label: 'Reports',
    },
    {
      type: 'divider' as const,
    },
    {
      key: '/users',
      icon: <UsergroupAddOutlined />,
      label: 'Users',
    },
    {
      key: '/departments',
      icon: <ApartmentOutlined />,
      label: 'Departments',
    },
    {
      key: '/roles',
      icon: <SafetyOutlined />,
      label: 'Roles',
    },
    {
      key: '/organizations',
      icon: <BankOutlined />,
      label: 'Organizations',
    },
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: 'Settings',
    },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    router.push(key);
  };

  const handleLogout = async () => {
    try {
      const { error } = await signOut();
      if (error) {
        message.error('Failed to logout');
      } else {
        message.success('Logged out successfully');
        router.push('/login');
      }
    } catch (error) {
      message.error('An unexpected error occurred');
    }
  };

  const userMenuItems = [
    {
      key: 'profile',
      label: 'Profile',
    },
    {
      key: 'settings',
      label: 'Settings',
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      label: 'Logout',
      icon: <LogoutOutlined />,
      onClick: handleLogout,
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider 
        trigger={null} 
        collapsible 
        collapsed={collapsed}
        style={{
          background: '#001529',
        }}
      >
        <div style={{ 
          height: 64, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          color: 'white',
          fontSize: collapsed ? 16 : 20,
          fontWeight: 'bold',
          padding: '0 16px'
        }}>
          {collapsed ? (
            settings?.company_logo ? (
              <img 
                src={settings.company_logo} 
                alt={settings.company_name || 'CRM'} 
                style={{ 
                  height: 32, 
                  width: 32, 
                  objectFit: 'contain',
                  borderRadius: 4
                }} 
              />
            ) : (
              'CRM'
            )
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {settings?.company_logo && (
                <img 
                  src={settings.company_logo} 
                  alt={settings.company_name || 'CRM System'} 
                  style={{ 
                    height: 32, 
                    width: 32, 
                    objectFit: 'contain',
                    borderRadius: 4
                  }} 
                />
              )}
              <span>{settings?.company_name || 'CRM System'}</span>
            </div>
          )}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[pathname]}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      
      <Layout>
        <AntHeader style={{ 
          padding: '0 24px', 
          background: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          minHeight: 64
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1 }}>
            <Button
              type="text"
              icon={<MenuOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{ fontSize: 16 }}
            />
            <Input
              placeholder="Search..."
              prefix={<SearchOutlined />}
              style={{ width: 300, maxWidth: '100%' }}
            />
          </div>
          
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 20,
            flexShrink: 0,
            marginLeft: 16
          }}>
            <Badge count={5} size="small">
              <Button 
                type="text" 
                icon={<BellOutlined />} 
                style={{ 
                  fontSize: 18, 
                  width: 40, 
                  height: 40,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }} 
              />
            </Badge>
            
            <Dropdown
              menu={{ items: userMenuItems }}
              placement="bottomRight"
              arrow
              trigger={['click']}
            >
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 12, 
                cursor: 'pointer',
                padding: '8px 12px',
                borderRadius: 8,
                transition: 'background-color 0.2s',
                minWidth: 120,
                border: '1px solid transparent'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f5f5f5';
                e.currentTarget.style.borderColor = '#d9d9d9';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.borderColor = 'transparent';
              }}>
                <Avatar 
                  icon={<UserOutlined />} 
                  size={36}
                  style={{ flexShrink: 0 }}
                  src={user?.user_metadata?.avatar_url}
                />
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  minWidth: 0,
                  flex: 1
                }}>
                  <div style={{ 
                    fontSize: 14, 
                    fontWeight: 500,
                    color: '#262626',
                    lineHeight: '20px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '100%'
                  }}>
                    {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'}
                  </div>
                  <div style={{ 
                    fontSize: 12, 
                    color: '#8c8c8c',
                    lineHeight: '16px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '100%'
                  }}>
                    {user?.user_metadata?.role || 'User'}
                  </div>
                </div>
              </div>
            </Dropdown>
          </div>
        </AntHeader>
        
        <Content style={{ 
          margin: '24px 16px', 
          padding: 24, 
          background: '#fff',
          borderRadius: 8,
          minHeight: 'calc(100vh - 112px)'
        }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  );
}

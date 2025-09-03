'use client';

import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { AuthGuard } from '@/components/auth/auth-guard';
import { PermissionGuard } from '@/components/auth/permission-guard';
import { UserRoleAssignment } from '@/components/users/user-role-assignment';
import { RolesSetupStatus } from '@/components/setup/roles-setup-status';
import { User } from '@/types';
import { 
  Table, 
  Button, 
  Input, 
  Space, 
  Tag, 
  Typography, 
  Card,
  message,
  Avatar,
  Badge
} from 'antd';
import { 
  SearchOutlined, 
  UserOutlined, 
  SettingOutlined,
  TeamOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isRoleAssignmentOpen, setIsRoleAssignmentOpen] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      
      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 403) {
          setSetupError('Insufficient permissions. Please ensure you have the users.read permission.');
        } else {
          setSetupError(errorData.error || 'Failed to fetch users');
        }
        return;
      }
      
      const usersData = await response.json();
      setUsers(usersData);
      setSetupError(null);
    } catch (error) {
      console.error('Error fetching users:', error);
      setSetupError('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user =>
    user.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.full_name && user.full_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    user.roles?.some(role => role.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleAssignRoles = (user: User) => {
    setSelectedUser(user);
    setIsRoleAssignmentOpen(true);
  };

  const columns = [
    {
      title: 'User',
      key: 'user',
      render: (record: User) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Avatar 
            src={record.avatar_url} 
            icon={<UserOutlined />} 
            style={{ marginRight: 12 }} 
          />
          <div>
            <div style={{ fontWeight: 500 }}>
              {record.full_name || record.email}
            </div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.email}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: 'Roles',
      key: 'roles',
      render: (record: User) => (
        <div>
          {record.roles && record.roles.length > 0 ? (
            <Space wrap>
              {record.roles.map((role, index) => (
                <Tag 
                  key={role.id || index} 
                  color={role.is_system_role ? 'blue' : 'green'}
                >
                  {role.name?.replace('_', ' ').toUpperCase() || 'Unknown Role'}
                </Tag>
              ))}
            </Space>
          ) : (
            <Text type="secondary">No roles assigned</Text>
          )}
        </div>
      ),
    },
    {
      title: 'Role Count',
      key: 'roleCount',
      render: (record: User) => (
        <Badge count={record.roles?.length || 0} showZero color="#1890ff" />
      ),
    },
    {
      title: 'Last Assigned',
      key: 'lastAssigned',
      render: (record: User) => {
        // Since roles don't have assigned_at in the current structure, use the user's assigned_at
        return record.assigned_at ? (
          new Date(record.assigned_at).toLocaleDateString()
        ) : (
          <Text type="secondary">-</Text>
        );
      },
    },
    {
      title: 'Created',
      key: 'created',
      render: (record: User) => (
        <Text type="secondary">
          {new Date(record.created_at).toLocaleDateString()}
        </Text>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: User) => (
        <Space>
          <PermissionGuard permission="users.assign_roles">
            <Button 
              type="primary" 
              size="small"
              icon={<SettingOutlined />} 
              onClick={() => handleAssignRoles(record)}
            >
              Manage Roles
            </Button>
          </PermissionGuard>
        </Space>
      ),
    },
  ];

  return (
    <AuthGuard>
      <PermissionGuard permission="users.read">
        <MainLayout>
          <div style={{ padding: 24 }}>
            <div style={{ marginBottom: 24 }}>
              <Title level={2}>
                <TeamOutlined style={{ marginRight: 12 }} />
                User Management
              </Title>
              <Text type="secondary">
                Manage user roles and permissions. Assign roles to control access to different features.
              </Text>
            </div>

            {setupError ? (
              <div style={{ marginBottom: 16 }}>
                <RolesSetupStatus />
              </div>
            ) : (
              <Card>
                <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Input
                    placeholder="Search by name, email, or role..."
                    prefix={<SearchOutlined />}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ width: 300 }}
                  />
                  <div>
                    <Text type="secondary">
                      Total Users: {users.length}
                    </Text>
                  </div>
                </div>

                <Table
                  columns={columns}
                  dataSource={filteredUsers}
                  rowKey="id"
                  loading={loading}
                  pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} users`,
                  }}
                />
              </Card>
            )}

            {/* User Role Assignment Modal */}
            {selectedUser && (
              <UserRoleAssignment
                userId={selectedUser.id}
                userName={selectedUser.full_name || selectedUser.email}
                isOpen={isRoleAssignmentOpen}
                onClose={() => {
                  setIsRoleAssignmentOpen(false);
                  setSelectedUser(null);
                  fetchUsers(); // Refresh users data
                }}
              />
            )}
          </div>
        </MainLayout>
      </PermissionGuard>
    </AuthGuard>
  );
}

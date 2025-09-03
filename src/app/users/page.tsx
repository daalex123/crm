'use client';

import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { AuthGuard } from '@/components/auth/auth-guard';
import { PermissionGuard } from '@/components/auth/permission-guard';
import { UserRoleAssignment } from '@/components/users/user-role-assignment';
import { UserForm } from '@/components/users/user-form';
import { UserDepartmentAssignment } from '@/components/users/user-department-assignment';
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
  Badge,
  Modal
} from 'antd';
import { 
  SearchOutlined, 
  UserOutlined, 
  SettingOutlined,
  TeamOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ApartmentOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isRoleAssignmentOpen, setIsRoleAssignmentOpen] = useState(false);
  const [isDepartmentAssignmentOpen, setIsDepartmentAssignmentOpen] = useState(false);
  const [isUserFormOpen, setIsUserFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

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

  const handleAssignDepartments = (user: User) => {
    setSelectedUser(user);
    setIsDepartmentAssignmentOpen(true);
  };

  const handleCreateUser = () => {
    setEditingUser(null);
    setIsUserFormOpen(true);
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setIsUserFormOpen(true);
  };

  const handleDeleteUser = (user: User) => {
    setUserToDelete(user);
    setDeleteConfirmOpen(true);
  };

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;

    setDeleteLoading(true);
    try {
      const response = await fetch(`/api/users/${userToDelete.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete user');
      }

      message.success('User deleted successfully');
      fetchUsers(); // Refresh the list
      setDeleteConfirmOpen(false);
      setUserToDelete(null);
    } catch (error) {
      console.error('Error deleting user:', error);
      message.error(error instanceof Error ? error.message : 'Failed to delete user');
    } finally {
      setDeleteLoading(false);
    }
  };

  const cancelDeleteUser = () => {
    setDeleteConfirmOpen(false);
    setUserToDelete(null);
  };

  const handleUserFormSubmit = async (userData: any) => {
    try {
      setFormLoading(true);
      
      if (editingUser) {
        // Update existing user
        const response = await fetch(`/api/users/${editingUser.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(userData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to update user');
        }

        message.success('User updated successfully');
      } else {
        // Create new user
        const response = await fetch('/api/users', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(userData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to create user');
        }

        message.success('User created successfully');
      }

      setIsUserFormOpen(false);
      setEditingUser(null);
      fetchUsers(); // Refresh the list
    } catch (error) {
      console.error('Error saving user:', error);
      message.error(error instanceof Error ? error.message : 'Failed to save user');
    } finally {
      setFormLoading(false);
    }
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
      title: 'Departments',
      key: 'departments',
      render: (record: User) => (
        <div>
          {record.departments && record.departments.length > 0 ? (
            <Space wrap>
              {record.departments.slice(0, 2).map((dept, index) => (
                <Tag 
                  key={dept.id || index} 
                  color="purple"
                  icon={<ApartmentOutlined />}
                >
                  {dept.department?.name || 'Unknown Department'}
                </Tag>
              ))}
              {record.departments.length > 2 && (
                <Tag color="default">
                  +{record.departments.length - 2} more
                </Tag>
              )}
            </Space>
          ) : (
            <Text type="secondary">No departments</Text>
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
          <PermissionGuard permission="departments.assign_users">
            <Button 
              size="small"
              icon={<ApartmentOutlined />}
              onClick={() => handleAssignDepartments(record)}
            >
              Departments
            </Button>
          </PermissionGuard>
          <PermissionGuard permission="users.update">
            <Button 
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEditUser(record)}
            >
              Edit
            </Button>
          </PermissionGuard>
          <PermissionGuard permission="users.delete">
            <Button 
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDeleteUser(record)}
            >
              Delete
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
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <Text type="secondary">
                      Total Users: {users.length}
                    </Text>
                    <PermissionGuard permission="users.create">
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />}
                        onClick={handleCreateUser}
                      >
                        Create User
                      </Button>
                    </PermissionGuard>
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

            {/* User Department Assignment Modal */}
            {selectedUser && (
              <Modal
                title={
                  <Space>
                    <ApartmentOutlined />
                    Department Assignments - {selectedUser.full_name || selectedUser.email}
                  </Space>
                }
                open={isDepartmentAssignmentOpen}
                onCancel={() => {
                  setIsDepartmentAssignmentOpen(false);
                  setSelectedUser(null);
                }}
                footer={null}
                width={800}
              >
                <UserDepartmentAssignment
                  user={selectedUser}
                  onUpdate={() => {
                    fetchUsers(); // Refresh users data
                  }}
                />
              </Modal>
            )}

            {/* User Form Modal */}
            <UserForm
              user={editingUser || undefined}
              isOpen={isUserFormOpen}
              onClose={() => {
                setIsUserFormOpen(false);
                setEditingUser(null);
              }}
              onSubmit={handleUserFormSubmit}
              loading={formLoading}
            />

            {/* Delete Confirmation Modal */}
            <Modal
              title="Delete User"
              open={deleteConfirmOpen}
              onOk={confirmDeleteUser}
              onCancel={cancelDeleteUser}
              confirmLoading={deleteLoading}
              okText="Delete"
              cancelText="Cancel"
              okButtonProps={{ danger: true }}
            >
              <p>
                Are you sure you want to delete user{' '}
                <strong>{userToDelete?.full_name || userToDelete?.email}</strong>?
              </p>
              <p style={{ color: '#ff4d4f', marginTop: 16 }}>
                <strong>Warning:</strong> This action cannot be undone. The user will be permanently removed from the system.
              </p>
            </Modal>
          </div>
        </MainLayout>
      </PermissionGuard>
    </AuthGuard>
  );
}

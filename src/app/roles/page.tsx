'use client';

import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { AuthGuard } from '@/components/auth/auth-guard';
import { PermissionGuard } from '@/components/auth/permission-guard';
import { RoleForm } from '@/components/roles/role-form';
import { RoleDetails } from '@/components/roles/role-details';
import { Role, Permission } from '@/types';
import { 
  Table, 
  Button, 
  Input, 
  Space, 
  Tag, 
  Typography, 
  Card,
  message,
  Popconfirm,
  Badge
} from 'antd';
import { 
  PlusOutlined, 
  SearchOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  EyeOutlined, 
  SafetyOutlined,
  KeyOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [editingRole, setEditingRole] = useState<Role | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [rolesResponse, permissionsResponse] = await Promise.all([
        fetch('/api/roles'),
        fetch('/api/permissions'),
      ]);
      
      if (!rolesResponse.ok || !permissionsResponse.ok) {
        throw new Error('Failed to fetch data');
      }
      
      const rolesData = await rolesResponse.json();
      const permissionsData = await permissionsResponse.json();
      
      setRoles(rolesData);
      setPermissions(permissionsData.permissions);
    } catch (error) {
      console.error('Error fetching data:', error);
      message.error('Failed to fetch roles and permissions');
    } finally {
      setLoading(false);
    }
  };

  const filteredRoles = roles.filter(role =>
    role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    role.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateRole = async (roleData: Omit<Role, 'id' | 'created_at' | 'updated_at'> & { permissions: string[] }) => {
    try {
      const response = await fetch('/api/roles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(roleData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create role');
      }

      const newRole = await response.json();
      setRoles(prev => [newRole, ...prev]);
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error creating role:', error);
      message.error('Failed to create role');
      throw error;
    }
  };

  const handleUpdateRole = async (roleData: Omit<Role, 'id' | 'created_at' | 'updated_at'> & { permissions: string[] }) => {
    if (!editingRole) return;

    try {
      const response = await fetch(`/api/roles/${editingRole.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(roleData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update role');
      }

      const updatedRole = await response.json();
      setRoles(prev => prev.map(role => role.id === editingRole.id ? { ...role, ...updatedRole } : role));
      setIsFormOpen(false);
      setEditingRole(null);
    } catch (error) {
      console.error('Error updating role:', error);
      message.error('Failed to update role');
      throw error;
    }
  };

  const handleDeleteRole = async (roleId: string) => {
    try {
      const response = await fetch(`/api/roles/${roleId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete role');
      }

      setRoles(prev => prev.filter(role => role.id !== roleId));
      message.success('Role deleted successfully');
    } catch (error) {
      console.error('Error deleting role:', error);
      message.error('Failed to delete role');
    }
  };

  const handleViewRole = (role: Role) => {
    setSelectedRole(role);
    setIsDetailsOpen(true);
  };

  const handleEditRole = (role: Role) => {
    setEditingRole(role);
    setIsFormOpen(true);
  };

  const handleAddRole = () => {
    setEditingRole(null);
    setIsFormOpen(true);
  };

  const columns = [
    {
      title: 'Role',
      key: 'role',
      render: (record: Role) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <SafetyOutlined style={{ fontSize: 20, color: '#1890ff', marginRight: 12 }} />
          <div>
            <div style={{ fontWeight: 500, textTransform: 'capitalize' }}>
              {record.name.replace('_', ' ')}
            </div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.description}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: 'Type',
      key: 'type',
      render: (record: Role) => (
        <Tag color={record.is_system_role ? 'blue' : 'green'}>
          {record.is_system_role ? 'System' : 'Custom'}
        </Tag>
      ),
    },
    {
      title: 'Permissions',
      key: 'permissions',
      render: (record: Role) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <KeyOutlined style={{ marginRight: 8, color: '#666' }} />
          <Badge count={record.permissions?.length || 0} showZero color="#1890ff" />
        </div>
      ),
    },
    {
      title: 'Created',
      key: 'created',
      render: (record: Role) => new Date(record.created_at).toLocaleDateString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: Role) => (
        <Space>
          <Button 
            type="text" 
            icon={<EyeOutlined />} 
            onClick={() => handleViewRole(record)}
          />
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => handleEditRole(record)}
            disabled={record.is_system_role}
          />
          <Popconfirm
            title="Are you sure you want to delete this role?"
            description="This action cannot be undone and will affect all users with this role."
            onConfirm={() => handleDeleteRole(record.id)}
            okText="Yes"
            cancelText="No"
            disabled={record.is_system_role}
          >
            <Button 
              type="text" 
              danger 
              icon={<DeleteOutlined />}
              disabled={record.is_system_role}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <AuthGuard>
      <PermissionGuard permission="roles.read">
        <MainLayout>
          <div style={{ padding: 24 }}>
            <div style={{ marginBottom: 24 }}>
              <Title level={2}>Role Management</Title>
              <Text type="secondary">
                Manage user roles and their permissions. System roles cannot be modified.
              </Text>
            </div>

            <Card>
              <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Input
                  placeholder="Search roles..."
                  prefix={<SearchOutlined />}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ width: 300 }}
                />
                <PermissionGuard permission="roles.create">
                  <Button type="primary" icon={<PlusOutlined />} onClick={handleAddRole}>
                    Create Role
                  </Button>
                </PermissionGuard>
              </div>

              <Table
                columns={columns}
                dataSource={filteredRoles}
                rowKey="id"
                loading={loading}
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} roles`,
                }}
              />
            </Card>

            {/* Role Form Modal */}
            {isFormOpen && (
              <RoleForm
                role={editingRole || undefined}
                permissions={permissions}
                isOpen={isFormOpen}
                onClose={() => {
                  setIsFormOpen(false);
                  setEditingRole(null);
                }}
                onSubmit={editingRole ? handleUpdateRole : handleCreateRole}
              />
            )}

            {/* Role Details Modal */}
            {selectedRole && isDetailsOpen && (
              <RoleDetails
                role={selectedRole}
                onEdit={() => {
                  setIsDetailsOpen(false);
                  handleEditRole(selectedRole);
                }}
                onDelete={() => {
                  setIsDetailsOpen(false);
                  handleDeleteRole(selectedRole.id);
                }}
                onClose={() => {
                  setIsDetailsOpen(false);
                  setSelectedRole(null);
                }}
              />
            )}
          </div>
        </MainLayout>
      </PermissionGuard>
    </AuthGuard>
  );
}

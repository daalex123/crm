'use client';

import { useState, useEffect } from 'react';
import { Modal, Form, Select, Button, message, Table, Tag, Space, Popconfirm, DatePicker, Typography } from 'antd';
import { Role, UserRole } from '@/types';
import { 
  UserOutlined, 
  PlusOutlined, 
  DeleteOutlined, 
  CalendarOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';

import dayjs from 'dayjs';

const { Text } = Typography;

interface UserRoleAssignmentProps {
  userId: string;
  userName: string;
  isOpen: boolean;
  onClose: () => void;
}

export function UserRoleAssignment({ userId, userName, isOpen, onClose }: UserRoleAssignmentProps) {
  const [form] = Form.useForm();
  const [roles, setRoles] = useState<Role[]>([]);
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [loading, setLoading] = useState(false);
  const [assignLoading, setAssignLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchData();
    }
  }, [isOpen, userId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [rolesResponse, userRolesResponse] = await Promise.all([
        fetch('/api/roles'),
        fetch(`/api/users/${userId}/roles`),
      ]);
      
      if (!rolesResponse.ok || !userRolesResponse.ok) {
        throw new Error('Failed to fetch data');
      }
      
      const rolesData = await rolesResponse.json();
      const userRolesData = await userRolesResponse.json();
      
      setRoles(rolesData);
      setUserRoles(userRolesData);
    } catch (error) {
      console.error('Error fetching data:', error);
      message.error('Failed to fetch roles and user roles');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignRole = async (values: any) => {
    setAssignLoading(true);
    try {
      const response = await fetch(`/api/users/${userId}/roles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          role_id: values.role_id,
          expires_at: values.expires_at ? values.expires_at.toISOString() : null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to assign role');
      }

      const newUserRole = await response.json();
      setUserRoles(prev => [newUserRole, ...prev]);
      form.resetFields();
      message.success('Role assigned successfully');
    } catch (error) {
      console.error('Error assigning role:', error);
      message.error('Failed to assign role');
    } finally {
      setAssignLoading(false);
    }
  };

  const handleRemoveRole = async (roleId: string) => {
    try {
      const response = await fetch(`/api/users/${userId}/roles?role_id=${roleId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to remove role');
      }

      setUserRoles(prev => prev.filter(ur => ur.role_id !== roleId));
      message.success('Role removed successfully');
    } catch (error) {
      console.error('Error removing role:', error);
      message.error('Failed to remove role');
    }
  };

  // Get available roles (roles not already assigned to user)
  const availableRoles = roles.filter(role => 
    !userRoles.some(userRole => userRole.role_id === role.id && userRole.is_active)
  );

  const columns = [
    {
      title: 'Role',
      key: 'role',
      render: (record: UserRole) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <UserOutlined style={{ marginRight: 8, color: '#666' }} />
          <div>
            <div style={{ fontWeight: 500, textTransform: 'capitalize' }}>
              {record.role?.name.replace('_', ' ')}
            </div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.role?.description}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: 'Type',
      key: 'type',
      render: (record: UserRole) => (
        <Tag color={record.role?.is_system_role ? 'blue' : 'green'}>
          {record.role?.is_system_role ? 'System' : 'Custom'}
        </Tag>
      ),
    },
    {
      title: 'Assigned',
      key: 'assigned',
      render: (record: UserRole) => (
        <div>
          <div>{new Date(record.assigned_at).toLocaleDateString()}</div>
          {record.assigned_by_user && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              by {record.assigned_by_user.email}
            </Text>
          )}
        </div>
      ),
    },
    {
      title: 'Expires',
      key: 'expires',
      render: (record: UserRole) => (
        record.expires_at ? (
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <CalendarOutlined style={{ marginRight: 4 }} />
            {new Date(record.expires_at).toLocaleDateString()}
          </div>
        ) : (
          <Text type="secondary">Never</Text>
        )
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: UserRole) => (
        <Popconfirm
          title="Remove Role"
          description="Are you sure you want to remove this role from the user?"
          icon={<ExclamationCircleOutlined style={{ color: 'red' }} />}
          onConfirm={() => handleRemoveRole(record.role_id)}
          okText="Yes"
          cancelText="No"
          disabled={record.role?.is_system_role}
        >
          <Button 
            type="text" 
            danger 
            icon={<DeleteOutlined />}
            disabled={record.role?.is_system_role}
          />
        </Popconfirm>
      ),
    },
  ];

  return (
    <Modal
      title={`Assign Roles - ${userName}`}
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={900}
    >
      <div style={{ marginBottom: 24 }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAssignRole}
        >
          <div style={{ display: 'flex', gap: 16, alignItems: 'end' }}>
            <Form.Item
              name="role_id"
              label="Role"
              rules={[{ required: true, message: 'Please select a role!' }]}
              style={{ flex: 1 }}
            >
              <Select 
                placeholder="Select a role to assign"
                showSearch
                optionFilterProp="children"
                filterOption={(input, option) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
                options={availableRoles.map(role => ({
                  value: role.id,
                  label: role.name.replace('_', ' ').toUpperCase(),
                  description: role.description,
                }))}
              />
            </Form.Item>

            <Form.Item
              name="expires_at"
              label="Expires (Optional)"
            >
              <DatePicker 
                placeholder="Select expiration date"
                style={{ width: 200 }}
                disabledDate={(current) => current && current < dayjs().startOf('day')}
              />
            </Form.Item>

            <Form.Item>
              <Button 
                type="primary" 
                htmlType="submit" 
                icon={<PlusOutlined />}
                loading={assignLoading}
                disabled={availableRoles.length === 0}
              >
                Assign Role
              </Button>
            </Form.Item>
          </div>
        </Form>
      </div>

      <div>
        <h4>Current Roles ({userRoles.length})</h4>
        <Table
          columns={columns}
          dataSource={userRoles}
          rowKey="id"
          loading={loading}
          pagination={false}
          size="small"
          locale={{
            emptyText: 'No roles assigned to this user',
          }}
        />
      </div>
    </Modal>
  );
}

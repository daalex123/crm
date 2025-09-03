'use client';

import { useState, useEffect } from 'react';
import { 
  Modal, 
  Descriptions, 
  Tag, 
  Avatar, 
  Space, 
  Typography, 
  Button, 
  Table, 
  Select, 
  message,
  Popconfirm,
  Card,
  Row,
  Col,
  Statistic
} from 'antd';
import { 
  EditOutlined, 
  UserOutlined, 
  TeamOutlined,
  ApartmentOutlined,
  PlusOutlined,
  DeleteOutlined
} from '@ant-design/icons';
import { Department, User, UserDepartment } from '@/types';
import { PermissionGuard } from '@/components/auth/permission-guard';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

interface DepartmentDetailsProps {
  department: Department;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

export function DepartmentDetails({ 
  department, 
  isOpen, 
  onClose, 
  onUpdate 
}: DepartmentDetailsProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [departmentUsers, setDepartmentUsers] = useState<UserDepartment[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<string>('member');

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
      fetchDepartmentUsers();
    }
  }, [isOpen, department.id]);

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchDepartmentUsers = async () => {
    try {
      const response = await fetch(`/api/departments/${department.id}/users`);
      if (response.ok) {
        const data = await response.json();
        setDepartmentUsers(data);
      }
    } catch (error) {
      console.error('Error fetching department users:', error);
    }
  };

  const handleAddUser = async () => {
    if (!selectedUser) {
      message.error('Please select a user');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/departments/${department.id}/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: selectedUser,
          role: selectedRole,
        }),
      });

      if (response.ok) {
        message.success('User added to department successfully');
        setSelectedUser('');
        setSelectedRole('member');
        fetchDepartmentUsers();
        onUpdate();
      } else {
        const error = await response.json();
        message.error(error.error || 'Failed to add user to department');
      }
    } catch (error) {
      console.error('Error adding user to department:', error);
      message.error('Error adding user to department');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUserRole = async (userId: string, newRole: string) => {
    try {
      const response = await fetch(`/api/departments/${department.id}/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: newRole }),
      });

      if (response.ok) {
        message.success('User role updated successfully');
        fetchDepartmentUsers();
        onUpdate();
      } else {
        const error = await response.json();
        message.error(error.error || 'Failed to update user role');
      }
    } catch (error) {
      console.error('Error updating user role:', error);
      message.error('Error updating user role');
    }
  };

  const handleRemoveUser = async (userId: string) => {
    try {
      const response = await fetch(`/api/departments/${department.id}/users/${userId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        message.success('User removed from department successfully');
        fetchDepartmentUsers();
        onUpdate();
      } else {
        const error = await response.json();
        message.error(error.error || 'Failed to remove user from department');
      }
    } catch (error) {
      console.error('Error removing user from department:', error);
      message.error('Error removing user from department');
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'head': return 'red';
      case 'manager': return 'blue';
      case 'member': return 'green';
      default: return 'default';
    }
  };

  const userColumns = [
    {
      title: 'User',
      key: 'user',
      render: (record: UserDepartment) => (
        <Space>
          <Avatar icon={<UserOutlined />} />
          <div>
            <div style={{ fontWeight: 500 }}>
              {record.user?.full_name || record.user?.email}
            </div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.user?.email}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role: string, record: UserDepartment) => (
        <PermissionGuard permission="departments.assign_users">
          <Select
            value={role}
            onChange={(value) => handleUpdateUserRole(record.user_id, value)}
            style={{ minWidth: 100 }}
            options={[
              { value: 'member', label: 'Member' },
              { value: 'manager', label: 'Manager' },
              { value: 'head', label: 'Head' },
            ]}
          />
        </PermissionGuard>
      ),
    },
    {
      title: 'Assigned',
      dataIndex: 'assigned_at',
      key: 'assigned_at',
      render: (date: string) => dayjs(date).format('MMM DD, YYYY'),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: UserDepartment) => (
        <PermissionGuard permission="departments.assign_users">
          <Popconfirm
            title="Remove User"
            description="Are you sure you want to remove this user from the department?"
            onConfirm={() => handleRemoveUser(record.user_id)}
            okText="Yes"
            cancelText="No"
          >
            <Button 
              type="link" 
              size="small"
              danger
              icon={<DeleteOutlined />}
            >
              Remove
            </Button>
          </Popconfirm>
        </PermissionGuard>
      ),
    },
  ];

  // Get available users (not already in department)
  const availableUsers = users.filter(user => 
    !departmentUsers.some(du => du.user_id === user.id)
  );

  return (
    <Modal
      title={
        <Space>
          <ApartmentOutlined />
          {department.name}
        </Space>
      }
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={1000}
    >
      <Row gutter={[16, 16]}>
        {/* Department Information */}
        <Col span={24}>
          <Card title="Department Information" size="small">
            <Descriptions column={2} size="small">
              <Descriptions.Item label="Name">
                {department.name}
              </Descriptions.Item>
              <Descriptions.Item label="Manager">
                {department.manager ? (
                  <Space>
                    <Avatar size="small" icon={<UserOutlined />} />
                    {department.manager.full_name || department.manager.email}
                  </Space>
                ) : (
                  <Text type="secondary">No manager assigned</Text>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Parent Department">
                {department.parent_department ? (
                  <Tag color="blue">{department.parent_department.name}</Tag>
                ) : (
                  <Text type="secondary">Root department</Text>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Created">
                {dayjs(department.created_at).format('MMM DD, YYYY')}
              </Descriptions.Item>
              <Descriptions.Item label="Description" span={2}>
                {department.description || (
                  <Text type="secondary">No description provided</Text>
                )}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        {/* Statistics */}
        <Col span={24}>
          <Row gutter={16}>
            <Col span={8}>
              <Card>
                <Statistic
                  title="Total Members"
                  value={departmentUsers.length}
                  prefix={<TeamOutlined />}
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card>
                <Statistic
                  title="Managers"
                  value={departmentUsers.filter(u => u.role === 'manager' || u.role === 'head').length}
                  prefix={<UserOutlined />}
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card>
                <Statistic
                  title="Sub-departments"
                  value={department.sub_departments?.length || 0}
                  prefix={<ApartmentOutlined />}
                />
              </Card>
            </Col>
          </Row>
        </Col>

        {/* Add User Section */}
        <Col span={24}>
          <PermissionGuard permission="departments.assign_users">
            <Card title="Add User to Department" size="small">
              <Space.Compact style={{ width: '100%' }}>
                <Select
                  placeholder="Select user"
                  style={{ flex: 1 }}
                  value={selectedUser}
                  onChange={setSelectedUser}
                  loading={loadingUsers}
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={availableUsers.map(user => ({
                    value: user.id,
                    label: user.full_name || user.email,
                  }))}
                />
                <Select
                  placeholder="Role"
                  value={selectedRole}
                  onChange={setSelectedRole}
                  style={{ width: 120 }}
                  options={[
                    { value: 'member', label: 'Member' },
                    { value: 'manager', label: 'Manager' },
                    { value: 'head', label: 'Head' },
                  ]}
                />
                <Button 
                  type="primary" 
                  icon={<PlusOutlined />}
                  onClick={handleAddUser}
                  loading={loading}
                  disabled={!selectedUser}
                >
                  Add User
                </Button>
              </Space.Compact>
            </Card>
          </PermissionGuard>
        </Col>

        {/* Department Users */}
        <Col span={24}>
          <Card title="Department Members" size="small">
            <Table
              columns={userColumns}
              dataSource={departmentUsers}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </Modal>
  );
}

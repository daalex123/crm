'use client';

import { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Select, 
  Space, 
  Tag, 
  Avatar, 
  Typography, 
  message,
  Popconfirm
} from 'antd';
import { 
  PlusOutlined, 
  DeleteOutlined, 
  UserOutlined,
  ApartmentOutlined
} from '@ant-design/icons';
import { Department, UserDepartment, User } from '@/types';
import { PermissionGuard } from '@/components/auth/permission-guard';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

interface UserDepartmentAssignmentProps {
  user: User;
  onUpdate?: () => void;
}

export function UserDepartmentAssignment({ user, onUpdate }: UserDepartmentAssignmentProps) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [userDepartments, setUserDepartments] = useState<UserDepartment[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingDepartments, setLoadingDepartments] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<string>('member');

  useEffect(() => {
    if (user?.id) {
      fetchDepartments();
      fetchUserDepartments();
    }
  }, [user?.id]);

  const fetchDepartments = async () => {
    try {
      setLoadingDepartments(true);
      const response = await fetch('/api/departments');
      if (response.ok) {
        const data = await response.json();
        setDepartments(data);
      }
    } catch (error) {
      console.error('Error fetching departments:', error);
    } finally {
      setLoadingDepartments(false);
    }
  };

  const fetchUserDepartments = async () => {
    try {
      const response = await fetch(`/api/users/${user.id}/departments`);
      if (response.ok) {
        const data = await response.json();
        setUserDepartments(data);
      }
    } catch (error) {
      console.error('Error fetching user departments:', error);
    }
  };

  const handleAddDepartment = async () => {
    if (!selectedDepartment) {
      message.error('Please select a department');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/departments/${selectedDepartment}/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: user.id,
          role: selectedRole,
        }),
      });

      if (response.ok) {
        message.success('User added to department successfully');
        setSelectedDepartment('');
        setSelectedRole('member');
        fetchUserDepartments();
        onUpdate?.();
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

  const handleUpdateRole = async (departmentId: string, newRole: string) => {
    try {
      const response = await fetch(`/api/departments/${departmentId}/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: newRole }),
      });

      if (response.ok) {
        message.success('User role updated successfully');
        fetchUserDepartments();
        onUpdate?.();
      } else {
        const error = await response.json();
        message.error(error.error || 'Failed to update user role');
      }
    } catch (error) {
      console.error('Error updating user role:', error);
      message.error('Error updating user role');
    }
  };

  const handleRemoveDepartment = async (departmentId: string) => {
    try {
      const response = await fetch(`/api/departments/${departmentId}/users/${user.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        message.success('User removed from department successfully');
        fetchUserDepartments();
        onUpdate?.();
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

  const columns = [
    {
      title: 'Department',
      key: 'department',
      render: (record: UserDepartment) => (
        <Space>
          <Avatar icon={<ApartmentOutlined />} />
          <div>
            <div style={{ fontWeight: 500 }}>
              {record.department?.name}
            </div>
            {record.department?.description && (
              <Text type="secondary" style={{ fontSize: 12 }}>
                {record.department.description}
              </Text>
            )}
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
            onChange={(value) => handleUpdateRole(record.department_id, value)}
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
            title="Remove from Department"
            description="Are you sure you want to remove this user from the department?"
            onConfirm={() => handleRemoveDepartment(record.department_id)}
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

  // Get available departments (not already assigned to user)
  const availableDepartments = departments.filter(dept => 
    !userDepartments.some(ud => ud.department_id === dept.id)
  );

  return (
    <Card title="Department Assignments" size="small">
      {/* Add Department Section */}
      <PermissionGuard permission="departments.assign_users">
        <div style={{ marginBottom: 16 }}>
          <Space.Compact style={{ width: '100%' }}>
            <Select
              placeholder="Select department"
              style={{ flex: 1 }}
              value={selectedDepartment}
              onChange={setSelectedDepartment}
              loading={loadingDepartments}
              showSearch
              optionFilterProp="children"
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
              options={availableDepartments.map(dept => ({
                value: dept.id,
                label: dept.name,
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
              onClick={handleAddDepartment}
              loading={loading}
              disabled={!selectedDepartment}
            >
              Add to Department
            </Button>
          </Space.Compact>
        </div>
      </PermissionGuard>

      {/* User Departments Table */}
      <Table
        columns={columns}
        dataSource={userDepartments}
        rowKey="id"
        pagination={false}
        size="small"
        locale={{
          emptyText: 'User is not assigned to any departments'
        }}
      />
    </Card>
  );
}

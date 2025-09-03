'use client';

import { useState, useEffect } from 'react';
import { Modal, Form, Input, Button, message, Select, Space } from 'antd';
import { User, Role } from '@/types';
import { UserOutlined, MailOutlined, LockOutlined } from '@ant-design/icons';

interface UserFormProps {
  user?: User;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (userData: any) => Promise<void>;
  loading?: boolean;
}

export function UserForm({ user, isOpen, onClose, onSubmit, loading = false }: UserFormProps) {
  const [form] = Form.useForm();
  const [roles, setRoles] = useState<Role[]>([]);
  const [rolesLoading, setRolesLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchRoles();
      if (user) {
        form.setFieldsValue({
          email: user.email,
          full_name: user.full_name,
          role_id: user.roles?.[0]?.id
        });
      } else {
        form.resetFields();
      }
    }
  }, [isOpen, user, form]);

  const fetchRoles = async () => {
    try {
      setRolesLoading(true);
      const response = await fetch('/api/roles');
      if (response.ok) {
        const rolesData = await response.json();
        setRoles(rolesData);
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
      message.error('Failed to fetch roles');
    } finally {
      setRolesLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      await onSubmit(values);
      form.resetFields();
    } catch (error) {
      console.error('Form validation failed:', error);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      title={
        <Space>
          <UserOutlined />
          {user ? 'Edit User' : 'Create New User'}
        </Space>
      }
      open={isOpen}
      onCancel={handleCancel}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          Cancel
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={loading}
          onClick={handleSubmit}
        >
          {user ? 'Update User' : 'Create User'}
        </Button>,
      ]}
      width={600}
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
      >
        <Form.Item
          name="email"
          label="Email Address"
          rules={[
            { required: true, message: 'Please enter email address' },
            { type: 'email', message: 'Please enter a valid email address' }
          ]}
        >
          <Input
            prefix={<MailOutlined />}
            placeholder="Enter email address"
            disabled={!!user} // Don't allow email changes for existing users
          />
        </Form.Item>

        <Form.Item
          name="full_name"
          label="Full Name"
          rules={[
            { required: true, message: 'Please enter full name' },
            { min: 2, message: 'Name must be at least 2 characters' }
          ]}
        >
          <Input
            prefix={<UserOutlined />}
            placeholder="Enter full name"
          />
        </Form.Item>

        {!user && (
          <Form.Item
            name="password"
            label="Password"
            rules={[
              { required: true, message: 'Please enter password' },
              { min: 6, message: 'Password must be at least 6 characters' }
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Enter password"
            />
          </Form.Item>
        )}

        {user && (
          <Form.Item
            name="password"
            label="New Password (optional)"
            rules={[
              { min: 6, message: 'Password must be at least 6 characters' }
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Enter new password (leave blank to keep current)"
            />
          </Form.Item>
        )}

        <Form.Item
          name="role_id"
          label="Default Role"
          rules={[
            { required: true, message: 'Please select a role' }
          ]}
        >
          <Select
            placeholder="Select a role"
            loading={rolesLoading}
            showSearch
            optionFilterProp="children"
            filterOption={(input, option) =>
              (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
            }
            options={roles.map(role => ({
              value: role.id,
              label: `${role.name.replace('_', ' ').toUpperCase()} - ${role.description}`
            }))}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}

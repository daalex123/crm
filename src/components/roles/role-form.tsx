'use client';

import { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, Button, message, Checkbox, Divider, Typography, Space } from 'antd';
import { Role, Permission } from '@/types';

const { Title, Text } = Typography;
const { TextArea } = Input;

interface RoleFormProps {
  role?: Role;
  permissions: Permission[];
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (role: Omit<Role, 'id' | 'created_at' | 'updated_at'> & { permissions: string[] }) => void;
}

export function RoleForm({ role, permissions, isOpen, onClose, onSubmit }: RoleFormProps) {
  const [form] = Form.useForm();
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  useEffect(() => {
    if (role) {
      const rolePermissions = role.permissions?.map(p => p.id) || [];
      form.setFieldsValue({
        name: role.name,
        description: role.description,
      });
      setSelectedPermissions(rolePermissions);
    } else {
      form.resetFields();
      setSelectedPermissions([]);
    }
  }, [role, form]);

  const handleSubmit = async (values: any) => {
    try {
      await onSubmit({
        ...values,
        permissions: selectedPermissions,
      });
      message.success(role ? 'Role updated successfully!' : 'Role created successfully!');
      form.resetFields();
      setSelectedPermissions([]);
    } catch (error) {
      message.error('Failed to save role');
    }
  };

  // Group permissions by resource
  const groupedPermissions = permissions.reduce((acc: any, permission) => {
    const resource = permission.resource;
    if (!acc[resource]) {
      acc[resource] = [];
    }
    acc[resource].push(permission);
    return acc;
  }, {});

  const handlePermissionChange = (permissionId: string, checked: boolean) => {
    if (checked) {
      setSelectedPermissions(prev => [...prev, permissionId]);
    } else {
      setSelectedPermissions(prev => prev.filter(id => id !== permissionId));
    }
  };

  const handleSelectAll = (resource: string, checked: boolean) => {
    const resourcePermissions = groupedPermissions[resource] || [];
    const permissionIds = resourcePermissions.map((p: Permission) => p.id);
    
    if (checked) {
      setSelectedPermissions(prev => [...new Set([...prev, ...permissionIds])]);
    } else {
      setSelectedPermissions(prev => prev.filter(id => !permissionIds.includes(id)));
    }
  };

  const isResourceFullySelected = (resource: string) => {
    const resourcePermissions = groupedPermissions[resource] || [];
    return resourcePermissions.every((p: Permission) => selectedPermissions.includes(p.id));
  };

  const isResourcePartiallySelected = (resource: string) => {
    const resourcePermissions = groupedPermissions[resource] || [];
    const selectedCount = resourcePermissions.filter((p: Permission) => selectedPermissions.includes(p.id)).length;
    return selectedCount > 0 && selectedCount < resourcePermissions.length;
  };

  return (
    <Modal
      title={role ? 'Edit Role' : 'Create New Role'}
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={800}
      style={{ top: 20 }}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          name: '',
          description: '',
        }}
      >
        <Form.Item
          name="name"
          label="Role Name"
          rules={[
            { required: true, message: 'Please enter role name!' },
            { min: 2, message: 'Role name must be at least 2 characters!' },
            { max: 50, message: 'Role name must be less than 50 characters!' },
            { pattern: /^[a-z_]+$/, message: 'Role name can only contain lowercase letters and underscores!' }
          ]}
        >
          <Input placeholder="Enter role name (e.g., sales_manager)" disabled={role?.is_system_role} />
        </Form.Item>

        <Form.Item
          name="description"
          label="Description"
          rules={[
            { required: true, message: 'Please enter role description!' },
            { min: 10, message: 'Description must be at least 10 characters!' },
            { max: 200, message: 'Description must be less than 200 characters!' }
          ]}
        >
          <TextArea 
            rows={3} 
            placeholder="Enter a description of what this role can do"
            disabled={role?.is_system_role}
          />
        </Form.Item>

        <Divider />

        <div style={{ marginBottom: 16 }}>
          <Title level={5}>Permissions</Title>
          <Text type="secondary">
            Select the permissions that this role should have. Permissions are grouped by resource.
          </Text>
        </div>

        <div style={{ maxHeight: 400, overflowY: 'auto', border: '1px solid #d9d9d9', borderRadius: 6, padding: 16 }}>
          {Object.entries(groupedPermissions).map(([resource, resourcePermissions]) => (
            <div key={resource} style={{ marginBottom: 24 }}>
              <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Checkbox
                  checked={isResourceFullySelected(resource)}
                  indeterminate={isResourcePartiallySelected(resource)}
                  onChange={(e) => handleSelectAll(resource, e.target.checked)}
                />
                <Title level={5} style={{ margin: 0, textTransform: 'capitalize' }}>
                  {resource.replace('_', ' ')}
                </Title>
              </div>
              
              <div style={{ marginLeft: 24, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(resourcePermissions as Permission[]).map((permission) => (
                  <div key={permission.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Checkbox
                      checked={selectedPermissions.includes(permission.id)}
                      onChange={(e) => handlePermissionChange(permission.id, e.target.checked)}
                    />
                    <div style={{ flex: 1 }}>
                      <Text strong style={{ textTransform: 'capitalize' }}>
                        {permission.action.replace('_', ' ')}
                      </Text>
                      {permission.description && (
                        <div>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {permission.description}
                          </Text>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 16, textAlign: 'right' }}>
          <Space>
            <Button onClick={onClose}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" disabled={role?.is_system_role}>
              {role ? 'Update Role' : 'Create Role'}
            </Button>
          </Space>
        </div>
      </Form>
    </Modal>
  );
}

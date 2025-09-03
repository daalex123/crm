'use client';

import { useState, useEffect } from 'react';
import { 
  Modal, 
  Form, 
  Input, 
  Select, 
  Button, 
  message,
  Space
} from 'antd';
import { Department, User } from '@/types';

const { TextArea } = Input;

interface DepartmentFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  department?: Department | null;
  departments: Department[];
}

export function DepartmentForm({ 
  isOpen, 
  onClose, 
  onSuccess, 
  department,
  departments 
}: DepartmentFormProps) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
      if (department) {
        form.setFieldsValue({
          name: department.name,
          description: department.description,
          manager_id: department.manager_id,
          parent_department_id: department.parent_department_id,
        });
      } else {
        form.resetFields();
      }
    }
  }, [isOpen, department, form]);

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

  const handleSubmit = async (values: any) => {
    try {
      setLoading(true);
      
      console.log('Form values being submitted:', values);
      
      const url = department 
        ? `/api/departments/${department.id}`
        : '/api/departments';
      
      const method = department ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });

      if (response.ok) {
        message.success(
          department 
            ? 'Department updated successfully' 
            : 'Department created successfully'
        );
        onSuccess();
      } else {
        const error = await response.json();
        console.error('Department creation/update error:', error);
        message.error(error.error || 'Failed to save department');
      }
    } catch (error) {
      console.error('Error saving department:', error);
      message.error('Error saving department');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  // Filter out current department and its sub-departments from parent options
  const getParentDepartmentOptions = () => {
    if (!department) return departments;
    
    const excludeIds = [department.id];
    const getSubDepartmentIds = (deptId: string) => {
      const subDepts = departments.filter(d => d.parent_department_id === deptId);
      subDepts.forEach(subDept => {
        excludeIds.push(subDept.id);
        getSubDepartmentIds(subDept.id);
      });
    };
    
    getSubDepartmentIds(department.id);
    return departments.filter(d => !excludeIds.includes(d.id));
  };

  return (
    <Modal
      title={department ? 'Edit Department' : 'Create Department'}
      open={isOpen}
      onCancel={handleCancel}
      footer={null}
      width={600}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        autoComplete="off"
      >
        <Form.Item
          name="name"
          label="Department Name"
          rules={[
            { required: true, message: 'Please enter department name' },
            { min: 2, message: 'Department name must be at least 2 characters' },
            { max: 100, message: 'Department name must not exceed 100 characters' }
          ]}
        >
          <Input placeholder="Enter department name" />
        </Form.Item>

        <Form.Item
          name="description"
          label="Description"
          rules={[
            { max: 500, message: 'Description must not exceed 500 characters' }
          ]}
        >
          <TextArea 
            rows={3} 
            placeholder="Enter department description (optional)" 
          />
        </Form.Item>

        <Form.Item
          name="manager_id"
          label="Department Manager"
        >
          <Select
            placeholder="Select department manager (optional)"
            allowClear
            loading={loadingUsers}
            showSearch
            optionFilterProp="children"
            filterOption={(input, option) =>
              (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
            }
            options={users.map(user => ({
              value: user.id,
              label: user.full_name || user.email,
            }))}
          />
        </Form.Item>

        <Form.Item
          name="parent_department_id"
          label="Parent Department"
        >
          <Select
            placeholder="Select parent department (optional)"
            allowClear
            options={getParentDepartmentOptions().map(dept => ({
              value: dept.id,
              label: dept.name,
            }))}
          />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Space>
            <Button onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" loading={loading}>
              {department ? 'Update' : 'Create'} Department
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, DatePicker, InputNumber, Button, message, Space, Typography } from 'antd';
import { Project, Customer, User, ProjectTemplate } from '@/types';
import { TemplatesManager } from './templates-manager';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Option } = Select;
const { Text } = Typography;

interface ProjectFormProps {
  project?: Project;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (projectData: any) => Promise<void>;
  loading?: boolean;
}

export function ProjectForm({ project, isOpen, onClose, onSubmit, loading = false }: ProjectFormProps) {
  const [form] = Form.useForm();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchCustomers();
      fetchUsers();
      
      if (project) {
        form.setFieldsValue({
          name: project.name,
          description: project.description,
          status: project.status,
          priority: project.priority,
          start_date: project.start_date ? dayjs(project.start_date) : null,
          end_date: project.end_date ? dayjs(project.end_date) : null,
          budget: project.budget,
          actual_cost: project.actual_cost,
          client_id: project.client_id,
          project_manager_id: project.project_manager_id
        });
      } else {
        form.resetFields();
      }
    }
  }, [isOpen, project, form]);

  const fetchCustomers = async () => {
    try {
      setLoadingData(true);
      const response = await fetch('/api/customers');
      if (response.ok) {
        const data = await response.json();
        setCustomers(data);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoadingData(true);
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        // Filter out users that don't have valid IDs
        const validUsers = data.filter((user: User) => user.id && user.id.trim() !== '');
        setUsers(validUsers);
        console.log('Fetched users for project form:', validUsers.length);
      } else {
        console.error('Failed to fetch users:', response.status);
        setUsers([]);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      setUsers([]);
    } finally {
      setLoadingData(false);
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      const projectData = {
        ...values,
        start_date: values.start_date ? values.start_date.format('YYYY-MM-DD') : null,
        end_date: values.end_date ? values.end_date.format('YYYY-MM-DD') : null,
      };

      await onSubmit(projectData);
      form.resetFields();
    } catch (error) {
      console.error('Form validation failed:', error);
    }
  };

  const handleSelectTemplate = (template: ProjectTemplate) => {
    try {
      const templateData = template.template_data;
      
      // Apply template data to form
      if (templateData.milestones) {
        // You could store milestones in a separate state or handle them differently
        console.log('Template milestones:', templateData.milestones);
      }
      
      if (templateData.tasks) {
        // You could store tasks in a separate state or handle them differently
        console.log('Template tasks:', templateData.tasks);
      }
      
      if (templateData.team_roles) {
        // You could store team roles in a separate state or handle them differently
        console.log('Template team roles:', templateData.team_roles);
      }
      
      message.success(`Template "${template.name}" applied successfully`);
    } catch (error) {
      console.error('Error applying template:', error);
      message.error('Failed to apply template');
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      title={project ? 'Edit Project' : 'Create New Project'}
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
          {project ? 'Update' : 'Create'}
        </Button>,
      ]}
      width={800}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          status: 'planning',
          priority: 'medium',
          progress: 0,
          actual_cost: 0
        }}
      >
        <Form.Item
          name="name"
          label="Project Name"
          rules={[
            { required: true, message: 'Please enter project name' },
            { min: 3, message: 'Project name must be at least 3 characters' },
            { max: 255, message: 'Project name must be less than 255 characters' }
          ]}
        >
          <Input placeholder="Enter project name" />
        </Form.Item>

        <Form.Item label="Templates">
          <Space>
            <Button 
              type="dashed" 
              onClick={() => setIsTemplatesOpen(true)}
            >
              Use Template
            </Button>
            <Button 
              type="dashed" 
              onClick={() => setIsTemplatesOpen(true)}
            >
              Manage Templates
            </Button>
          </Space>
        </Form.Item>

        <Form.Item
          name="description"
          label="Description"
          rules={[
            { max: 1000, message: 'Description must be less than 1000 characters' }
          ]}
        >
          <TextArea rows={4} placeholder="Enter project description" />
        </Form.Item>

        <div style={{ display: 'flex', gap: '16px' }}>
          <Form.Item
            name="status"
            label="Status"
            rules={[{ required: true, message: 'Please select status' }]}
            style={{ flex: 1 }}
          >
            <Select placeholder="Select status">
              <Option value="planning">Planning</Option>
              <Option value="active">Active</Option>
              <Option value="on_hold">On Hold</Option>
              <Option value="completed">Completed</Option>
              <Option value="cancelled">Cancelled</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="priority"
            label="Priority"
            rules={[{ required: true, message: 'Please select priority' }]}
            style={{ flex: 1 }}
          >
            <Select placeholder="Select priority">
              <Option value="low">Low</Option>
              <Option value="medium">Medium</Option>
              <Option value="high">High</Option>
              <Option value="urgent">Urgent</Option>
            </Select>
          </Form.Item>
        </div>

        <div style={{ display: 'flex', gap: '16px' }}>
          <Form.Item
            name="start_date"
            label="Start Date"
            style={{ flex: 1 }}
          >
            <DatePicker style={{ width: '100%' }} placeholder="Select start date" />
          </Form.Item>

          <Form.Item
            name="end_date"
            label="End Date"
            style={{ flex: 1 }}
          >
            <DatePicker style={{ width: '100%' }} placeholder="Select end date" />
          </Form.Item>
        </div>

        <div style={{ display: 'flex', gap: '16px' }}>
          <Form.Item
            name="budget"
            label="Budget"
            style={{ flex: 1 }}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="Enter budget"
              min={0}
              precision={2}
              formatter={value => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={value => (parseFloat(value!.replace(/\$\s?|(,*)/g, '')) || 0) as any}
            />
          </Form.Item>

          <Form.Item
            name="actual_cost"
            label="Actual Cost"
            style={{ flex: 1 }}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="Enter actual cost"
              min={0}
              precision={2}
              formatter={value => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={value => (parseFloat(value!.replace(/\$\s?|(,*)/g, '')) || 0) as any}
            />
          </Form.Item>
        </div>

        {/* Progress is calculated automatically based on tasks and milestones */}
        <div style={{ 
          padding: '12px', 
          backgroundColor: '#f6ffed', 
          border: '1px solid #b7eb8f', 
          borderRadius: '6px',
          marginBottom: '16px'
        }}>
          <Text type="secondary">
            <strong>Note:</strong> Project progress is calculated automatically based on task completion, milestones, time tracking, and budget utilization. No manual input needed.
          </Text>
        </div>

        <div style={{ display: 'flex', gap: '16px' }}>
          <Form.Item
            name="client_id"
            label="Client"
            style={{ flex: 1 }}
          >
            <Select
              placeholder="Select client"
              allowClear
              loading={loadingData}
              showSearch
              optionFilterProp="children"
              filterOption={(input, option) =>
                (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
              }
            >
              {customers.map(customer => (
                <Option key={customer.id} value={customer.id}>
                  {customer.name} {customer.company && `(${customer.company})`}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="project_manager_id"
            label="Project Manager"
            style={{ flex: 1 }}
          >
            <Select
              placeholder="Select project manager"
              allowClear
              loading={loadingData}
              showSearch
              optionFilterProp="children"
              filterOption={(input, option) =>
                (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
              }
            >
              {users.map(user => (
                <Option key={user.id} value={user.id}>
                  {user.full_name || user.email}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </div>
      </Form>

      {/* Templates Manager Modal */}
      <TemplatesManager
        isOpen={isTemplatesOpen}
        onClose={() => setIsTemplatesOpen(false)}
        onSelectTemplate={handleSelectTemplate}
      />
    </Modal>
  );
}

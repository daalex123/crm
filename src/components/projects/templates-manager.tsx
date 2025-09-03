'use client';

import { useState, useEffect } from 'react';
import { 
  Modal, 
  Form, 
  Input, 
  Button, 
  Table, 
  Space, 
  Tag, 
  Typography, 
  message,
  Popconfirm,
  Card,
  Row,
  Col,
  Statistic,
  Switch,
  Select
} from 'antd';
import { 
  PlusOutlined, 
  DeleteOutlined,
  EditOutlined,
  FileTextOutlined,
  CopyOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { ProjectTemplate } from '@/types';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Option } = Select;
const { Title, Text } = Typography;

interface TemplatesManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate?: (template: ProjectTemplate) => void;
}

export function TemplatesManager({ isOpen, onClose, onSelectTemplate }: TemplatesManagerProps) {
  const [templates, setTemplates] = useState<ProjectTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<ProjectTemplate | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    if (isOpen) {
      fetchTemplates();
    }
  }, [isOpen]);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/project-templates');
      if (!response.ok) {
        throw new Error('Failed to fetch templates');
      }
      const data = await response.json();
      setTemplates(data);
    } catch (error) {
      console.error('Error fetching templates:', error);
      message.error('Failed to fetch templates');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTemplate = () => {
    setEditingTemplate(null);
    form.resetFields();
    setIsFormOpen(true);
  };

  const handleEditTemplate = (template: ProjectTemplate) => {
    setEditingTemplate(template);
    form.setFieldsValue({
      name: template.name,
      description: template.description,
      is_public: template.is_public,
      template_data: JSON.stringify(template.template_data, null, 2)
    });
    setIsFormOpen(true);
  };

  const handleDeleteTemplate = async (templateId: string) => {
    try {
      const response = await fetch(`/api/project-templates/${templateId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete template');
      }

      message.success('Template deleted successfully');
      fetchTemplates();
    } catch (error) {
      console.error('Error deleting template:', error);
      message.error('Failed to delete template');
    }
  };

  const handleUseTemplate = (template: ProjectTemplate) => {
    if (onSelectTemplate) {
      onSelectTemplate(template);
      onClose();
    } else {
      message.info('Template selected. You can now create a project from this template.');
    }
  };

  const handleFormSubmit = async () => {
    try {
      const values = await form.validateFields();
      setFormLoading(true);

      let templateData;
      try {
        templateData = JSON.parse(values.template_data);
      } catch (error) {
        message.error('Invalid JSON format for template data');
        return;
      }

      const templatePayload = {
        ...values,
        template_data: templateData
      };

      const url = editingTemplate 
        ? `/api/project-templates/${editingTemplate.id}`
        : '/api/project-templates';
      const method = editingTemplate ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(templatePayload),
      });

      if (!response.ok) {
        throw new Error(`Failed to ${editingTemplate ? 'update' : 'create'} template`);
      }

      message.success(`Template ${editingTemplate ? 'updated' : 'created'} successfully`);
      setIsFormOpen(false);
      setEditingTemplate(null);
      form.resetFields();
      fetchTemplates();
    } catch (error) {
      console.error('Error saving template:', error);
      message.error(error instanceof Error ? error.message : 'Failed to save template');
    } finally {
      setFormLoading(false);
    }
  };

  // Calculate template statistics
  const totalTemplates = templates.length;
  const publicTemplates = templates.filter(t => t.is_public).length;
  const privateTemplates = templates.filter(t => !t.is_public).length;

  const columns = [
    {
      title: 'Template',
      key: 'template',
      render: (record: ProjectTemplate) => (
        <div>
          <div style={{ fontWeight: 500 }}>{record.name}</div>
          {record.description && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.description.length > 50 
                ? `${record.description.substring(0, 50)}...` 
                : record.description}
            </Text>
          )}
        </div>
      ),
    },
    {
      title: 'Visibility',
      dataIndex: 'is_public',
      key: 'is_public',
      render: (isPublic: boolean) => (
        <Tag color={isPublic ? 'green' : 'blue'}>
          {isPublic ? 'Public' : 'Private'}
        </Tag>
      ),
    },
    {
      title: 'Created',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date: string) => dayjs(date).format('MMM DD, YYYY'),
    },
    {
      title: 'Created By',
      key: 'created_by',
      render: (record: ProjectTemplate) => (
        <Text type="secondary">
          {record.created_by_user?.full_name || record.created_by_user?.email || 'Unknown'}
        </Text>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: ProjectTemplate) => (
        <Space>
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => handleUseTemplate(record)}
          >
            Use
          </Button>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEditTemplate(record)}
          >
            Edit
          </Button>
          <Popconfirm
            title="Delete Template"
            description="Are you sure you want to delete this template?"
            onConfirm={() => handleDeleteTemplate(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
            >
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Modal
      title="Project Templates"
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={1200}
    >
      {/* Template Statistics */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card>
            <Statistic
              title="Total Templates"
              value={totalTemplates}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="Public Templates"
              value={publicTemplates}
              valueStyle={{ color: '#3f8600' }}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="Private Templates"
              value={privateTemplates}
              valueStyle={{ color: '#1890ff' }}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Templates Table */}
      <Card
        title="Templates List"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleCreateTemplate}
          >
            Create Template
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={templates}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} templates`,
          }}
        />
      </Card>

      {/* Template Form Modal */}
      <Modal
        title={editingTemplate ? 'Edit Template' : 'Create New Template'}
        open={isFormOpen}
        onCancel={() => {
          setIsFormOpen(false);
          setEditingTemplate(null);
          form.resetFields();
        }}
        footer={[
          <Button key="cancel" onClick={() => {
            setIsFormOpen(false);
            setEditingTemplate(null);
            form.resetFields();
          }}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={formLoading}
            onClick={handleFormSubmit}
          >
            {editingTemplate ? 'Update' : 'Create'}
          </Button>,
        ]}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            is_public: false,
            template_data: JSON.stringify({
              milestones: [],
              tasks: [],
              team_roles: []
            }, null, 2)
          }}
        >
          <Form.Item
            name="name"
            label="Template Name"
            rules={[
              { required: true, message: 'Please enter template name' },
              { min: 3, message: 'Template name must be at least 3 characters' },
              { max: 255, message: 'Template name must be less than 255 characters' }
            ]}
          >
            <Input placeholder="Enter template name" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[
              { max: 1000, message: 'Description must be less than 1000 characters' }
            ]}
          >
            <TextArea rows={3} placeholder="Enter template description" />
          </Form.Item>

          <Form.Item
            name="is_public"
            label="Public Template"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>

          <Form.Item
            name="template_data"
            label="Template Data (JSON)"
            rules={[
              { required: true, message: 'Please enter template data' },
              { 
                validator: (_, value) => {
                  try {
                    JSON.parse(value);
                    return Promise.resolve();
                  } catch (error) {
                    return Promise.reject(new Error('Invalid JSON format'));
                  }
                }
              }
            ]}
          >
            <TextArea 
              rows={10} 
              placeholder="Enter template data in JSON format"
              style={{ fontFamily: 'monospace' }}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Modal>
  );
}

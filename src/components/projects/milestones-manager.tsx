'use client';

import { useState, useEffect } from 'react';
import { 
  Modal, 
  Form, 
  Input, 
  Select, 
  DatePicker, 
  Button, 
  Table, 
  Space, 
  Tag, 
  Typography, 
  message,
  Popconfirm,
  Timeline,
  Progress,
  Card,
  Row,
  Col,
  Statistic
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import { ProjectMilestone } from '@/types';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Option } = Select;
const { Title, Text } = Typography;

interface MilestonesManagerProps {
  projectId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function MilestonesManager({ projectId, isOpen, onClose }: MilestonesManagerProps) {
  const [milestones, setMilestones] = useState<ProjectMilestone[]>([]);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<ProjectMilestone | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    if (isOpen) {
      fetchMilestones();
    }
  }, [isOpen, projectId]);

  const fetchMilestones = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/projects/${projectId}/milestones`);
      if (!response.ok) {
        throw new Error('Failed to fetch milestones');
      }
      const data = await response.json();
      setMilestones(data);
    } catch (error) {
      console.error('Error fetching milestones:', error);
      message.error('Failed to fetch milestones');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMilestone = () => {
    setEditingMilestone(null);
    form.resetFields();
    setIsFormOpen(true);
  };

  const handleEditMilestone = (milestone: ProjectMilestone) => {
    setEditingMilestone(milestone);
    form.setFieldsValue({
      name: milestone.name,
      description: milestone.description,
      due_date: milestone.due_date ? dayjs(milestone.due_date) : null,
      status: milestone.status
    });
    setIsFormOpen(true);
  };

  const handleDeleteMilestone = async (milestoneId: string) => {
    try {
      const response = await fetch(`/api/projects/${projectId}/milestones/${milestoneId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete milestone');
      }

      message.success('Milestone deleted successfully');
      fetchMilestones();
    } catch (error) {
      console.error('Error deleting milestone:', error);
      message.error('Failed to delete milestone');
    }
  };

  const handleFormSubmit = async () => {
    try {
      const values = await form.validateFields();
      setFormLoading(true);

      const milestoneData = {
        ...values,
        due_date: values.due_date ? values.due_date.format('YYYY-MM-DD') : null,
      };

      const url = editingMilestone 
        ? `/api/projects/${projectId}/milestones/${editingMilestone.id}`
        : `/api/projects/${projectId}/milestones`;
      const method = editingMilestone ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(milestoneData),
      });

      if (!response.ok) {
        throw new Error(`Failed to ${editingMilestone ? 'update' : 'create'} milestone`);
      }

      message.success(`Milestone ${editingMilestone ? 'updated' : 'created'} successfully`);
      setIsFormOpen(false);
      setEditingMilestone(null);
      form.resetFields();
      fetchMilestones();
    } catch (error) {
      console.error('Error saving milestone:', error);
      message.error(error instanceof Error ? error.message : 'Failed to save milestone');
    } finally {
      setFormLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'green';
      case 'in_progress': return 'blue';
      case 'overdue': return 'red';
      case 'pending': return 'default';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircleOutlined />;
      case 'overdue': return <ExclamationCircleOutlined />;
      default: return <ClockCircleOutlined />;
    }
  };

  // Calculate milestone statistics
  const totalMilestones = milestones.length;
  const completedMilestones = milestones.filter(m => m.status === 'completed').length;
  const overdueMilestones = milestones.filter(m => m.status === 'overdue').length;
  const completionRate = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

  const columns = [
    {
      title: 'Milestone',
      key: 'milestone',
      render: (record: ProjectMilestone) => (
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
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)} icon={getStatusIcon(status)}>
          {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
        </Tag>
      ),
    },
    {
      title: 'Due Date',
      dataIndex: 'due_date',
      key: 'due_date',
      render: (date: string) => date ? dayjs(date).format('MMM DD, YYYY') : 'No date',
    },
    {
      title: 'Completed Date',
      dataIndex: 'completed_date',
      key: 'completed_date',
      render: (date: string) => date ? dayjs(date).format('MMM DD, YYYY') : '-',
    },
    {
      title: 'Tasks',
      key: 'tasks',
      render: (record: ProjectMilestone) => (
        <Text type="secondary">
          {record.tasks?.length || 0} tasks
        </Text>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: ProjectMilestone) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEditMilestone(record)}
          >
            Edit
          </Button>
          <Popconfirm
            title="Delete Milestone"
            description="Are you sure you want to delete this milestone?"
            onConfirm={() => handleDeleteMilestone(record.id)}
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
      title="Manage Project Milestones"
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={1200}
    >
      {/* Milestone Statistics */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Milestones"
              value={totalMilestones}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Completed"
              value={completedMilestones}
              valueStyle={{ color: '#3f8600' }}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Overdue"
              value={overdueMilestones}
              valueStyle={{ color: '#cf1322' }}
              prefix={<ExclamationCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Completion Rate"
              value={completionRate}
              suffix="%"
              valueStyle={{ color: '#1890ff' }}
            />
            <Progress 
              percent={completionRate} 
              size="small" 
              style={{ marginTop: 8 }}
            />
          </Card>
        </Col>
      </Row>

      {/* Milestone Timeline View */}
      <Card title="Milestone Timeline" style={{ marginBottom: 24 }}>
        <Timeline>
          {milestones.map(milestone => (
            <Timeline.Item
              key={milestone.id}
              color={getStatusColor(milestone.status)}
              dot={getStatusIcon(milestone.status)}
            >
              <div>
                <Text strong>{milestone.name}</Text>
                {milestone.description && (
                  <div>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {milestone.description}
                    </Text>
                  </div>
                )}
                <div style={{ marginTop: 4 }}>
                  <Tag size="small" color={getStatusColor(milestone.status)}>
                    {milestone.status.replace('_', ' ')}
                  </Tag>
                  {milestone.due_date && (
                    <Text type="secondary" style={{ fontSize: 12, marginLeft: 8 }}>
                      Due: {dayjs(milestone.due_date).format('MMM DD, YYYY')}
                    </Text>
                  )}
                  {milestone.completed_date && (
                    <Text type="secondary" style={{ fontSize: 12, marginLeft: 8 }}>
                      Completed: {dayjs(milestone.completed_date).format('MMM DD, YYYY')}
                    </Text>
                  )}
                </div>
              </div>
            </Timeline.Item>
          ))}
        </Timeline>
      </Card>

      {/* Milestones Table */}
      <Card
        title="Milestones List"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleCreateMilestone}
          >
            Add Milestone
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={milestones}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} milestones`,
          }}
        />
      </Card>

      {/* Milestone Form Modal */}
      <Modal
        title={editingMilestone ? 'Edit Milestone' : 'Create New Milestone'}
        open={isFormOpen}
        onCancel={() => {
          setIsFormOpen(false);
          setEditingMilestone(null);
          form.resetFields();
        }}
        footer={[
          <Button key="cancel" onClick={() => {
            setIsFormOpen(false);
            setEditingMilestone(null);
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
            {editingMilestone ? 'Update' : 'Create'}
          </Button>,
        ]}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            status: 'pending'
          }}
        >
          <Form.Item
            name="name"
            label="Milestone Name"
            rules={[
              { required: true, message: 'Please enter milestone name' },
              { min: 3, message: 'Milestone name must be at least 3 characters' },
              { max: 255, message: 'Milestone name must be less than 255 characters' }
            ]}
          >
            <Input placeholder="Enter milestone name" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[
              { max: 1000, message: 'Description must be less than 1000 characters' }
            ]}
          >
            <TextArea rows={4} placeholder="Enter milestone description" />
          </Form.Item>

          <div style={{ display: 'flex', gap: '16px' }}>
            <Form.Item
              name="due_date"
              label="Due Date"
              style={{ flex: 1 }}
            >
              <DatePicker style={{ width: '100%' }} placeholder="Select due date" />
            </Form.Item>

            <Form.Item
              name="status"
              label="Status"
              rules={[{ required: true, message: 'Please select status' }]}
              style={{ flex: 1 }}
            >
              <Select placeholder="Select status">
                <Option value="pending">Pending</Option>
                <Option value="in_progress">In Progress</Option>
                <Option value="completed">Completed</Option>
                <Option value="overdue">Overdue</Option>
              </Select>
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </Modal>
  );
}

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
  InputNumber,
  Card,
  Row,
  Col,
  Statistic,
  Progress,
  Avatar
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  UserOutlined,
  CalendarOutlined,
  HourglassOutlined,
  FileOutlined,
  MessageOutlined
} from '@ant-design/icons';
import { ProjectTask, ProjectMilestone, User } from '@/types';
import { TimeTracking } from './time-tracking';
import { FileManager } from './file-manager';
import { CommentsManager } from './comments-manager';
import { PermissionGuard } from '@/components/auth/permission-guard';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Option } = Select;
const { Title, Text } = Typography;

interface TasksManagerProps {
  projectId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function TasksManager({ projectId, isOpen, onClose }: TasksManagerProps) {
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [milestones, setMilestones] = useState<ProjectMilestone[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<ProjectTask | null>(null);
  const [isTimeTrackingOpen, setIsTimeTrackingOpen] = useState(false);
  const [selectedTaskForTimeTracking, setSelectedTaskForTimeTracking] = useState<string | null>(null);
  const [isFileManagerOpen, setIsFileManagerOpen] = useState(false);
  const [selectedTaskForFileManager, setSelectedTaskForFileManager] = useState<string | null>(null);
  const [isCommentsManagerOpen, setIsCommentsManagerOpen] = useState(false);
  const [selectedTaskForCommentsManager, setSelectedTaskForCommentsManager] = useState<string | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    if (isOpen) {
      fetchTasks();
      fetchMilestones();
      fetchUsers();
    }
  }, [isOpen, projectId]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/projects/${projectId}/tasks`);
      if (!response.ok) {
        throw new Error('Failed to fetch tasks');
      }
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      message.error('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchMilestones = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}/milestones`);
      if (response.ok) {
        const data = await response.json();
        setMilestones(data);
      }
    } catch (error) {
      console.error('Error fetching milestones:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleCreateTask = () => {
    setEditingTask(null);
    form.resetFields();
    setIsFormOpen(true);
  };

  const handleEditTask = (task: ProjectTask) => {
    setEditingTask(task);
    form.setFieldsValue({
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      due_date: task.due_date ? dayjs(task.due_date) : null,
      assigned_to: task.assigned_to,
      milestone_id: task.milestone_id,
      estimated_hours: task.estimated_hours,
      actual_hours: task.actual_hours
    });
    setIsFormOpen(true);
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      const response = await fetch(`/api/projects/${projectId}/tasks/${taskId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete task');
      }

      message.success('Task deleted successfully');
      fetchTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
      message.error('Failed to delete task');
    }
  };

  const handleFormSubmit = async () => {
    try {
      const values = await form.validateFields();
      setFormLoading(true);

      const taskData = {
        ...values,
        due_date: values.due_date ? values.due_date.format('YYYY-MM-DD') : null,
      };

      const url = editingTask 
        ? `/api/projects/${projectId}/tasks/${editingTask.id}`
        : `/api/projects/${projectId}/tasks`;
      const method = editingTask ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(taskData),
      });

      if (!response.ok) {
        throw new Error(`Failed to ${editingTask ? 'update' : 'create'} task`);
      }

      message.success(`Task ${editingTask ? 'updated' : 'created'} successfully`);
      setIsFormOpen(false);
      setEditingTask(null);
      form.resetFields();
      fetchTasks();
    } catch (error) {
      console.error('Error saving task:', error);
      message.error(error instanceof Error ? error.message : 'Failed to save task');
    } finally {
      setFormLoading(false);
    }
  };

  const handleTimeTracking = (taskId: string) => {
    setSelectedTaskForTimeTracking(taskId);
    setIsTimeTrackingOpen(true);
  };

  const handleFileManager = (taskId: string) => {
    setSelectedTaskForFileManager(taskId);
    setIsFileManagerOpen(true);
  };

  const handleCommentsManager = (taskId: string) => {
    setSelectedTaskForCommentsManager(taskId);
    setIsCommentsManagerOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'green';
      case 'in_progress': return 'blue';
      case 'review': return 'orange';
      case 'cancelled': return 'red';
      case 'todo': return 'default';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'green';
      case 'medium': return 'blue';
      case 'high': return 'orange';
      case 'urgent': return 'red';
      default: return 'default';
    }
  };

  // Calculate task statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
  const overdueTasks = tasks.filter(t => {
    if (!t.due_date || t.status === 'completed') return false;
    return dayjs(t.due_date).isBefore(dayjs(), 'day');
  }).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const columns = [
    {
      title: 'Task',
      key: 'task',
      render: (record: ProjectTask) => (
        <div>
          <div style={{ fontWeight: 500 }}>{record.title}</div>
          {record.description && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.description.length > 50 
                ? `${record.description.substring(0, 50)}...` 
                : record.description}
            </Text>
          )}
          {record.milestone && (
            <div style={{ marginTop: 4 }}>
              <Tag size="small" color="blue">
                {record.milestone.name}
              </Tag>
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
        </Tag>
      ),
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => (
        <Tag color={getPriorityColor(priority)}>
          {priority.charAt(0).toUpperCase() + priority.slice(1)}
        </Tag>
      ),
    },
    {
      title: 'Assigned To',
      key: 'assigned_to',
      render: (record: ProjectTask) => (
        record.assigned_user ? (
          <Space>
            <Avatar size="small" icon={<UserOutlined />} />
            {record.assigned_user.full_name || record.assigned_user.email}
          </Space>
        ) : (
          <Text type="secondary">Unassigned</Text>
        )
      ),
    },
    {
      title: 'Due Date',
      dataIndex: 'due_date',
      key: 'due_date',
      render: (date: string) => date ? dayjs(date).format('MMM DD, YYYY') : 'No date',
    },
    {
      title: 'Time',
      key: 'time',
      render: (record: ProjectTask) => (
        <div>
          {record.estimated_hours && (
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Est: {record.estimated_hours}h
              </Text>
            </div>
          )}
          {record.actual_hours && record.actual_hours > 0 && (
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Actual: {record.actual_hours}h
              </Text>
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: ProjectTask) => (
        <Space>
          <PermissionGuard permission="projects.manage_tasks">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEditTask(record)}
            >
              Edit
            </Button>
          </PermissionGuard>
          
          <PermissionGuard permission="projects.track_time">
            <Button
              type="text"
              icon={<ClockCircleOutlined />}
              onClick={() => handleTimeTracking(record.id)}
            >
              Time
            </Button>
          </PermissionGuard>
          
          <PermissionGuard permission="projects.manage_files">
            <Button
              type="text"
              icon={<FileOutlined />}
              onClick={() => handleFileManager(record.id)}
            >
              Files
            </Button>
          </PermissionGuard>
          
          <PermissionGuard permission="projects.manage_comments">
            <Button
              type="text"
              icon={<MessageOutlined />}
              onClick={() => handleCommentsManager(record.id)}
            >
              Comments
            </Button>
          </PermissionGuard>
          
          <PermissionGuard permission="projects.manage_tasks">
            <Popconfirm
              title="Delete Task"
              description="Are you sure you want to delete this task?"
              onConfirm={() => handleDeleteTask(record.id)}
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
          </PermissionGuard>
        </Space>
      ),
    },
  ];

  return (
    <Modal
      title="Manage Project Tasks"
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={1400}
    >
      {/* Task Statistics */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Tasks"
              value={totalTasks}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Completed"
              value={completedTasks}
              valueStyle={{ color: '#3f8600' }}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="In Progress"
              value={inProgressTasks}
              valueStyle={{ color: '#1890ff' }}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Completion Rate"
              value={completionRate}
              suffix="%"
              valueStyle={{ color: '#722ed1' }}
            />
            <Progress 
              percent={completionRate} 
              size="small" 
              style={{ marginTop: 8 }}
            />
          </Card>
        </Col>
      </Row>

      {/* Tasks Table */}
      <Card
        title="Tasks List"
        extra={
          <PermissionGuard permission="projects.manage_tasks">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleCreateTask}
            >
              Add Task
            </Button>
          </PermissionGuard>
        }
      >
        <Table
          columns={columns}
          dataSource={tasks}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} tasks`,
          }}
        />
      </Card>

      {/* Task Form Modal */}
      <Modal
        title={editingTask ? 'Edit Task' : 'Create New Task'}
        open={isFormOpen}
        onCancel={() => {
          setIsFormOpen(false);
          setEditingTask(null);
          form.resetFields();
        }}
        footer={[
          <Button key="cancel" onClick={() => {
            setIsFormOpen(false);
            setEditingTask(null);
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
            {editingTask ? 'Update' : 'Create'}
          </Button>,
        ]}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            status: 'todo',
            priority: 'medium'
          }}
        >
          <Form.Item
            name="title"
            label="Task Title"
            rules={[
              { required: true, message: 'Please enter task title' },
              { min: 3, message: 'Task title must be at least 3 characters' },
              { max: 255, message: 'Task title must be less than 255 characters' }
            ]}
          >
            <Input placeholder="Enter task title" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[
              { max: 1000, message: 'Description must be less than 1000 characters' }
            ]}
          >
            <TextArea rows={4} placeholder="Enter task description" />
          </Form.Item>

          <div style={{ display: 'flex', gap: '16px' }}>
            <Form.Item
              name="status"
              label="Status"
              rules={[{ required: true, message: 'Please select status' }]}
              style={{ flex: 1 }}
            >
              <Select placeholder="Select status">
                <Option value="todo">Todo</Option>
                <Option value="in_progress">In Progress</Option>
                <Option value="review">Review</Option>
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
              name="assigned_to"
              label="Assigned To"
              style={{ flex: 1 }}
            >
              <Select
                placeholder="Select assignee"
                allowClear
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

            <Form.Item
              name="milestone_id"
              label="Milestone"
              style={{ flex: 1 }}
            >
              <Select
                placeholder="Select milestone"
                allowClear
                showSearch
                optionFilterProp="children"
                filterOption={(input, option) =>
                  (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                }
              >
                {milestones.map(milestone => (
                  <Option key={milestone.id} value={milestone.id}>
                    {milestone.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <Form.Item
              name="due_date"
              label="Due Date"
              style={{ flex: 1 }}
            >
              <DatePicker style={{ width: '100%' }} placeholder="Select due date" />
            </Form.Item>

            <Form.Item
              name="estimated_hours"
              label="Estimated Hours"
              style={{ flex: 1 }}
            >
              <InputNumber
                style={{ width: '100%' }}
                placeholder="Enter estimated hours"
                min={0}
                precision={1}
                step={0.5}
              />
            </Form.Item>
          </div>

          {editingTask && (
            <Form.Item
              name="actual_hours"
              label="Actual Hours"
            >
              <InputNumber
                style={{ width: '100%' }}
                placeholder="Enter actual hours"
                min={0}
                precision={1}
                step={0.5}
              />
            </Form.Item>
          )}
        </Form>
      </Modal>

      {/* Time Tracking Modal */}
      <TimeTracking
        projectId={projectId}
        taskId={selectedTaskForTimeTracking || undefined}
        isOpen={isTimeTrackingOpen}
        onClose={() => {
          setIsTimeTrackingOpen(false);
          setSelectedTaskForTimeTracking(null);
        }}
      />

      {/* File Manager Modal */}
      <FileManager
        projectId={projectId}
        taskId={selectedTaskForFileManager || undefined}
        isOpen={isFileManagerOpen}
        onClose={() => {
          setIsFileManagerOpen(false);
          setSelectedTaskForFileManager(null);
        }}
      />

      {/* Comments Manager Modal */}
      <CommentsManager
        projectId={projectId}
        taskId={selectedTaskForCommentsManager || undefined}
        isOpen={isCommentsManagerOpen}
        onClose={() => {
          setIsCommentsManagerOpen(false);
          setSelectedTaskForCommentsManager(null);
        }}
      />
    </Modal>
  );
}

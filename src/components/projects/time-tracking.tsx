'use client';

import { useState, useEffect } from 'react';
import { 
  Modal, 
  Form, 
  Input, 
  Select, 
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
  TimePicker,
  DatePicker,
  Switch,
  InputNumber
} from 'antd';
import { 
  PlusOutlined, 
  DeleteOutlined,
  EditOutlined,
  ClockCircleOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  StopOutlined,
  HourglassOutlined,
  DollarOutlined
} from '@ant-design/icons';
import { ProjectTimeEntry, ProjectTask, User } from '@/types';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Option } = Select;
const { Title, Text } = Typography;

interface TimeTrackingProps {
  projectId: string;
  taskId?: string;
  isOpen: boolean;
  onClose: () => void;
}

export function TimeTracking({ projectId, taskId, isOpen, onClose }: TimeTrackingProps) {
  const [timeEntries, setTimeEntries] = useState<ProjectTimeEntry[]>([]);
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ProjectTimeEntry | null>(null);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerStartTime, setTimerStartTime] = useState<dayjs.Dayjs | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    if (isOpen) {
      fetchTimeEntries();
      if (!taskId) {
        fetchTasks();
      }
    }
  }, [isOpen, projectId, taskId]);

  const fetchTimeEntries = async () => {
    try {
      setLoading(true);
      const url = taskId 
        ? `/api/projects/${projectId}/tasks/${taskId}/time-entries`
        : `/api/projects/${projectId}/time-entries`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch time entries');
      }
      const data = await response.json();
      setTimeEntries(data);
    } catch (error) {
      console.error('Error fetching time entries:', error);
      message.error('Failed to fetch time entries');
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}/tasks`);
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const handleStartTimer = () => {
    setIsTimerRunning(true);
    setTimerStartTime(dayjs());
    message.success('Timer started');
  };

  const handleStopTimer = () => {
    if (!timerStartTime) return;
    
    const endTime = dayjs();
    const duration = endTime.diff(timerStartTime, 'minute');
    
    form.setFieldsValue({
      start_time: timerStartTime,
      end_time: endTime,
      duration_minutes: duration,
      billable: true
    });
    
    setIsTimerRunning(false);
    setTimerStartTime(null);
    setIsFormOpen(true);
  };

  const handleCreateEntry = () => {
    setEditingEntry(null);
    form.resetFields();
    setIsFormOpen(true);
  };

  const handleEditEntry = (entry: ProjectTimeEntry) => {
    setEditingEntry(entry);
    form.setFieldsValue({
      task_id: entry.task_id,
      description: entry.description,
      start_time: entry.start_time ? dayjs(entry.start_time) : null,
      end_time: entry.end_time ? dayjs(entry.end_time) : null,
      duration_minutes: entry.duration_minutes,
      billable: entry.billable
    });
    setIsFormOpen(true);
  };

  const handleDeleteEntry = async (entryId: string) => {
    try {
      const response = await fetch(`/api/projects/${projectId}/time-entries/${entryId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete time entry');
      }

      message.success('Time entry deleted successfully');
      fetchTimeEntries();
    } catch (error) {
      console.error('Error deleting time entry:', error);
      message.error('Failed to delete time entry');
    }
  };

  const handleFormSubmit = async () => {
    try {
      const values = await form.validateFields();
      setFormLoading(true);

      const timeEntryData = {
        ...values,
        start_time: values.start_time ? values.start_time.toISOString() : null,
        end_time: values.end_time ? values.end_time.toISOString() : null,
        task_id: taskId || values.task_id
      };

      const url = editingEntry 
        ? `/api/projects/${projectId}/time-entries/${editingEntry.id}`
        : `/api/projects/${projectId}/time-entries`;
      const method = editingEntry ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(timeEntryData),
      });

      if (!response.ok) {
        throw new Error(`Failed to ${editingEntry ? 'update' : 'create'} time entry`);
      }

      message.success(`Time entry ${editingEntry ? 'updated' : 'created'} successfully`);
      setIsFormOpen(false);
      setEditingEntry(null);
      form.resetFields();
      fetchTimeEntries();
    } catch (error) {
      console.error('Error saving time entry:', error);
      message.error(error instanceof Error ? error.message : 'Failed to save time entry');
    } finally {
      setFormLoading(false);
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  // Calculate time statistics
  const totalTime = timeEntries.reduce((sum, entry) => sum + (entry.duration_minutes || 0), 0);
  const billableTime = timeEntries
    .filter(entry => entry.billable)
    .reduce((sum, entry) => sum + (entry.duration_minutes || 0), 0);
  const totalEntries = timeEntries.length;
  const averageTime = totalEntries > 0 ? Math.round(totalTime / totalEntries) : 0;

  const columns = [
    {
      title: 'Date',
      key: 'date',
      render: (record: ProjectTimeEntry) => (
        <Text>
          {dayjs(record.start_time || record.created_at).format('MMM DD, YYYY')}
        </Text>
      ),
    },
    {
      title: 'Task',
      key: 'task',
      render: (record: ProjectTimeEntry) => (
        record.task ? (
          <Text>{record.task.title}</Text>
        ) : (
          <Text type="secondary">Project Time</Text>
        )
      ),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (description: string) => (
        <Text type="secondary">
          {description || 'No description'}
        </Text>
      ),
    },
    {
      title: 'Time',
      key: 'time',
      render: (record: ProjectTimeEntry) => (
        <div>
          <div>{formatDuration(record.duration_minutes || 0)}</div>
          {record.start_time && record.end_time && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              {dayjs(record.start_time).format('HH:mm')} - {dayjs(record.end_time).format('HH:mm')}
            </Text>
          )}
        </div>
      ),
    },
    {
      title: 'Billable',
      dataIndex: 'billable',
      key: 'billable',
      render: (billable: boolean) => (
        <Tag color={billable ? 'green' : 'default'}>
          {billable ? 'Yes' : 'No'}
        </Tag>
      ),
    },
    {
      title: 'User',
      key: 'user',
      render: (record: ProjectTimeEntry) => (
        <Text type="secondary">
          {record.user?.full_name || record.user?.email || 'Unknown'}
        </Text>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: ProjectTimeEntry) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEditEntry(record)}
          >
            Edit
          </Button>
          <Popconfirm
            title="Delete Time Entry"
            description="Are you sure you want to delete this time entry?"
            onConfirm={() => handleDeleteEntry(record.id)}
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
      title={taskId ? "Task Time Tracking" : "Project Time Tracking"}
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={1200}
    >
      {/* Time Statistics */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Time"
              value={formatDuration(totalTime)}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Billable Time"
              value={formatDuration(billableTime)}
              valueStyle={{ color: '#3f8600' }}
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Entries"
              value={totalEntries}
              prefix={<HourglassOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Average Time"
              value={formatDuration(averageTime)}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Timer Controls */}
      <Card title="Timer" style={{ marginBottom: 24 }}>
        <Space>
          {!isTimerRunning ? (
            <Button
              type="primary"
              icon={<PlayCircleOutlined />}
              onClick={handleStartTimer}
            >
              Start Timer
            </Button>
          ) : (
            <Button
              type="primary"
              danger
              icon={<StopOutlined />}
              onClick={handleStopTimer}
            >
              Stop Timer
            </Button>
          )}
          {isTimerRunning && timerStartTime && (
            <Text type="secondary">
              Running for: {formatDuration(dayjs().diff(timerStartTime, 'minute'))}
            </Text>
          )}
        </Space>
      </Card>

      {/* Time Entries Table */}
      <Card
        title="Time Entries"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleCreateEntry}
          >
            Add Entry
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={timeEntries}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} entries`,
          }}
        />
      </Card>

      {/* Time Entry Form Modal */}
      <Modal
        title={editingEntry ? 'Edit Time Entry' : 'Create Time Entry'}
        open={isFormOpen}
        onCancel={() => {
          setIsFormOpen(false);
          setEditingEntry(null);
          form.resetFields();
        }}
        footer={[
          <Button key="cancel" onClick={() => {
            setIsFormOpen(false);
            setEditingEntry(null);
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
            {editingEntry ? 'Update' : 'Create'}
          </Button>,
        ]}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            billable: true
          }}
        >
          {!taskId && (
            <Form.Item
              name="task_id"
              label="Task"
            >
              <Select
                placeholder="Select task (optional)"
                allowClear
                showSearch
                optionFilterProp="children"
                filterOption={(input, option) =>
                  (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                }
              >
                {tasks.map(task => (
                  <Option key={task.id} value={task.id}>
                    {task.title}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          )}

          <Form.Item
            name="description"
            label="Description"
            rules={[
              { max: 500, message: 'Description must be less than 500 characters' }
            ]}
          >
            <TextArea rows={3} placeholder="Enter time entry description" />
          </Form.Item>

          <div style={{ display: 'flex', gap: '16px' }}>
            <Form.Item
              name="start_time"
              label="Start Time"
              style={{ flex: 1 }}
            >
              <TimePicker 
                style={{ width: '100%' }} 
                placeholder="Select start time"
                format="HH:mm"
              />
            </Form.Item>

            <Form.Item
              name="end_time"
              label="End Time"
              style={{ flex: 1 }}
            >
              <TimePicker 
                style={{ width: '100%' }} 
                placeholder="Select end time"
                format="HH:mm"
              />
            </Form.Item>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <Form.Item
              name="duration_minutes"
              label="Duration (minutes)"
              style={{ flex: 1 }}
            >
              <InputNumber
                style={{ width: '100%' }}
                placeholder="Enter duration in minutes"
                min={0}
                precision={0}
              />
            </Form.Item>

            <Form.Item
              name="billable"
              label="Billable"
              valuePropName="checked"
              style={{ flex: 1 }}
            >
              <Switch />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </Modal>
  );
}

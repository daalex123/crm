'use client';

import { Card, Statistic, Row, Col, List, Typography, Tag, Button, Space, Progress } from 'antd';
import { 
  ProjectOutlined, 
  CheckSquareOutlined, 
  ClockCircleOutlined, 
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { ProjectTask } from '@/types';
import Link from 'next/link';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

interface ProjectTasksWidgetProps {
  totalProjectTasks: number;
  activeProjectTasks: number;
  recentProjectTasks: ProjectTask[];
}

export function ProjectTasksWidget({
  totalProjectTasks,
  activeProjectTasks,
  recentProjectTasks
}: ProjectTasksWidgetProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'green';
      case 'in_progress': return 'blue';
      case 'todo': return 'orange';
      case 'review': return 'purple';
      case 'cancelled': return 'red';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Completed';
      case 'in_progress': return 'In Progress';
      case 'todo': return 'To Do';
      case 'review': return 'Review';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'red';
      case 'high': return 'orange';
      case 'medium': return 'blue';
      case 'low': return 'green';
      default: return 'default';
    }
  };

  const completedTasks = recentProjectTasks.filter(task => task.status === 'completed').length;
  const completionRate = recentProjectTasks.length > 0 
    ? ((completedTasks / recentProjectTasks.length) * 100).toFixed(1)
    : '0';

  return (
    <Card 
      title={
        <Space>
          <ProjectOutlined />
          <span>Project Tasks</span>
        </Space>
      }
      extra={
        <Link href="/projects">
          <Button type="link" icon={<EyeOutlined />}>
            View Projects
          </Button>
        </Link>
      }
      style={{ height: '100%' }}
    >
      {/* Project Task Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={12}>
          <Statistic
            title="Total Project Tasks"
            value={totalProjectTasks}
            prefix={<CheckSquareOutlined />}
            valueStyle={{ color: '#1890ff' }}
          />
        </Col>
        <Col span={12}>
          <Statistic
            title="Active Tasks"
            value={activeProjectTasks}
            prefix={<ClockCircleOutlined />}
            valueStyle={{ color: '#faad14' }}
          />
        </Col>
      </Row>

      {/* Completion Rate */}
      <div style={{ marginBottom: 24 }}>
        <Title level={5}>Completion Rate</Title>
        <Progress 
          percent={Number(completionRate)} 
          strokeColor={{
            '0%': '#108ee9',
            '100%': '#87d068',
          }}
          format={(percent) => `${percent}%`}
        />
      </div>

      {/* Task Status Breakdown */}
      <div style={{ marginBottom: 24 }}>
        <Title level={5}>Task Status</Title>
        <Row gutter={[8, 8]}>
          {['todo', 'in_progress', 'review', 'completed', 'cancelled'].map((status) => {
            const count = recentProjectTasks.filter(task => task.status === status).length;
            return (
              <Col key={status} span={8}>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '8px 12px',
                  backgroundColor: '#f5f5f5',
                  borderRadius: '6px'
                }}>
                  <Tag color={getStatusColor(status)}>
                    {getStatusText(status)}
                  </Tag>
                  <Text strong>{count}</Text>
                </div>
              </Col>
            );
          })}
        </Row>
      </div>

      {/* Recent Project Tasks */}
      <div>
        <Title level={5}>Recent Project Tasks</Title>
        <List
          size="small"
          dataSource={recentProjectTasks}
          renderItem={(task) => (
            <List.Item
              actions={[
                <Link key="view" href={`/projects/${task.project_id}`}>
                  <Button type="link" size="small">View Project</Button>
                </Link>
              ]}
            >
              <List.Item.Meta
                title={
                  <Space>
                    <Text strong>{task.title}</Text>
                    <Tag color={getStatusColor(task.status)} size="small">
                      {getStatusText(task.status)}
                    </Tag>
                    {task.priority && (
                      <Tag color={getPriorityColor(task.priority)} size="small">
                        {task.priority.toUpperCase()}
                      </Tag>
                    )}
                  </Space>
                }
                description={
                  <Space direction="vertical" size={0}>
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      Project: {task.project_id}
                    </Text>
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      Created {dayjs(task.created_at).format('MMM DD, YYYY')}
                    </Text>
                    {task.due_date && (
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        Due: {dayjs(task.due_date).format('MMM DD, YYYY')}
                      </Text>
                    )}
                    {task.assigned_to && (
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        Assigned to: {task.assigned_to}
                      </Text>
                    )}
                  </Space>
                }
              />
            </List.Item>
          )}
          locale={{ emptyText: 'No recent project tasks' }}
        />
      </div>
    </Card>
  );
}

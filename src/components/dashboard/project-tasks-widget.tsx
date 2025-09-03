'use client';

import { Card, Statistic, Row, Col, List, Typography, Tag, Button, Space, Progress, Pagination } from 'antd';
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
import { useState, useMemo } from 'react';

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
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Calculate paginated project tasks
  const paginatedProjectTasks = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return recentProjectTasks.slice(startIndex, endIndex);
  }, [recentProjectTasks, currentPage, pageSize]);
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
          dataSource={paginatedProjectTasks}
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
                  <Space wrap>
                    <Text strong style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '200px' }}>
                      {task.title}
                    </Text>
                    <Tag color={getStatusColor(task.status)}>
                      {getStatusText(task.status)}
                    </Tag>
                    {task.priority && (
                      <Tag color={getPriorityColor(task.priority)}>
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
        
        {/* Pagination */}
        {recentProjectTasks.length > pageSize && (
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <Pagination
              current={currentPage}
              total={recentProjectTasks.length}
              pageSize={pageSize}
              onChange={setCurrentPage}
              size="small"
              showSizeChanger={false}
              showQuickJumper={false}
              showTotal={(total, range) => 
                `${range[0]}-${range[1]} of ${total} project tasks`
              }
            />
          </div>
        )}
      </div>
    </Card>
  );
}

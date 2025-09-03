'use client';

import { Card, Statistic, Row, Col, List, Typography, Tag, Button, Space, Progress, Pagination } from 'antd';
import { 
  CheckSquareOutlined, 
  ClockCircleOutlined, 
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { Task } from '@/types';
import Link from 'next/link';
import dayjs from 'dayjs';
import { useState, useMemo } from 'react';

const { Title, Text } = Typography;

interface TasksWidgetProps {
  totalTasks: number;
  activeTasks: number;
  recentTasks: Task[];
}

export function TasksWidget({
  totalTasks,
  activeTasks,
  recentTasks
}: TasksWidgetProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Calculate paginated tasks
  const paginatedTasks = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return recentTasks.slice(startIndex, endIndex);
  }, [recentTasks, currentPage, pageSize]);
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'green';
      case 'in-progress': return 'blue';
      case 'pending': return 'orange';
      case 'cancelled': return 'red';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Completed';
      case 'in-progress': return 'In Progress';
      case 'pending': return 'Pending';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'red';
      case 'medium': return 'orange';
      case 'low': return 'green';
      case 'urgent': return 'purple';
      default: return 'default';
    }
  };

  const completedTasks = recentTasks.filter(task => task.status === 'completed').length;
  const completionRate = recentTasks.length > 0 
    ? ((completedTasks / recentTasks.length) * 100).toFixed(1)
    : '0';

  return (
    <Card 
      title={
        <Space>
          <CheckSquareOutlined />
          <span>Tasks Overview</span>
        </Space>
      }
      extra={
        <Link href="/tasks">
          <Button type="link" icon={<EyeOutlined />}>
            View All
          </Button>
        </Link>
      }
      style={{ height: '100%' }}
    >
      {/* Task Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={12}>
          <Statistic
            title="Total Tasks"
            value={totalTasks}
            prefix={<CheckSquareOutlined />}
            valueStyle={{ color: '#1890ff' }}
          />
        </Col>
        <Col span={12}>
          <Statistic
            title="Active Tasks"
            value={activeTasks}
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
          {['pending', 'in-progress', 'completed', 'cancelled'].map((status) => {
            const count = recentTasks.filter(task => task.status === status).length;
            return (
              <Col key={status} span={6}>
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

      {/* Recent Tasks */}
      <div>
        <Title level={5}>Recent Tasks</Title>
        <List
          size="small"
          dataSource={paginatedTasks}
          renderItem={(task) => (
            <List.Item
              actions={[
                <Link key="view" href={`/tasks/${task.id}`}>
                  <Button type="link" size="small">View</Button>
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
                      Created {dayjs(task.createdAt).format('MMM DD, YYYY')}
                    </Text>
                    {task.dueDate && (
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        Due: {dayjs(task.dueDate).format('MMM DD, YYYY')}
                      </Text>
                    )}
                    {task.customerId && (
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        Customer: {task.customerId}
                      </Text>
                    )}
                  </Space>
                }
              />
            </List.Item>
          )}
          locale={{ emptyText: 'No recent tasks' }}
        />
        
        {/* Pagination */}
        {recentTasks.length > pageSize && (
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <Pagination
              current={currentPage}
              total={recentTasks.length}
              pageSize={pageSize}
              onChange={setCurrentPage}
              size="small"
              showSizeChanger={false}
              showQuickJumper={false}
              showTotal={(total, range) => 
                `${range[0]}-${range[1]} of ${total} tasks`
              }
            />
          </div>
        )}
      </div>
    </Card>
  );
}

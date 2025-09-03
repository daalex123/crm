'use client';

import { Card, Statistic, Row, Col, List, Typography, Tag, Button, Space } from 'antd';
import { 
  ProjectOutlined, 
  CheckCircleOutlined, 
  ClockCircleOutlined,
  DollarOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { Project } from '@/types';
import Link from 'next/link';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

interface ProjectsWidgetProps {
  totalProjects: number;
  activeProjects: number;
  totalProjectBudget: number;
  totalProjectCost: number;
  projectsByStatus: Record<string, number>;
  recentProjects: Project[];
}

export function ProjectsWidget({
  totalProjects,
  activeProjects,
  totalProjectBudget,
  totalProjectCost,
  projectsByStatus,
  recentProjects
}: ProjectsWidgetProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'green';
      case 'planning': return 'blue';
      case 'on_hold': return 'orange';
      case 'completed': return 'purple';
      case 'cancelled': return 'red';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Active';
      case 'planning': return 'Planning';
      case 'on_hold': return 'On Hold';
      case 'completed': return 'Completed';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  const budgetUtilization = totalProjectBudget > 0 
    ? ((totalProjectCost / totalProjectBudget) * 100).toFixed(1)
    : '0';

  return (
    <div>
      {/* Project Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#f8fafc' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>
              {totalProjects}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Total Projects</div>
          </div>
        </Col>
        <Col span={8}>
          <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#f0fdf4' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#16a34a', marginBottom: '4px' }}>
              {activeProjects}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Active Projects</div>
          </div>
        </Col>
        <Col span={8}>
          <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#fef3c7' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#d97706', marginBottom: '4px' }}>
              {budgetUtilization}%
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Budget Used</div>
          </div>
        </Col>
      </Row>

      {/* Projects by Status */}
      <div style={{ marginBottom: 24 }}>
        <Title level={5} style={{ color: '#1e293b', marginBottom: '16px' }}>Projects by Status</Title>
        <Row gutter={[8, 8]}>
          {Object.entries(projectsByStatus).map(([status, count]) => (
            <Col key={status} span={12}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '12px 16px',
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0'
              }}>
                <Tag color={getStatusColor(status)} style={{ margin: 0 }}>
                  {getStatusText(status)}
                </Tag>
                <Text strong style={{ color: '#1e293b' }}>{count}</Text>
              </div>
            </Col>
          ))}
        </Row>
      </div>

      {/* Recent Projects */}
      <div>
        <Title level={5} style={{ color: '#1e293b', marginBottom: '16px' }}>Recent Projects</Title>
        <List
          size="small"
          dataSource={recentProjects}
          renderItem={(project) => (
            <List.Item
              style={{ 
                padding: '12px 0',
                borderBottom: '1px solid #f1f5f9'
              }}
              actions={[
                <Link key="view" href={`/projects/${project.id}`}>
                  <Button type="link" size="small" style={{ color: '#3b82f6' }}>View</Button>
                </Link>
              ]}
            >
              <List.Item.Meta
                title={
                  <Space>
                    <Text strong style={{ color: '#1e293b' }}>{project.name}</Text>
                    <Tag color={getStatusColor(project.status)} size="small">
                      {getStatusText(project.status)}
                    </Tag>
                  </Space>
                }
                description={
                  <Space direction="vertical" size={0}>
                    <Text style={{ fontSize: '12px', color: '#64748b' }}>
                      Created {dayjs(project.created_at).format('MMM DD, YYYY')}
                    </Text>
                    {project.budget && (
                      <Text style={{ fontSize: '12px', color: '#64748b' }}>
                        Budget: ${Number(project.budget).toLocaleString()}
                      </Text>
                    )}
                  </Space>
                }
              />
            </List.Item>
          )}
          locale={{ emptyText: 'No recent projects' }}
        />
      </div>
    </div>
  );
}

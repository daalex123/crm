'use client';

import React from 'react';
import { Card, Typography, Row, Col, Progress, Tag, Tooltip } from 'antd';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from 'recharts';
import { ProjectOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

interface ProjectProgressData {
  id: string;
  name: string;
  status: string;
  progress: number;
  budget: number;
  actualCost: number;
  startDate?: string;
  endDate?: string;
  createdAt: string;
  totalTasks: number;
  completedTasks: number;
  budgetUtilization: number;
}

interface ProjectProgressChartProps {
  data: ProjectProgressData[];
  loading?: boolean;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'active': return '#52c41a';
    case 'completed': return '#1890ff';
    case 'on_hold': return '#faad14';
    case 'cancelled': return '#ff4d4f';
    case 'planning': return '#722ed1';
    default: return '#d9d9d9';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'active': return 'Active';
    case 'completed': return 'Completed';
    case 'on_hold': return 'On Hold';
    case 'cancelled': return 'Cancelled';
    case 'planning': return 'Planning';
    default: return status;
  }
};

export const ProjectProgressChart: React.FC<ProjectProgressChartProps> = ({ data, loading = false }) => {
  // Prepare data for the bar chart
  const chartData = (data || []).map(project => ({
    name: project.name.length > 15 ? project.name.substring(0, 15) + '...' : project.name,
    fullName: project.name,
    progress: project.progress,
    budget: project.budget,
    actualCost: project.actualCost,
    status: project.status,
    budgetUtilization: Math.round(project.budgetUtilization),
    completedTasks: project.completedTasks,
    totalTasks: project.totalTasks
  }));

  // Calculate summary statistics
  const totalProjects = (data || []).length;
  const activeProjects = (data || []).filter(p => p.status === 'active').length;
  const completedProjects = (data || []).filter(p => p.status === 'completed').length;
  const averageProgress = totalProjects > 0 
    ? Math.round((data || []).reduce((sum, p) => sum + p.progress, 0) / totalProjects)
    : 0;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div style={{
          backgroundColor: 'white',
          padding: '12px',
          border: '1px solid #e2e8f0',
          borderRadius: '6px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
        }}>
          <p style={{ margin: 0, fontWeight: 'bold', marginBottom: '8px' }}>{data.fullName}</p>
          <p style={{ margin: 0, color: '#1890ff' }}>Progress: {data.progress}%</p>
          <p style={{ margin: 0, color: '#52c41a' }}>Tasks: {data.completedTasks}/{data.totalTasks}</p>
          <p style={{ margin: 0, color: '#faad14' }}>Budget Used: {data.budgetUtilization}%</p>
          <p style={{ margin: 0, color: getStatusColor(data.status) }}>Status: {getStatusText(data.status)}</p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <Card title="Project Progress Overview" loading>
        <div style={{ height: 400 }} />
      </Card>
    );
  }

  return (
    <Card 
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ProjectOutlined />
          <span>Project Progress Overview</span>
        </div>
      }
      style={{ height: '100%' }}
    >
      {/* Summary Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#f8fafc' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>
              {totalProjects}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Total Projects</div>
          </div>
        </Col>
        <Col span={6}>
          <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#f0fdf4' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#16a34a', marginBottom: '4px' }}>
              {activeProjects}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Active</div>
          </div>
        </Col>
        <Col span={6}>
          <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#eff6ff' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#2563eb', marginBottom: '4px' }}>
              {completedProjects}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Completed</div>
          </div>
        </Col>
        <Col span={6}>
          <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#fef3c7' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#d97706', marginBottom: '4px' }}>
              {averageProgress}%
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Avg Progress</div>
          </div>
        </Col>
      </Row>

      {/* Progress Bar Chart */}
      <div style={{ height: 300, marginBottom: 24 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="name" 
              angle={-45}
              textAnchor="end"
              height={80}
              fontSize={12}
              stroke="#64748b"
            />
            <YAxis 
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
              stroke="#64748b"
            />
            <RechartsTooltip content={<CustomTooltip />} />
            <Bar dataKey="progress" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getStatusColor(entry.status)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Project List */}
      <div>
        <Title level={5} style={{ color: '#1e293b', marginBottom: '16px' }}>Project Details</Title>
        <div style={{ maxHeight: 200, overflowY: 'auto' }}>
          {(data || []).slice(0, 5).map((project) => (
            <div key={project.id} style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 0',
              borderBottom: '1px solid #f1f5f9'
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <Text strong style={{ color: '#1e293b' }}>{project.name}</Text>
                  <Tag color={getStatusColor(project.status)} size="small">
                    {getStatusText(project.status)}
                  </Tag>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <Text style={{ fontSize: '12px', color: '#64748b' }}>
                    Tasks: {project.completedTasks}/{project.totalTasks}
                  </Text>
                  <Text style={{ fontSize: '12px', color: '#64748b' }}>
                    Budget: ${project.budget.toLocaleString()}
                  </Text>
                </div>
              </div>
              <div style={{ width: 100 }}>
                <Progress 
                  percent={project.progress} 
                  size="small" 
                  strokeColor={getStatusColor(project.status)}
                  showInfo={false}
                />
                <Text style={{ fontSize: '12px', color: '#64748b', marginLeft: '8px' }}>
                  {project.progress}%
                </Text>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

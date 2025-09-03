'use client';

import { useState } from 'react';
import { 
  Card, 
  Descriptions, 
  Tag, 
  Progress, 
  Button, 
  Space, 
  Avatar, 
  Typography, 
  Row,
  Col,
  Statistic,
  Timeline,
  message
} from 'antd';
import { 
  CalendarOutlined, 
  TeamOutlined, 
  UserOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  CheckSquareOutlined,
  MessageOutlined,
  BarChartOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { Project } from '@/types';
import { MilestonesManager } from './milestones-manager';
import { TasksManager } from './tasks-manager';
import { TeamManager } from './team-manager';
import { TimeTracking } from './time-tracking';
import { FileManager } from './file-manager';
import { CommentsManager } from './comments-manager';
import { ProjectAnalytics } from './project-analytics';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

interface ProjectDetailsProps {
  project: Project;
  onEdit?: () => void;
}

export function ProjectDetails({ 
  project, 
  onEdit
}: ProjectDetailsProps) {
  const [isTeamManagerOpen, setIsTeamManagerOpen] = useState(false);
  const [isMilestonesManagerOpen, setIsMilestonesManagerOpen] = useState(false);
  const [isTasksManagerOpen, setIsTasksManagerOpen] = useState(false);
  const [isTimeTrackingOpen, setIsTimeTrackingOpen] = useState(false);
  const [isFileManagerOpen, setIsFileManagerOpen] = useState(false);
  const [isCommentsManagerOpen, setIsCommentsManagerOpen] = useState(false);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);
  const [isUpdatingProgress, setIsUpdatingProgress] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planning': return 'blue';
      case 'active': return 'green';
      case 'on_hold': return 'orange';
      case 'completed': return 'purple';
      case 'cancelled': return 'red';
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

  const handleUpdateProgress = async () => {
    setIsUpdatingProgress(true);
    try {
      const response = await fetch(`/api/projects/${project.id}/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.json();
        message.success(`Project progress updated to ${result.progress}%`);
        // Refresh the page to show updated progress
        window.location.reload();
      } else {
        message.error('Failed to update project progress');
      }
    } catch (error) {
      console.error('Error updating progress:', error);
      message.error('Error updating project progress');
    } finally {
      setIsUpdatingProgress(false);
    }
  };

  const formatCurrency = (amount?: number) => {
    if (!amount) return '$0.00';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const calculateDaysRemaining = () => {
    if (!project.end_date) return null;
    const endDate = dayjs(project.end_date);
    const today = dayjs();
    const days = endDate.diff(today, 'day');
    return days;
  };

  const daysRemaining = calculateDaysRemaining();

  return (
    <div>
      {/* Project Header */}
      <Card>
        <Row justify="space-between" align="top">
          <Col flex="auto">
            <Title level={2} style={{ margin: 0 }}>
              {project.name}
            </Title>
            <Space style={{ marginTop: 8 }}>
              <Tag color={getStatusColor(project.status)}>
                {project.status.charAt(0).toUpperCase() + project.status.slice(1).replace('_', ' ')}
              </Tag>
              <Tag color={getPriorityColor(project.priority)}>
                {project.priority.charAt(0).toUpperCase() + project.priority.slice(1)} Priority
              </Tag>
            </Space>
          </Col>
          <Col>
            <Space>
              <Button 
                icon={<TeamOutlined />}
                onClick={() => setIsTeamManagerOpen(true)}
              >
                Manage Team
              </Button>
              <Button 
                icon={<CheckSquareOutlined />}
                onClick={() => setIsMilestonesManagerOpen(true)}
              >
                Manage Milestones
              </Button>
              <Button 
                icon={<FileTextOutlined />}
                onClick={() => setIsTasksManagerOpen(true)}
              >
                Manage Tasks
              </Button>
              <Button 
                icon={<ClockCircleOutlined />}
                onClick={() => setIsTimeTrackingOpen(true)}
              >
                Time Tracking
              </Button>
              <Button 
                icon={<FileTextOutlined />}
                onClick={() => setIsFileManagerOpen(true)}
              >
                Files
              </Button>
              <Button 
                icon={<MessageOutlined />}
                onClick={() => setIsCommentsManagerOpen(true)}
              >
                Comments
              </Button>
              <Button 
                icon={<BarChartOutlined />}
                onClick={() => setIsAnalyticsOpen(true)}
              >
                Analytics
              </Button>
              <Button 
                icon={<ReloadOutlined />}
                onClick={handleUpdateProgress}
                loading={isUpdatingProgress}
                title="Recalculate project progress based on tasks and milestones"
              >
                Update Progress
              </Button>
              {onEdit && (
                <Button type="primary" onClick={onEdit}>
                  Edit Project
                </Button>
              )}
            </Space>
          </Col>
        </Row>

        {project.description && (
          <div style={{ marginTop: 16 }}>
            <Text>{project.description}</Text>
          </div>
        )}
      </Card>

      {/* Project Statistics */}
      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Progress"
              value={project.progress}
              suffix="%"
              valueStyle={{ color: project.progress >= 80 ? '#3f8600' : project.progress >= 50 ? '#1890ff' : '#cf1322' }}
            />
            <Progress 
              percent={project.progress} 
              size="small" 
              style={{ marginTop: 8 }}
              strokeColor={project.progress >= 80 ? '#52c41a' : project.progress >= 50 ? '#1890ff' : '#ff4d4f'}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Budget"
              value={project.budget || 0}
              prefix="$"
              precision={2}
            />
            <Text type="secondary" style={{ fontSize: 12 }}>
              Actual: {formatCurrency(project.actual_cost)}
            </Text>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Team Members"
              value={project.team_members?.length || 0}
              prefix={<TeamOutlined />}
            />
            <Text type="secondary" style={{ fontSize: 12 }}>
              Active members
            </Text>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Days Remaining"
              value={daysRemaining || 0}
              prefix={<CalendarOutlined />}
              valueStyle={{ color: daysRemaining && daysRemaining < 0 ? '#cf1322' : daysRemaining && daysRemaining < 7 ? '#fa8c16' : '#3f8600' }}
            />
            <Text type="secondary" style={{ fontSize: 12 }}>
              {project.end_date ? dayjs(project.end_date).format('MMM DD, YYYY') : 'No end date'}
            </Text>
          </Card>
        </Col>
      </Row>

      {/* Project Details */}
      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={12}>
          <Card title="Project Information" size="small">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Start Date">
                {project.start_date ? dayjs(project.start_date).format('MMM DD, YYYY') : 'Not set'}
              </Descriptions.Item>
              <Descriptions.Item label="End Date">
                {project.end_date ? dayjs(project.end_date).format('MMM DD, YYYY') : 'Not set'}
              </Descriptions.Item>
              <Descriptions.Item label="Created">
                {dayjs(project.created_at).format('MMM DD, YYYY')}
              </Descriptions.Item>
              <Descriptions.Item label="Last Updated">
                {dayjs(project.updated_at).format('MMM DD, YYYY')}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Team & Client" size="small">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Project Manager">
                {project.project_manager ? (
                  <Space>
                    <Avatar size="small" icon={<UserOutlined />} />
                    {project.project_manager.full_name || project.project_manager.email}
                  </Space>
                ) : 'Not assigned'}
              </Descriptions.Item>
              <Descriptions.Item label="Client">
                {project.client ? (
                  <Space>
                    <Avatar size="small" icon={<UserOutlined />} />
                    {project.client.name}
                    {project.client.company && ` (${project.client.company})`}
                  </Space>
                ) : 'Not assigned'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>

      {/* Team Members */}
      {project.team_members && project.team_members.length > 0 && (
        <Card 
          title="Team Members" 
          size="small" 
          style={{ marginTop: 16 }}
          extra={
            <Button type="link" onClick={() => setIsTeamManagerOpen(true)}>
              Manage Team
            </Button>
          }
        >
          <Row gutter={[16, 16]}>
            {project.team_members.map(member => (
              <Col key={member.id} span={8}>
                <Card size="small">
                  <Space>
                    <Avatar icon={<UserOutlined />} />
                    <div>
                      <div>{member.user?.full_name || member.user?.email}</div>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {member.role}
                      </Text>
                    </div>
                  </Space>
                </Card>
              </Col>
            ))}
          </Row>
        </Card>
      )}

      {/* Milestones */}
      {project.milestones && project.milestones.length > 0 && (
        <Card 
          title="Milestones" 
          size="small" 
          style={{ marginTop: 16 }}
          extra={
            <Button type="link" onClick={() => setIsMilestonesManagerOpen(true)}>
              Manage Milestones
            </Button>
          }
        >
          <Timeline>
            {project.milestones.map(milestone => (
              <Timeline.Item
                key={milestone.id}
                color={
                  milestone.status === 'completed' ? 'green' :
                  milestone.status === 'in_progress' ? 'blue' :
                  milestone.status === 'overdue' ? 'red' : 'gray'
                }
                dot={
                  milestone.status === 'completed' ? <CheckCircleOutlined /> :
                  milestone.status === 'overdue' ? <ExclamationCircleOutlined /> :
                  <ClockCircleOutlined />
                }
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
                    <Tag color={getStatusColor(milestone.status)}>
                      {milestone.status.replace('_', ' ')}
                    </Tag>
                    {milestone.due_date && (
                      <Text type="secondary" style={{ fontSize: 12, marginLeft: 8 }}>
                        Due: {dayjs(milestone.due_date).format('MMM DD, YYYY')}
                      </Text>
                    )}
                  </div>
                </div>
              </Timeline.Item>
            ))}
          </Timeline>
        </Card>
      )}

      {/* Recent Tasks */}
      {project.tasks && project.tasks.length > 0 && (
        <Card 
          title="Recent Tasks" 
          size="small" 
          style={{ marginTop: 16 }}
          extra={
            <Button type="link" onClick={() => setIsTasksManagerOpen(true)}>
              Manage Tasks
            </Button>
          }
        >
          <Row gutter={[16, 16]}>
            {project.tasks.slice(0, 6).map(task => (
              <Col key={task.id} span={12}>
                <Card size="small">
                  <div>
                    <Text strong>{task.title}</Text>
                    <div style={{ marginTop: 4 }}>
                      <Tag color={getStatusColor(task.status)}>
                        {task.status.replace('_', ' ')}
                      </Tag>
                      <Tag color={getPriorityColor(task.priority)}>
                        {task.priority}
                      </Tag>
                    </div>
                    {task.assigned_user && (
                      <div style={{ marginTop: 4 }}>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          Assigned to: {task.assigned_user.full_name || task.assigned_user.email}
                        </Text>
                      </div>
                    )}
                    {task.due_date && (
                      <div>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          Due: {dayjs(task.due_date).format('MMM DD, YYYY')}
                        </Text>
                      </div>
                    )}
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </Card>
      )}

      {/* Management Modals */}
      <TeamManager
        projectId={project.id}
        isOpen={isTeamManagerOpen}
        onClose={() => setIsTeamManagerOpen(false)}
      />

      <MilestonesManager
        projectId={project.id}
        isOpen={isMilestonesManagerOpen}
        onClose={() => setIsMilestonesManagerOpen(false)}
      />

      <TasksManager
        projectId={project.id}
        isOpen={isTasksManagerOpen}
        onClose={() => setIsTasksManagerOpen(false)}
      />

      <TimeTracking
        projectId={project.id}
        isOpen={isTimeTrackingOpen}
        onClose={() => setIsTimeTrackingOpen(false)}
      />

      <FileManager
        projectId={project.id}
        isOpen={isFileManagerOpen}
        onClose={() => setIsFileManagerOpen(false)}
      />

      <CommentsManager
        projectId={project.id}
        isOpen={isCommentsManagerOpen}
        onClose={() => setIsCommentsManagerOpen(false)}
      />

      <ProjectAnalytics
        projectId={project.id}
        isOpen={isAnalyticsOpen}
        onClose={() => setIsAnalyticsOpen(false)}
      />
    </div>
  );
}

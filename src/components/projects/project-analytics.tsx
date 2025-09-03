'use client';

import { useState, useEffect } from 'react';
import { 
  Modal, 
  Card, 
  Row, 
  Col, 
  Statistic, 
  Typography, 
  Table,
  Progress,
  Tag,
  Space,
  DatePicker,
  Select,
  Button
} from 'antd';
import { 
  CalendarOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  UserOutlined,
  BarChartOutlined,
  LineChartOutlined
} from '@ant-design/icons';
import { Project, ProjectTask, ProjectTimeEntry } from '@/types';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;

interface ProjectAnalyticsProps {
  projectId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ProjectAnalytics({ projectId, isOpen, onClose }: ProjectAnalyticsProps) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [selectedMetric, setSelectedMetric] = useState('overview');

  useEffect(() => {
    if (isOpen) {
      fetchAnalytics();
    }
  }, [isOpen, projectId, dateRange, selectedMetric]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      if (dateRange) {
        params.append('start_date', dateRange[0].format('YYYY-MM-DD'));
        params.append('end_date', dateRange[1].format('YYYY-MM-DD'));
      }
      
      params.append('metric', selectedMetric);

      const response = await fetch(`/api/projects/${projectId}/analytics?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch analytics');
      }
      const data = await response.json();
      setAnalytics(data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  if (!analytics) {
    return (
      <Modal
        title="Project Analytics"
        open={isOpen}
        onCancel={onClose}
        footer={null}
        width={1200}
      >
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <Text type="secondary">Loading analytics...</Text>
        </div>
      </Modal>
    );
  }

  const columns = [
    {
      title: 'Metric',
      dataIndex: 'metric',
      key: 'metric',
    },
    {
      title: 'Value',
      dataIndex: 'value',
      key: 'value',
      render: (value: any) => (
        <Text strong>{value}</Text>
      ),
    },
    {
      title: 'Change',
      dataIndex: 'change',
      key: 'change',
      render: (change: number) => (
        <Tag color={change >= 0 ? 'green' : 'red'}>
          {change >= 0 ? '+' : ''}{change}%
        </Tag>
      ),
    },
  ];

  return (
    <Modal
      title="Project Analytics & Reports"
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={1400}
    >
      {/* Filters */}
      <Card style={{ marginBottom: 24 }}>
        <Row gutter={16} align="middle">
          <Col span={8}>
            <Text strong>Date Range:</Text>
            <RangePicker
              style={{ width: '100%', marginTop: 8 }}
              value={dateRange}
              onChange={(dates) => setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs] | null)}
            />
          </Col>
          <Col span={8}>
            <Text strong>Metric:</Text>
            <Select
              style={{ width: '100%', marginTop: 8 }}
              value={selectedMetric}
              onChange={setSelectedMetric}
            >
              <Option value="overview">Overview</Option>
              <Option value="time">Time Tracking</Option>
              <Option value="tasks">Task Performance</Option>
              <Option value="team">Team Performance</Option>
              <Option value="budget">Budget Analysis</Option>
            </Select>
          </Col>
          <Col span={8}>
            <Button 
              type="primary" 
              icon={<BarChartOutlined />}
              onClick={fetchAnalytics}
              loading={loading}
              style={{ marginTop: 32 }}
            >
              Refresh Analytics
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Overview Metrics */}
      {selectedMetric === 'overview' && (
        <>
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col span={6}>
              <Card>
                <Statistic
                  title="Overall Progress"
                  value={analytics.progress || 0}
                  suffix="%"
                  valueStyle={{ color: '#3f8600' }}
                />
                <Progress 
                  percent={analytics.progress || 0} 
                  size="small" 
                  style={{ marginTop: 8 }}
                />
                <div style={{ marginTop: 8, fontSize: 12 }}>
                  <div>Tasks: {analytics.taskProgress || 0}%</div>
                  <div>Milestones: {analytics.milestoneProgress || 0}%</div>
                  <div>Time: {analytics.timeProgress || 0}%</div>
                  <div>Budget: {analytics.budgetProgress || 0}%</div>
                </div>
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="Total Tasks"
                  value={analytics.totalTasks || 0}
                  prefix={<FileTextOutlined />}
                />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Completed: {analytics.completedTasks || 0}
                </Text>
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="Total Time"
                  value={formatDuration(analytics.totalTime || 0)}
                  prefix={<ClockCircleOutlined />}
                />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Billable: {formatDuration(analytics.billableTime || 0)}
                </Text>
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="Team Members"
                  value={analytics.teamMembers || 0}
                  prefix={<TeamOutlined />}
                />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Active: {analytics.activeMembers || 0}
                </Text>
              </Card>
            </Col>
          </Row>

          {/* Progress Breakdown */}
          {analytics.progressBreakdown && (
            <Row gutter={16} style={{ marginBottom: 24 }}>
              <Col span={12}>
                <Card title="Task Progress Breakdown">
                  <Row gutter={16}>
                    <Col span={8}>
                      <Statistic
                        title="Total Tasks"
                        value={analytics.progressBreakdown.tasks.total}
                        valueStyle={{ color: '#1890ff' }}
                      />
                    </Col>
                    <Col span={8}>
                      <Statistic
                        title="Completed"
                        value={analytics.progressBreakdown.tasks.completed}
                        valueStyle={{ color: '#52c41a' }}
                      />
                    </Col>
                    <Col span={8}>
                      <Statistic
                        title="In Progress"
                        value={analytics.progressBreakdown.tasks.inProgress}
                        valueStyle={{ color: '#faad14' }}
                      />
                    </Col>
                  </Row>
                  <Progress 
                    percent={analytics.taskProgress || 0} 
                    strokeColor={{
                      '0%': '#108ee9',
                      '100%': '#87d068',
                    }}
                    style={{ marginTop: 16 }}
                  />
                </Card>
              </Col>
              <Col span={12}>
                <Card title="Milestone Progress Breakdown">
                  <Row gutter={16}>
                    <Col span={8}>
                      <Statistic
                        title="Total Milestones"
                        value={analytics.progressBreakdown.milestones.total}
                        valueStyle={{ color: '#1890ff' }}
                      />
                    </Col>
                    <Col span={8}>
                      <Statistic
                        title="Completed"
                        value={analytics.progressBreakdown.milestones.completed}
                        valueStyle={{ color: '#52c41a' }}
                      />
                    </Col>
                    <Col span={8}>
                      <Statistic
                        title="In Progress"
                        value={analytics.progressBreakdown.milestones.inProgress}
                        valueStyle={{ color: '#faad14' }}
                      />
                    </Col>
                  </Row>
                  <Progress 
                    percent={analytics.milestoneProgress || 0} 
                    strokeColor={{
                      '0%': '#722ed1',
                      '100%': '#eb2f96',
                    }}
                    style={{ marginTop: 16 }}
                  />
                </Card>
              </Col>
            </Row>
          )}

          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col span={12}>
              <Card title="Budget Analysis">
                <Row gutter={16}>
                  <Col span={12}>
                    <Statistic
                      title="Budget"
                      value={formatCurrency(analytics.budget || 0)}
                      prefix={<DollarOutlined />}
                    />
                  </Col>
                  <Col span={12}>
                    <Statistic
                      title="Spent"
                      value={formatCurrency(analytics.spent || 0)}
                      valueStyle={{ color: '#cf1322' }}
                      prefix={<DollarOutlined />}
                    />
                  </Col>
                </Row>
                <Progress 
                  percent={analytics.budgetUtilization || 0} 
                  style={{ marginTop: 16 }}
                  strokeColor={analytics.budgetUtilization > 80 ? '#cf1322' : '#3f8600'}
                />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Budget Utilization: {analytics.budgetUtilization || 0}%
                </Text>
              </Card>
            </Col>
            <Col span={12}>
              <Card title="Timeline Analysis">
                <Row gutter={16}>
                  <Col span={12}>
                    <Statistic
                      title="Days Elapsed"
                      value={analytics.daysElapsed || 0}
                      prefix={<CalendarOutlined />}
                    />
                  </Col>
                  <Col span={12}>
                    <Statistic
                      title="Days Remaining"
                      value={analytics.daysRemaining || 0}
                      valueStyle={{ color: analytics.daysRemaining < 0 ? '#cf1322' : '#3f8600' }}
                      prefix={<CalendarOutlined />}
                    />
                  </Col>
                </Row>
                <Progress 
                  percent={analytics.timelineProgress || 0} 
                  style={{ marginTop: 16 }}
                  strokeColor={analytics.timelineProgress > 100 ? '#cf1322' : '#3f8600'}
                />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Timeline Progress: {analytics.timelineProgress || 0}%
                </Text>
              </Card>
            </Col>
          </Row>
        </>
      )}

      {/* Time Tracking Analytics */}
      {selectedMetric === 'time' && (
        <Row gutter={16}>
          <Col span={24}>
            <Card title="Time Tracking Analytics">
              <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={8}>
                  <Statistic
                    title="Total Time Logged"
                    value={formatDuration(analytics.totalTime || 0)}
                    prefix={<ClockCircleOutlined />}
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="Billable Time"
                    value={formatDuration(analytics.billableTime || 0)}
                    valueStyle={{ color: '#3f8600' }}
                    prefix={<DollarOutlined />}
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="Average per Day"
                    value={formatDuration(analytics.avgTimePerDay || 0)}
                    prefix={<ClockCircleOutlined />}
                  />
                </Col>
              </Row>
              
              {analytics.timeByUser && (
                <Table
                  title={() => <Title level={5}>Time by User</Title>}
                  columns={[
                    { title: 'User', dataIndex: 'user', key: 'user' },
                    { title: 'Total Time', dataIndex: 'totalTime', key: 'totalTime', render: (time: number) => formatDuration(time) },
                    { title: 'Billable Time', dataIndex: 'billableTime', key: 'billableTime', render: (time: number) => formatDuration(time) },
                    { title: 'Entries', dataIndex: 'entries', key: 'entries' },
                  ]}
                  dataSource={analytics.timeByUser}
                  pagination={false}
                  size="small"
                />
              )}
            </Card>
          </Col>
        </Row>
      )}

      {/* Task Performance Analytics */}
      {selectedMetric === 'tasks' && (
        <Row gutter={16}>
          <Col span={24}>
            <Card title="Task Performance Analytics">
              <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={6}>
                  <Statistic
                    title="Total Tasks"
                    value={analytics.totalTasks || 0}
                    prefix={<FileTextOutlined />}
                  />
                </Col>
                <Col span={6}>
                  <Statistic
                    title="Completed"
                    value={analytics.completedTasks || 0}
                    valueStyle={{ color: '#3f8600' }}
                    prefix={<CheckCircleOutlined />}
                  />
                </Col>
                <Col span={6}>
                  <Statistic
                    title="In Progress"
                    value={analytics.inProgressTasks || 0}
                    valueStyle={{ color: '#1890ff' }}
                    prefix={<ClockCircleOutlined />}
                  />
                </Col>
                <Col span={6}>
                  <Statistic
                    title="Overdue"
                    value={analytics.overdueTasks || 0}
                    valueStyle={{ color: '#cf1322' }}
                    prefix={<ExclamationCircleOutlined />}
                  />
                </Col>
              </Row>
              
              {analytics.tasksByStatus && (
                <Table
                  title={() => <Title level={5}>Tasks by Status</Title>}
                  columns={[
                    { title: 'Status', dataIndex: 'status', key: 'status' },
                    { title: 'Count', dataIndex: 'count', key: 'count' },
                    { title: 'Percentage', dataIndex: 'percentage', key: 'percentage', render: (pct: number) => `${pct}%` },
                  ]}
                  dataSource={analytics.tasksByStatus}
                  pagination={false}
                  size="small"
                />
              )}
            </Card>
          </Col>
        </Row>
      )}

      {/* Team Performance Analytics */}
      {selectedMetric === 'team' && (
        <Row gutter={16}>
          <Col span={24}>
            <Card title="Team Performance Analytics">
              <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={8}>
                  <Statistic
                    title="Team Members"
                    value={analytics.teamMembers || 0}
                    prefix={<TeamOutlined />}
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="Active Members"
                    value={analytics.activeMembers || 0}
                    valueStyle={{ color: '#3f8600' }}
                    prefix={<UserOutlined />}
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="Avg Tasks per Member"
                    value={analytics.avgTasksPerMember || 0}
                    prefix={<FileTextOutlined />}
                  />
                </Col>
              </Row>
              
              {analytics.teamPerformance && (
                <Table
                  title={() => <Title level={5}>Team Performance</Title>}
                  columns={[
                    { title: 'Member', dataIndex: 'member', key: 'member' },
                    { title: 'Tasks Assigned', dataIndex: 'tasksAssigned', key: 'tasksAssigned' },
                    { title: 'Tasks Completed', dataIndex: 'tasksCompleted', key: 'tasksCompleted' },
                    { title: 'Completion Rate', dataIndex: 'completionRate', key: 'completionRate', render: (rate: number) => `${rate}%` },
                    { title: 'Time Logged', dataIndex: 'timeLogged', key: 'timeLogged', render: (time: number) => formatDuration(time) },
                  ]}
                  dataSource={analytics.teamPerformance}
                  pagination={false}
                  size="small"
                />
              )}
            </Card>
          </Col>
        </Row>
      )}

      {/* Budget Analysis */}
      {selectedMetric === 'budget' && (
        <Row gutter={16}>
          <Col span={24}>
            <Card title="Budget Analysis">
              <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={6}>
                  <Statistic
                    title="Total Budget"
                    value={formatCurrency(analytics.budget || 0)}
                    prefix={<DollarOutlined />}
                  />
                </Col>
                <Col span={6}>
                  <Statistic
                    title="Amount Spent"
                    value={formatCurrency(analytics.spent || 0)}
                    valueStyle={{ color: '#cf1322' }}
                    prefix={<DollarOutlined />}
                  />
                </Col>
                <Col span={6}>
                  <Statistic
                    title="Remaining"
                    value={formatCurrency(analytics.remaining || 0)}
                    valueStyle={{ color: '#3f8600' }}
                    prefix={<DollarOutlined />}
                  />
                </Col>
                <Col span={6}>
                  <Statistic
                    title="Utilization"
                    value={analytics.budgetUtilization || 0}
                    suffix="%"
                    valueStyle={{ color: analytics.budgetUtilization > 80 ? '#cf1322' : '#3f8600' }}
                  />
                </Col>
              </Row>
              
              <Progress 
                percent={analytics.budgetUtilization || 0} 
                strokeColor={analytics.budgetUtilization > 80 ? '#cf1322' : '#3f8600'}
                style={{ marginBottom: 16 }}
              />
              
              {analytics.costBreakdown && (
                <Table
                  title={() => <Title level={5}>Cost Breakdown</Title>}
                  columns={[
                    { title: 'Category', dataIndex: 'category', key: 'category' },
                    { title: 'Amount', dataIndex: 'amount', key: 'amount', render: (amount: number) => formatCurrency(amount) },
                    { title: 'Percentage', dataIndex: 'percentage', key: 'percentage', render: (pct: number) => `${pct}%` },
                  ]}
                  dataSource={analytics.costBreakdown}
                  pagination={false}
                  size="small"
                />
              )}
            </Card>
          </Col>
        </Row>
      )}
    </Modal>
  );
}

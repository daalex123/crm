'use client';

import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DashboardStats } from '@/types';
import { ProjectProgressChart } from '@/components/reports/project-progress-chart';
import { RevenueChart } from '@/components/reports/revenue-chart';
import { ReportFilters } from '@/components/reports/report-filters';
import { 
  Card, 
  Statistic, 
  Typography, 
  Row, 
  Col, 
  Progress, 
  Spin,
  message,
  Tabs
} from 'antd';
import { 
  UserOutlined, 
  RiseOutlined, 
  DollarOutlined, 
  CheckSquareOutlined, 
  TrophyOutlined,
  BarChartOutlined,
  LineChartOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

interface DynamicReportData {
  projectProgress: any[];
  revenueByMonth: any[];
  projectStatusData: Record<string, number>;
  revenueByProject: any[];
  dealsByStage: Record<string, number>;
  totalCustomers: number;
  totalDeals: number;
  totalRevenue: number;
  activeTasks: number;
  recentActivities: any[];
  summary: {
    totalProjects: number;
    activeProjects: number;
    completedProjects: number;
    totalBudget: number;
    totalActualCost: number;
    totalRevenue: number;
    averageProgress: number;
    budgetUtilization: number;
  };
}

export default function ReportsPage() {
  const [stats, setStats] = useState<DynamicReportData | null>(null);
  const [dynamicData, setDynamicData] = useState<DynamicReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dynamicLoading, setDynamicLoading] = useState(false);
  const [filters, setFilters] = useState({
    dateRange: null as [string, string] | null,
    projectId: null as string | null,
    status: null as string | null
  });

  const fetchDynamicData = async (currentFilters = filters) => {
    setDynamicLoading(true);
    try {
      const params = new URLSearchParams();
      if (currentFilters.dateRange) {
        params.append('startDate', currentFilters.dateRange[0]);
        params.append('endDate', currentFilters.dateRange[1]);
      }
      if (currentFilters.projectId) {
        params.append('projectId', currentFilters.projectId);
      }

      const response = await fetch(`/api/reports/dynamic?${params.toString()}`);
      const data = await response.json();
      setDynamicData(data);
    } catch (error) {
      console.error('Failed to fetch dynamic reports data:', error);
      message.error('Failed to load dynamic reports data');
    } finally {
      setDynamicLoading(false);
    }
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/dashboard');
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch reports data:', error);
        message.error('Failed to load reports data');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    fetchDynamicData();
  }, []);

  const handleFiltersChange = (newFilters: typeof filters) => {
    setFilters(newFilters);
    fetchDynamicData(newFilters);
  };

  const handleRefresh = () => {
    fetchDynamicData();
  };

  const handleExport = () => {
    message.info('Export functionality will be implemented soon');
  };

  if (loading) {
    return (
      <MainLayout>
        <div style={{ textAlign: 'center', padding: '50px 0' }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>
            <Text>Loading reports...</Text>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!stats) {
    return (
      <MainLayout>
        <div style={{ textAlign: 'center', padding: '50px 0' }}>
          <Text type="danger">Failed to load reports data</Text>
        </div>
      </MainLayout>
    );
  }

  const totalDeals = Object.values(stats.dealsByStage || {}).reduce((sum, count) => sum + count, 0);
  const wonDeals = (stats.dealsByStage || {})['closed-won'] || 0;
  const winRate = totalDeals > 0 ? ((wonDeals / totalDeals) * 100).toFixed(1) : '0';

  const projects = dynamicData?.projectProgress || [];

  return (
    <MainLayout>
      <div style={{ padding: '24px', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
        <div style={{ marginBottom: 24 }}>
          <Title level={1} style={{ margin: 0, fontSize: '32px', fontWeight: '700', color: '#1e293b' }}>
            Dynamic Reports & Analytics
          </Title>
          <Text style={{ fontSize: '16px', color: '#64748b', marginTop: '8px' }}>
            Interactive charts and insights into your CRM performance
          </Text>
        </div>

        {/* Report Filters */}
        <ReportFilters
          onFiltersChange={handleFiltersChange}
          onRefresh={handleRefresh}
          onExport={handleExport}
          projects={projects}
          loading={dynamicLoading}
        />

        {/* Dynamic Charts Tabs */}
        <Tabs
          defaultActiveKey="overview"
          items={[
            {
              key: 'overview',
              label: (
                <span>
                  <BarChartOutlined />
                  Project Progress
                </span>
              ),
              children: (
                <Row gutter={[24, 24]}>
                  <Col xs={24}>
                    <ProjectProgressChart 
                      data={dynamicData?.projectProgress || []} 
                      loading={dynamicLoading}
                    />
                  </Col>
                </Row>
              ),
            },
            {
              key: 'revenue',
              label: (
                <span>
                  <LineChartOutlined />
                  Revenue Analytics
                </span>
              ),
              children: (
                <Row gutter={[24, 24]}>
                  <Col xs={24}>
                    <RevenueChart 
                      data={dynamicData?.revenueByMonth || []} 
                      loading={dynamicLoading}
                    />
                  </Col>
                </Row>
              ),
            },
            {
              key: 'summary',
              label: (
                <span>
                  <TrophyOutlined />
                  Summary Reports
                </span>
              ),
              children: (
                <div>
                  {/* Legacy Summary Reports */}
                  <div style={{ marginBottom: 24 }}>
                    <Title level={3} style={{ color: '#1e293b' }}>Summary Statistics</Title>
                  </div>

        {/* Key Metrics */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Customers"
                value={stats.totalCustomers || 0}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Deals"
                value={stats.totalDeals || 0}
                prefix={<RiseOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Revenue"
                value={stats.totalRevenue || 0}
                prefix={<DollarOutlined />}
                valueStyle={{ color: '#faad14' }}
                formatter={(value) => `$${value.toLocaleString()}`}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Win Rate"
                value={winRate}
                suffix="%"
                prefix={<TrophyOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Charts Section */}
        <Row gutter={[16, 16]}>
          {/* Deals by Stage */}
          <Col xs={24} lg={12}>
            <Card title="Deals by Stage">
              <div style={{ marginTop: 16 }}>
                {Object.entries(stats.dealsByStage || {}).map(([stage, count]) => {
                  const percentage = totalDeals > 0 ? (count / totalDeals) * 100 : 0;
                  const stageColors = {
                    'lead': '#d9d9d9',
                    'qualified': '#1890ff',
                    'proposal': '#faad14',
                    'negotiation': '#fa8c16',
                    'closed-won': '#52c41a',
                    'closed-lost': '#ff4d4f',
                  };
                  
                  return (
                    <div key={stage} style={{ marginBottom: 16 }}>
                      <Row justify="space-between" align="middle" style={{ marginBottom: 8 }}>
                        <Col>
                          <Text strong>
                            {stage.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </Text>
                        </Col>
                        <Col>
                          <Text>{count}</Text>
                        </Col>
                      </Row>
                      <Progress
                        percent={percentage}
                        strokeColor={stageColors[stage as keyof typeof stageColors] || '#d9d9d9'}
                        showInfo={false}
                        size="small"
                      />
                    </div>
                  );
                })}
              </div>
            </Card>
          </Col>

          {/* Revenue by Month */}
          <Col xs={24} lg={12}>
            <Card title="Revenue by Month">
              <div style={{ marginTop: 16 }}>
                {(stats.revenueByMonth || []).length > 0 ? (
                  <div>
                    {(stats.revenueByMonth || []).map((item, index) => (
                      <div key={index} style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        padding: '8px 0',
                        borderBottom: index < (stats.revenueByMonth || []).length - 1 ? '1px solid #f0f0f0' : 'none'
                      }}>
                        <Text strong>
                          {new Date(item.month + '-01').toLocaleDateString('en-US', { 
                            month: 'long', 
                            year: 'numeric' 
                          })}
                        </Text>
                        <Text strong style={{ color: '#52c41a' }}>
                          ${item.revenue.toLocaleString()}
                        </Text>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '20px 0' }}>
                    <Text type="secondary">No revenue data available</Text>
                  </div>
                )}
              </div>
            </Card>
          </Col>
        </Row>

        {/* Task Summary */}
        <Card title="Task Summary" style={{ marginTop: 16 }}>
          <Row gutter={[16, 16]}>
            <Col xs={24} md={8}>
              <div style={{ textAlign: 'center' }}>
                <Statistic
                  title="Active Tasks"
                  value={stats.activeTasks || 0}
                  prefix={<CheckSquareOutlined />}
                  valueStyle={{ color: '#1890ff', fontSize: 24 }}
                />
              </div>
            </Col>
            <Col xs={24} md={8}>
              <div style={{ textAlign: 'center' }}>
                <Statistic
                  title="Completed This Month"
                  value={(stats.recentActivities || []).filter(a => a.type === 'task').length}
                  prefix={<CheckSquareOutlined />}
                  valueStyle={{ color: '#52c41a', fontSize: 24 }}
                />
              </div>
            </Col>
            <Col xs={24} md={8}>
              <div style={{ textAlign: 'center' }}>
                <Statistic
                  title="Total Activities"
                  value={(stats.recentActivities || []).length}
                  prefix={<RiseOutlined />}
                  valueStyle={{ color: '#fa8c16', fontSize: 24 }}
                />
              </div>
            </Col>
          </Row>
        </Card>
                </div>
              ),
            },
          ]}
        />
      </div>
    </MainLayout>
  );
}